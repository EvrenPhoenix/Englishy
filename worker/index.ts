import { readConfig, type AppEnv } from './env';
import { ApiError, errorResponse, json, readJsonBody } from './lib/http';
import { corsHeaders, isAllowedOrigin } from './middleware/origin';
import { aiRoutes } from './routes/ai';
import { NvidiaClient } from './services/nvidia';
import { requireSession, sessionStatus, startSession } from './services/turnstile';
import { checkBurst, clientKey, recordDailyUse } from './services/usage';

type FetchLike = typeof fetch;

/**
 * The only /api/ routes that answer without a Turnstile session. Every other /api/ request, AI or not, needs a valid
 * session first (requireSession in worker/services/turnstile.ts), so a route added later is protected by default.
 * Each entry is a deliberate exception: never add a route that calls NVIDIA or any other paid AI or search provider.
 * test/turnstile-guard.test.mjs checks that this list is exactly what handleRequest serves before the check.
 */
export const OPEN_API_ROUTES: ReadonlySet<string> = new Set([
  'GET /api/health', // uptime check; touches nothing
  'GET /api/ai/status', // whether AI is on and configured; the page reads it before it offers AI
  'GET /api/ai/session', // the public sitekey and whether this visitor has a session
  'POST /api/ai/session', // exchanges a Turnstile token for a session, after Siteverify accepts it
]);

export async function handleRequest(request: Request, env: AppEnv, fetchImpl: FetchLike = fetch): Promise<Response> {
  const url = new URL(request.url);
  const cfg = readConfig(env);
  const headers = corsHeaders(request, cfg);

  if (!url.pathname.startsWith('/api/')) {
    return env.ASSETS ? env.ASSETS.fetch(request) : new Response('Not found', { status: 404 });
  }

  // CORS preflight carries no body and reaches nothing; it stays ahead of the Turnstile check.
  if (request.method === 'OPTIONS') {
    return isAllowedOrigin(request, cfg) ? new Response(null, { status: 204, headers }) : errorResponse('forbidden_origin');
  }

  // ---- OPEN_API_ROUTES: the only routes served before the Turnstile check ----
  const route = `${request.method} ${url.pathname}`;

  // Uptime check, the same convention in both Workers: { ok: true, service: <the Worker's name> }. Wind's adds the
  // fields its older pages read; this one has nothing to add (/api/ai/status says whether AI is available).
  if (route === 'GET /api/health') {
    return json({ ok: true, service: 'englishy' }, 200, headers);
  }

  // Only what the page reads (frontend/src/lib/use-ai-status.ts): whether to offer the AI features.
  if (route === 'GET /api/ai/status') {
    return json({ enabled: cfg.enabled, configured: cfg.configured, available: cfg.enabled && cfg.configured }, 200, headers);
  }

  // Turnstile session (worker/services/turnstile.ts). GET: the sitekey and whether this visitor has a session.
  // POST {token}: checks a Turnstile token with Siteverify and sets the session cookie every other route requires.
  if (route === 'GET /api/ai/session') {
    return json(await sessionStatus(request, env), 200, headers);
  }

  if (route === 'POST /api/ai/session') {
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

  // ---- Protected by default: everything below needs a valid Turnstile session ----
  // Checked before any route, rate limit, daily quota or NVIDIA call, so a refused request costs nothing. 403
  // verification_required without a session; 503 verification_unavailable when the check can't run (fail closed).
  try {
    await requireSession(request, env);
  } catch (err) {
    if (err instanceof ApiError) return errorResponse(err.code, err.retryAfter, headers);
    console.error(JSON.stringify({ event: 'ai_internal_error', route: 'turnstile', name: err instanceof Error ? err.name : 'unknown' }));
    return errorResponse('internal', undefined, headers);
  }

  const match = /^\/api\/ai\/([a-z]+)$/.exec(url.pathname);
  const aiRoute = match ? aiRoutes[match[1]] : undefined;
  if (!aiRoute) return json({ error: { code: 'not_found', message: 'Not found' } }, 404, headers);
  if (request.method !== 'POST') return json({ error: { code: 'method_not_allowed', message: 'Method not allowed' } }, 405, { ...headers, Allow: 'POST' });

  try {
    if (!isAllowedOrigin(request, cfg)) throw new ApiError('forbidden_origin');
    if (!cfg.enabled) throw new ApiError('ai_disabled');
    if (!cfg.configured) throw new ApiError('ai_not_configured');
    const key = await clientKey(request);
    await checkBurst(env, key);
    // The daily quota is counted after the route has checked the request, just before its first NVIDIA call.
    const client = new NvidiaClient(cfg, fetchImpl, () => recordDailyUse(env, cfg, key));
    return await aiRoute({ request, cfg, client, headers });
  } catch (err) {
    if (err instanceof ApiError) {
      if (!['rate_limited', 'daily_limit', 'invalid_request'].includes(err.code)) {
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
