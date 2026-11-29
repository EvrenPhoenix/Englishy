import type { AppEnv } from '../env';
import { ApiError } from '../lib/http';

/**
 * Bot check for the AI endpoints, with Cloudflare Turnstile (Managed mode: most visitors see nothing).
 *
 * 1. Before its first AI request, the page asks GET /api/ai/session whether it already has a session. If not, it
 *    runs a Turnstile challenge and sends the token to POST /api/ai/session.
 * 2. The Worker checks the token with Siteverify (secret, token and CF-Connecting-IP; then success, hostname and
 *    action) and sets a signed, HttpOnly session cookie that lasts SESSION_SECONDS.
 * 3. Every AI request needs a valid session cookie. It is checked before any rate limit or daily quota is counted,
 *    so requests without one cost nothing and never reach NVIDIA.
 *
 * The cookie holds its expiry time and an HMAC over that time, this site's hostname and the visitor's network (the
 * IPv4 address, or the IPv6 /64). The HMAC key is derived from TURNSTILE_SECRET_KEY, so a cookie can't be forged,
 * moved to another site, or shared with other networks: one solved challenge can't be spread across many IPs.
 *
 * Fail closed: if Siteverify can't be reached or reports an error on its side, or the secret, sitekey or hostnames
 * are not configured, no session is issued and the AI endpoints answer 503 (verification_unavailable). Lessons and
 * practice don't use the API, so they keep working.
 */

export const SITEVERIFY_URL = 'https://challenges.cloudflare.com/turnstile/v0/siteverify';
export const SESSION_COOKIE = '__Host-englishy-ai';
export const SESSION_SECONDS = 60 * 60;
/** Sent with every challenge by the page, and checked in the Siteverify result. */
export const TURNSTILE_ACTION = 'englishy-ai';
const SITEVERIFY_TIMEOUT_MS = 10_000;
const MAX_TOKEN_CHARS = 2048;

export type TurnstileConfig = { siteKey: string; secret: string; hostnames: string[] };

export function readTurnstileConfig(env: AppEnv): TurnstileConfig {
  return {
    siteKey: (env.TURNSTILE_SITE_KEY ?? '').trim(),
    secret: (env.TURNSTILE_SECRET_KEY ?? '').trim(),
    hostnames: (env.TURNSTILE_HOSTNAMES ?? '')
      .split(',')
      .map((s) => s.trim().toLowerCase())
      .filter(Boolean),
  };
}

const isReady = (t: TurnstileConfig) => t.siteKey !== '' && t.secret !== '' && t.hostnames.length > 0;

/**
 * Cloudflare's dummy secrets for local development and tests (1x…AA passes, 2x…AA fails, 3x…AA reports a spent
 * token). Their Siteverify result carries no action, so the action check is skipped for them only. Real secrets
 * start with 0x.
 */
const isTestSecret = (secret: string) => /^[123]x0+AA$/.test(secret);

function logEvent(level: 'warn' | 'error', event: string, detail: Record<string, unknown> = {}) {
  // Never log the token, the secret or the visitor's IP address.
  console[level](JSON.stringify({ event, ...detail }));
}

/** The visitor's network: the IPv4 address, or the first 64 bits of an IPv6 address. */
export function networkOf(request: Request): string {
  const ip = (request.headers.get('CF-Connecting-IP') ?? '').trim().toLowerCase();
  if (!ip.includes(':')) return ip || 'unknown';
  const halves = ip.split('::');
  const left = halves[0] ? halves[0].split(':') : [];
  const right = halves.length > 1 && halves[1] ? halves[1].split(':') : [];
  const groups = halves.length > 1 ? [...left, ...Array<string>(Math.max(0, 8 - left.length - right.length)).fill('0'), ...right] : left;
  return groups
    .slice(0, 4)
    .map((g) => (Number.parseInt(g, 16) || 0).toString(16))
    .join(':') + '::/64';
}

const encoder = new TextEncoder();
let cachedKey: { secret: string; key: Promise<CryptoKey> } | undefined;

async function deriveKey(secret: string): Promise<CryptoKey> {
  const base = await crypto.subtle.importKey('raw', encoder.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const derived = await crypto.subtle.sign('HMAC', base, encoder.encode('englishy ai session v1'));
  return crypto.subtle.importKey('raw', derived, { name: 'HMAC', hash: 'SHA-256' }, false, ['sign', 'verify']);
}

function sessionKey(secret: string): Promise<CryptoKey> {
  if (cachedKey?.secret !== secret) cachedKey = { secret, key: deriveKey(secret) };
  return cachedKey.key;
}

const signedText = (expires: number, host: string, network: string) => encoder.encode(`v1|${host}|${network}|${expires}`);

const toBase64Url = (bytes: ArrayBuffer) =>
  btoa(String.fromCharCode(...new Uint8Array(bytes)))
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '');

const fromBase64Url = (text: string) => Uint8Array.from(atob(text.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0));

