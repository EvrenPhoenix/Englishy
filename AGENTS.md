# AGENTS.md

Rules for everyone who changes this repository: people and every AI agent (Claude Code, GitHub Copilot, Cursor,
OpenAI Codex, Google Jules, Gemini, Devin, Windsurf and others), on a computer or in the cloud. Read this file before
changing code.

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

## Code Review Rules

Treat each of these as blocking (request changes):

1. A route that can reach a paid AI or search provider without passing the shared check (`requireSession`), or a new
   `OPEN_API_ROUTES` entry that reaches one.
2. Any fail-open path: a request that reaches a provider, a rate limit or a quota when Siteverify fails, times out or
   is skipped, or when the Turnstile settings are missing; any bypass flag or development skip.
3. Verification done only in the browser, or a token or session accepted without the server's Siteverify check of
   `success` and `hostname`.
4. A change that weakens, skips or deletes the guard test, its `AI_ROUTES` list, the drift check
   (`test/agent-rules.test.mjs`), the CI step that runs them, or the rule above (including its word-for-word copy in
   `.github/copilot-instructions.md`).
5. A secret (`TURNSTILE_SECRET_KEY`, `NVIDIA_API_KEY`) in code, configuration, logs or tests.
6. A browser call to any provider other than the learner's own-key call to OpenRouter, a key of the site's sent to
   the browser, or a learner's key sent to the Worker.

## About this repository

The source of the live site, the Cloudflare Worker `englishy` (https://englishy.assistant-service.workers.dev).
`README.md` describes the layout and commands, and `SECURITY.md` how the AI routes are guarded. `CLAUDE.md` holds
further notes that apply to every agent.

- Secrets (`NVIDIA_API_KEY`, `TURNSTILE_SECRET_KEY`) live only on Cloudflare; every deploy keeps them, and
  `wrangler.jsonc` lists them under `secrets.required`.
- `wrangler.jsonc` is the live configuration: a change there changes the live site at the next deploy. Preview URLs
  stay off.
- The owner deploys by hand via the manual GitHub Actions workflow `.github/workflows/deploy.yml` (`workflow_dispatch`
  from `main`, using the `production` environment), or from a local machine with `npm run deploy` as a fallback. CI
  tests every push and pull request but never deploys automatically. Never ask for, store or use the owner's Cloudflare
  or GitHub tokens.
- `CLAUDE.md` imports this file, `.github/copilot-instructions.md` holds a word-for-word copy of the rule above, and
  `.gemini/settings.json` points Gemini here. `test/agent-rules.test.mjs` checks that they stay in step: change the
  rule here first, then copy it.
