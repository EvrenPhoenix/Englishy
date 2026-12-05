# Instructions for GitHub Copilot

All shared rules for AI agents live in [AGENTS.md](../AGENTS.md); open and follow it before changing code, including its
"Code Review Rules". The rule below is a word-for-word copy of the one in AGENTS.md, and CI checks that they match:
change AGENTS.md first, then copy the marked block here.

<!-- BEGIN shared-rule:paid-ai-turnstile -->
## Rule: paid AI and search providers stay behind Turnstile

Every endpoint that calls a paid AI or search provider (today NVIDIA; any added later) goes through the one shared
Turnstile check. If a change can't follow this rule, stop and ask the owner.

- **One shared check.** `requireSession` in `worker/services/turnstile.ts`, called by `handleRequest` in
  `worker/index.ts`. Don't write a second check, and don't call a provider from anywhere that bypasses it.
- **The learner's own key is the one exception.** A learner may save their own OpenRouter key on the "Your AI key"
  page (`frontend/src/lib/own-key.ts`). The browser then sends the AI request straight to OpenRouter with that key
  (`frontend/src/lib/own-key-runner.ts`), without the Worker or Turnstile: the learner's key and free allowance pay for
  it, not the site's. If that fails, the request goes to the Worker and through every check here. The Worker never
  receives or forwards a learner's key, no key of the site's ever reaches the browser, and the browser calls no other
  provider.
- **Deny by default.** Every `/api/` request needs a valid session unless its route is on `OPEN_API_ROUTES` in
  `worker/index.ts`, the short list of exceptions with a comment on each. Never put a route that reaches a provider
  on that list. Create provider clients only after the check.
- **Siteverify, on the server only.** The Worker checks each Turnstile token with Siteverify and requires `success`
  and the site's `hostname`. A check done only in the browser counts for nothing. Tokens are single use, expire after
  300 seconds and are at most 2048 characters.
- **Refuse before any provider call.** A missing, invalid or expired session gets 403 (`verification_required` or
  `verification_failed`) before any rate limit, quota or provider call. When the check itself can't run (Siteverify
  unreachable, settings missing) the answer is 503 `verification_unavailable`: fail closed, never let the request
  through.
- **No bypasses.** No bypass flags, environment switches, debug or development skips, and no allowlisted IP
  addresses, origins or user agents.
- **The secret stays in Cloudflare.** `TURNSTILE_SECRET_KEY` is a Worker secret only: never in the repository, a
  log, a test, an issue, a pull request or a chat.
- **The guard test lists every AI route.** `AI_ROUTES` in `test/turnstile-guard.test.mjs` names every route that
  reaches a provider; add new ones there. The guard test runs in `npm test` and in the CI job `test`, and must pass.
- **Never weaken the guard test or this rule to make CI pass.** Fix the code, or stop and ask the owner.
- **Pair it with rate limits and daily caps.** Keep `AI_RATE_LIMITER` and the daily per-client and global caps
  (`AI_DAILY_LIMIT_PER_CLIENT`, `AI_DAILY_GLOBAL_LIMIT`, counted by the `UsageCap` Durable Object in
  `worker/services/usage-cap.ts`) in front of every provider call. The caps fail closed: if the counter can't be
  reached, the request is refused.
<!-- END shared-rule:paid-ai-turnstile -->
