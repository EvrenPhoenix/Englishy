/**
 * UsageCap: the Durable Object that counts the daily AI caps (binding USAGE in wrangler.jsonc). The Worker uses one
 * object, named "global", so every Cloudflare location counts in the same place and AI_DAILY_GLOBAL_LIMIT really is
 * global. It uses the SQLite storage backend, which the Workers Free plan includes (past the free daily limits a
 * call fails, and nothing is billed).
 *
 * POST {day, client, perClient, global}: if today's count for this client is under perClient and today's count for
 * everyone is under global, both go up by one and the answer is {ok: true}; otherwise nothing is counted and the
 * answer is {ok: false}. A Durable Object runs one request at a time around its storage calls, so two requests can't
 * both take the last place. Only today's counts are kept: the first count of a new day deletes the days before it.
 */

type CountRequest = { day: string; client: string; perClient: number; global: number };

const DAY = /^\d{4}-\d{2}-\d{2}$/;
const CLIENT = /^[0-9a-f]{24}$/;

export class UsageCap {
  constructor(private state: DurableObjectState) {}

  async fetch(request: Request): Promise<Response> {
    const body = (await request.json().catch(() => null)) as CountRequest | null;
    if (!body || !DAY.test(body.day) || !CLIENT.test(body.client) || !(body.perClient >= 1) || !(body.global >= 1)) {
      return new Response('bad request', { status: 400 });
    }
    const storage = this.state.storage;
    const everyone = `${body.day}|global`;
    const visitor = `${body.day}|${body.client}`;
    const counts = await storage.get<number>([everyone, visitor]);
    const used = { global: counts.get(everyone) ?? 0, client: counts.get(visitor) ?? 0 };
    if (used.global >= body.global || used.client >= body.perClient) return Response.json({ ok: false, ...used });
    await storage.put({ [everyone]: used.global + 1, [visitor]: used.client + 1 });
    if (used.global === 0) {
      const old = [...(await storage.list({ end: body.day })).keys()];
      for (let i = 0; i < old.length; i += 128) await storage.delete(old.slice(i, i + 128));
    }
    return Response.json({ ok: true, global: used.global + 1, client: used.client + 1 });
  }
}
