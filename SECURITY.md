# Security

Please report security problems privately, not in a public issue: use **Security > Report a vulnerability** in this repository. Include the page or file, what an attacker could do, and the steps to reproduce.

Only the live site is supported: https://englishy.assistant-service.workers.dev (Cloudflare Worker `englishy`). API keys live only on Cloudflare as Worker secrets (`NVIDIA_API_KEY`, `TURNSTILE_SECRET_KEY`); never paste one into an issue or pull request. Preview URLs are off, so old versions don't answer on their own addresses.

## How the AI features are protected

The AI routes under `/api/ai/` use the owner's NVIDIA key and need no account, so they are guarded in this order:

1. **Origin check.** POST requests must come from the site itself; this stops other websites' pages, not scripts.
2. **Turnstile bot check, on by default.** Every `/api/` request needs a session cookie, except the few routes on `OPEN_API_ROUTES` in `worker/index.ts` (health, AI status and the session endpoint itself), none of which reaches NVIDIA. The Worker issues the cookie only after Cloudflare Turnstile's Siteverify accepts a token (checking `success` and the hostname). The cookie is signed with a key derived from `TURNSTILE_SECRET_KEY`, lasts an hour and only works from the network (IPv4 address or IPv6 /64) it was issued to. Requests without it get `403` before anything is counted or sent to NVIDIA. If Siteverify can't be reached, the check **fails closed**: no session, and protected routes answer `503`. `test/turnstile-guard.test.mjs` fails CI if a route can reach NVIDIA without a session. See the README section "Bot check for the AI features".
3. **Burst limit.** `AI_RATE_LIMITER`: 12 requests a minute per client. The session endpoint has its own bucket.
4. **Daily caps.** At most `AI_DAILY_LIMIT_PER_CLIENT` (150) AI requests a UTC day per visitor network (the IPv4 address, or the IPv6 /64) and `AI_DAILY_GLOBAL_LIMIT` (3000) for everyone. One Durable Object, `UsageCap` (`worker/services/usage-cap.ts`, binding `USAGE`), counts them, so the global cap holds across every Cloudflare location. A request counts only after it has passed the Turnstile check, the burst limit and its route's own checks, just before the first NVIDIA call; a request over a cap gets `429 daily_limit` with `Retry-After` until midnight UTC and is not counted. If the counter can't be reached, AI requests are refused (`503 usage_unavailable`, logged as `usage_cap_unavailable` so the "Worker errors (logged)" monitor sees it): the caps fail closed.

Clients are identified for these limits by a hash of their IP address; raw IP addresses, Turnstile tokens and secrets are never logged. `AGENTS.md` holds the rule every person and AI agent changing this repository follows.

## A learner's own AI key

A learner can add their own OpenRouter key on the "Your AI key" page. Every AI feature then sends its request from the learner's browser straight to OpenRouter with that key first (`frontend/src/lib/own-key-runner.ts`). These requests never reach the Worker, use none of the owner's keys and don't count against the caps above. If one fails, the same request goes to the Worker and through every protection above.

- The key is kept in the browser's storage (`localStorage`, or `sessionStorage` when the learner doesn't want it remembered) and sent only to `https://openrouter.ai`, the one extra address in the page's `connect-src`. Requests to OpenRouter carry no cookies.
- The Worker never receives a learner's key, and no key of the owner's ever reaches the browser.
- Backups never include the key, and "Delete all my data" removes it.

This is the one exception the rule in `AGENTS.md` allows.
