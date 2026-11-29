# Security

Please report security problems privately, not in a public issue: use **Security > Report a vulnerability** in this repository. Include the page or file, what an attacker could do, and the steps to reproduce.

Only the live site is supported: https://englishy.assistant-service.workers.dev (Cloudflare Worker `englishy`). API keys live only on Cloudflare as Worker secrets (`NVIDIA_API_KEY`, `TURNSTILE_SECRET_KEY`); never paste one into an issue or pull request. Preview URLs are off, so old versions don't answer on their own addresses.

## How the AI features are protected

The AI routes under `/api/ai/` use the owner's NVIDIA key and need no account, so they are guarded in this order:

1. **Origin check.** POST requests must come from the site itself; this stops other websites' pages, not scripts.
2. **Turnstile bot check, on by default.** Every `/api/` request needs a session cookie, except the few routes on `OPEN_API_ROUTES` in `worker/index.ts` (health, AI status and the session endpoint itself), none of which reaches NVIDIA. The Worker issues the cookie only after Cloudflare Turnstile's Siteverify accepts a token (checking `success` and the hostname). The cookie is signed with a key derived from `TURNSTILE_SECRET_KEY`, lasts an hour and only works from the network (IPv4 address or IPv6 /64) it was issued to. Requests without it get `403` before anything is counted or sent to NVIDIA. If Siteverify can't be reached, the check **fails closed**: no session, and protected routes answer `503`. `test/turnstile-guard.test.mjs` fails CI if a route can reach NVIDIA without a session. See the README section "Bot check for the AI features".
3. **Burst limit.** `AI_RATE_LIMITER`: 12 requests a minute per client. The session endpoint has its own bucket.
4. **Daily caps.** `AI_DAILY_LIMIT_PER_CLIENT` and `AI_DAILY_GLOBAL_LIMIT` are counted in memory per Worker isolate (no database is bound), so they are best effort, not a true global cap. A request counts only after its route has checked it, just before the first NVIDIA call, so an invalid request doesn't use up a visitor's quota.

Clients are identified for these limits by a hash of their IP address; raw IP addresses, Turnstile tokens and secrets are never logged. `AGENTS.md` holds the rule every person and AI agent changing this repository follows.
