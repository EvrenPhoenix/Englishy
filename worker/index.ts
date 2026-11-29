import { LIMITS } from '../shared/constants';
import { readConfig, type AppEnv } from './env';
import { ApiError, errorResponse, json, readJsonBody } from './lib/http';
import { corsHeaders, isAllowedOrigin } from './middleware/origin';
import { aiRoutes } from './routes/ai';
import { NvidiaClient } from './services/nvidia';
import { requireSession, sessionStatus, startSession } from './services/turnstile';
import { checkBurst, clientKey, recordDailyUse } from './services/usage';

type FetchLike = typeof fetch;

export async function handleRequest(request: Request, env: AppEnv, fetchImpl: FetchLike = fetch): Promise<Response> {
  const url = new URL(request.url);
  const cfg = readConfig(env);
  const headers = corsHeaders(request, cfg);

  if (!url.pathname.startsWith('/api/')) {
    return env.ASSETS ? env.ASSETS.fetch(request) : new Response('Not found', { status: 404 });
  }

  if (request.method === 'OPTIONS') {
    return isAllowedOrigin(request, cfg) ? new Response(null, { status: 204, headers }) : errorResponse('forbidden_origin');
  }

  if (url.pathname === '/api/health' && request.method === 'GET') {
    return json({ ok: true }, 200, headers);
  }

  if (url.pathname === '/api/ai/status' && request.method === 'GET') {
    return json(
      {
        enabled: cfg.enabled,
        configured: cfg.configured,
        available: cfg.enabled && cfg.configured,
        limits: { messageChars: LIMITS.messageChars, writingChars: LIMITS.writingChars, dailyPerClient: cfg.dailyPerClient },
        provider: 'NVIDIA',
      },
      200,
      headers,
    );
  }

  // Turnstile bot check (worker/services/turnstile.ts). GET: the sitekey and whether this visitor has a session.
  // POST {token}: checks a Turnstile token with Siteverify and sets the session cookie the AI routes require.
  if (url.pathname === '/api/ai/session') {
    if (request.method === 'GET') return json(await sessionStatus(request, env), 200, headers);
    if (request.method !== 'POST') return json({ error: { code: 'method_not_allowed', message: 'Method not allowed' } }, 405, { ...headers, Allow: 'GET, POST' });
    try {
      if (!isAllowedOrigin(request, cfg)) throw new ApiError('forbidden_origin');
      // Its own burst bucket, so a flood of bad tokens can't reach Siteverify unchecked and never uses AI quota.
      await checkBurst(env, `session:${await clientKey(request)}`);
      const body = await readJsonBody(request, 4096);
      const token = body && typeof body === 'object' ? (body as { token?: unknown }).token : undefined;
      const session = await startSession(request, env, token, fetchImpl);
      return json({ ok: true, expiresAt: session.expiresAt }, 200, { ...headers, 'Set-Cookie': session.cookie });
    } catch (err) {
      if (err instanceof ApiError) return errorResponse(err.code, err.retryAfter, headers);
      console.error(JSON.stringify({ event: 'ai_internal_error', route: 'session', name: err instanceof Error ? err.name : 'unknown' }));
      return errorResponse('internal', undefined, headers);
    }
  }

  const match = /^\/api\/ai\/([a-z]+)$/.exec(url.pathname);
  const route = match ? aiRoutes[match[1]] : undefined;
  if (!route) return json({ error: { code: 'not_found', message: 'Not found' } }, 404, headers);
  if (request.method !== 'POST') return json({ error: { code: 'method_not_allowed', message: 'Method not allowed' } }, 405, { ...headers, Allow: 'POST' });

  try {
    if (!isAllowedOrigin(request, cfg)) throw new ApiError('forbidden_origin');
    if (!cfg.enabled) throw new ApiError('ai_disabled');
    if (!cfg.configured) throw new ApiError('ai_not_configured');
    // Bot check first: a request without a valid Turnstile session is turned away (403) before any rate limit or
    // daily quota is counted, so it costs the visitor nothing and never reaches NVIDIA.
    await requireSession(request, env);
    const key = await clientKey(request);
    await checkBurst(env, key);
    await recordDailyUse(env, cfg, key);
    const client = new NvidiaClient(cfg, fetchImpl);
    return await route({ request, cfg, client, headers });
  } catch (err) {
    if (err instanceof ApiError) {
      // Routine refusals are not logged; the Turnstile check logs its own failures (without tokens or IPs).
      if (!['rate_limited', 'daily_limit', 'invalid_request', 'verification_required', 'verification_unavailable'].includes(err.code)) {
        // Log only the error code and route, never request content or credentials.
        console.warn(JSON.stringify({ event: 'ai_error', code: err.code, route: match?.[1] }));
      }
      return errorResponse(err.code, err.retryAfter, headers);
    }
    if (request.signal.aborted) return new Response(null, { status: 499 });
    console.error(JSON.stringify({ event: 'ai_internal_error', route: match?.[1], name: err instanceof Error ? err.name : 'unknown' }));
    return errorResponse('internal', undefined, headers);
  }
}

export default {
  fetch(request, env) {
    return handleRequest(request, env as AppEnv);
  },
} satisfies ExportedHandler<Env>;