/** The cookie value for a session that ends at `expires` (seconds since the epoch). */
export async function signSession(secret: string, host: string, network: string, expires: number): Promise<string> {
  const mac = await crypto.subtle.sign('HMAC', await sessionKey(secret), signedText(expires, host, network));
  return `${expires}.${toBase64Url(mac)}`;
}

function readCookie(request: Request, name: string): string | undefined {
  for (const part of (request.headers.get('Cookie') ?? '').split(';')) {
    const eq = part.indexOf('=');
    if (eq > 0 && part.slice(0, eq).trim() === name) return part.slice(eq + 1).trim();
  }
  return undefined;
}

/** When the request's session ends (seconds since the epoch), or 0 when it has no valid session. */
export async function sessionExpiry(request: Request, t: TurnstileConfig, now = Date.now()): Promise<number> {
  if (!t.secret) return 0;
  const match = /^(\d{10})\.([A-Za-z0-9_-]{43})$/.exec(readCookie(request, SESSION_COOKIE) ?? '');
  if (!match) return 0;
  const expires = Number(match[1]);
  const nowSeconds = Math.floor(now / 1000);
  if (expires <= nowSeconds || expires > nowSeconds + SESSION_SECONDS) return 0;
  try {
    const host = new URL(request.url).hostname;
    const ok = await crypto.subtle.verify('HMAC', await sessionKey(t.secret), fromBase64Url(match[2]), signedText(expires, host, networkOf(request)));
    return ok ? expires : 0;
  } catch {
    return 0;
  }
}

/** For GET /api/ai/session: what the page needs to run a challenge, and whether it still has a session. */
export async function sessionStatus(request: Request, env: AppEnv) {
  const t = readTurnstileConfig(env);
  const expires = await sessionExpiry(request, t);
  return { siteKey: t.siteKey || null, action: TURNSTILE_ACTION, active: expires > 0, expiresAt: expires || null };
}

/** Throws unless the request has a valid session. The AI routes call this before counting any rate limit or quota. */
export async function requireSession(request: Request, env: AppEnv): Promise<void> {
  const t = readTurnstileConfig(env);
  if (!isReady(t)) {
    logEvent('error', 'turnstile_not_configured');
    throw new ApiError('verification_unavailable');
  }
  if (!(await sessionExpiry(request, t))) throw new ApiError('verification_required');
}

type SiteverifyResult = { success?: unknown; hostname?: unknown; action?: unknown; 'error-codes'?: unknown };

/**
 * For POST /api/ai/session: checks a Turnstile token with Siteverify and returns the session cookie to set.
 * Throws verification_failed (403) for a missing, invalid, spent or foreign token, and verification_unavailable
 * (503) when the check itself can't be done.
 */
export async function startSession(
  request: Request,
  env: AppEnv,
  token: unknown,
  fetchImpl: typeof fetch = fetch,
  now = Date.now(),
): Promise<{ expiresAt: number; cookie: string }> {
  const t = readTurnstileConfig(env);
  if (!isReady(t)) {
    logEvent('error', 'turnstile_not_configured');
    throw new ApiError('verification_unavailable');
  }
  if (typeof token !== 'string' || token.length === 0 || token.length > MAX_TOKEN_CHARS) throw new ApiError('verification_failed');

  const form = new URLSearchParams({ secret: t.secret, response: token });
  const ip = request.headers.get('CF-Connecting-IP');
  if (ip) form.set('remoteip', ip);
  let result: SiteverifyResult;
  try {
    const res = await fetchImpl(SITEVERIFY_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: form,
      signal: AbortSignal.timeout(SITEVERIFY_TIMEOUT_MS),
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    result = (await res.json()) as SiteverifyResult;
  } catch (err) {
    logEvent('error', 'turnstile_siteverify_unreachable', { reason: err instanceof Error ? err.message.slice(0, 80) : 'unknown' });
    throw new ApiError('verification_unavailable');
  }

  const codes = Array.isArray(result?.['error-codes']) ? (result['error-codes'] as unknown[]).map(String).slice(0, 5) : [];
  if (codes.some((c) => c === 'internal-error' || c.includes('input-secret'))) {
    logEvent('error', 'turnstile_siteverify_error', { codes });
    throw new ApiError('verification_unavailable');
  }
  const hostname = typeof result?.hostname === 'string' ? result.hostname.toLowerCase() : '';
  const hostOk = t.hostnames.includes(hostname);
  const actionOk = isTestSecret(t.secret) || result?.action === TURNSTILE_ACTION;
  if (result?.success !== true || !hostOk || !actionOk) {
    logEvent('warn', 'turnstile_rejected', { codes, ...(hostOk ? {} : { hostname: hostname.slice(0, 100) }), ...(actionOk ? {} : { action: String(result?.action ?? '').slice(0, 40) }) });
    throw new ApiError('verification_failed');
  }

  const expiresAt = Math.floor(now / 1000) + SESSION_SECONDS;
  const value = await signSession(t.secret, new URL(request.url).hostname, networkOf(request), expiresAt);
  return { expiresAt, cookie: `${SESSION_COOKIE}=${value}; Max-Age=${SESSION_SECONDS}; Path=/; Secure; HttpOnly; SameSite=Strict` };
}
