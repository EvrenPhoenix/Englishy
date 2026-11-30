import type { AiConfig, AppEnv } from '../env';
import { ApiError } from '../lib/http';
import { networkOf } from './turnstile';

/**
 * Usage safeguards for AI endpoints.
 * 1. Burst limit per client: the Workers Rate Limiting binding AI_RATE_LIMITER (an in-memory sliding window per
 *    isolate only where it isn't bound, as in tests).
 * 2. Daily caps per client and for everyone: counted durably by the UsageCap Durable Object (binding USAGE; see
 *    worker/services/usage-cap.ts), so the global cap holds across every Cloudflare location. They fail closed.
 * Clients are identified by a SHA-256 hash of the UTC day and their network, grouped as the Turnstile session groups
 * it (the IPv4 address, or the IPv6 /64), so one /64 can't get round the per-client limits by rotating addresses.
 * Raw IPs are never kept (UsageCap stores these keys for one day), and the key changes every day. The hash has no
 * secret in it: it keeps IP addresses out of memory and logs, but anyone with a key could find the IPv4 address
 * behind it by trying them all, so keys are never logged or published.
 */

const BURST_LIMIT = 12;
const BURST_WINDOW_MS = 60_000;
const memoryBurst = new Map<string, number[]>();

export function today(now = new Date()): string {
  return now.toISOString().slice(0, 10);
}

export async function clientKey(request: Request, day = today()): Promise<string> {
  const data = new TextEncoder().encode(`englishy:${day}:${networkOf(request)}`);
  const digest = await crypto.subtle.digest('SHA-256', data);
  return [...new Uint8Array(digest)]
    .slice(0, 12)
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

export async function checkBurst(env: AppEnv, key: string, now = Date.now()): Promise<void> {
  if (env.AI_RATE_LIMITER) {
    const { success } = await env.AI_RATE_LIMITER.limit({ key });
    if (!success) throw new ApiError('rate_limited', 30);
    return;
  }
  const times = (memoryBurst.get(key) ?? []).filter((t) => now - t < BURST_WINDOW_MS);
  if (times.length >= BURST_LIMIT) {
    const retry = Math.ceil((BURST_WINDOW_MS - (now - times[0])) / 1000);
    throw new ApiError('rate_limited', Math.max(1, retry));
  }
  times.push(now);
  memoryBurst.set(key, times);
  if (memoryBurst.size > 5000) memoryBurst.clear();
}

let globalFullDay = '';

function dailyLimit(now = new Date()): ApiError {
  const midnight = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() + 1);
  return new ApiError('daily_limit', Math.ceil((midnight - now.getTime()) / 1000));
}

/**
 * Counts one AI request against the daily caps, in the UsageCap Durable Object (worker/services/usage-cap.ts):
 * at most cfg.dailyPerClient a UTC day for this client and cfg.dailyGlobal for everyone. Over a cap: 429 daily_limit
 * until midnight UTC, and the request isn't counted. If the counter can't be reached (or isn't bound), the request is
 * refused with 503 and an error is logged: the caps fail closed, like the Turnstile check.
 */
export async function recordDailyUse(env: AppEnv, cfg: AiConfig, client: string, day = today()): Promise<void> {
  if (globalFullDay === day) throw dailyLimit();
  let result: { ok?: boolean; global?: number } | undefined;
  try {
    if (!env.USAGE) throw new Error('USAGE is not bound');
    const counter = env.USAGE.get(env.USAGE.idFromName('global'));
    const res = await counter.fetch('https://usage-cap/count', {
      method: 'POST',
      body: JSON.stringify({ day, client, perClient: cfg.dailyPerClient, global: cfg.dailyGlobal }),
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    result = await res.json();
  } catch (err) {
    console.error(JSON.stringify({ event: 'usage_cap_unavailable', message: err instanceof Error ? err.message.slice(0, 120) : 'unknown' }));
    throw new ApiError('usage_unavailable');
  }
  if (result?.ok === true) return;
  // Once everyone's cap is reached, this isolate refuses the rest of the day without asking the counter again.
  if ((result?.global ?? 0) >= cfg.dailyGlobal) globalFullDay = day;
  throw dailyLimit();
}

/** Test helper. */
export function resetMemoryUsage(): void {
  memoryBurst.clear();
  globalFullDay = '';
}
