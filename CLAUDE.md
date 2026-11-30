@AGENTS.md

All shared rules for AI agents live in AGENTS.md; open and follow it before changing code.

# Englishy: notes for Claude

- This repository is the source of the live Cloudflare Worker `englishy`. Building `main` reproduces the live Worker,
  so a deploy is a release: the owner makes deploys by hand, and CI never deploys.
- Commands are in `README.md`. `npm run test:worker` runs the Worker tests, the Turnstile guard test and the
  agent-rules drift check; CI runs the same with `TURNSTILE_LIVE_SITEVERIFY=1`, which adds a check against the real
  Siteverify with Cloudflare's public test keys.
- `frontend-compiled/` is the recovered release, kept as a reference: don't edit it by hand.

## Rules

- **Deploys are made by hand.** `npm run deploy` builds and deploys with `wrangler.jsonc` (Wrangler uses
  `CLOUDFLARE_API_TOKEN` from the environment or a `npx wrangler login` session), from Windows: the source map
  Wrangler uploads names files by paths that depend on the operating system. CI tests every push and pull request
  but never deploys. Push only changes the owner asked for, with `npm run test:worker` passing.
- **Secrets** (`NVIDIA_API_KEY`, `TURNSTILE_SECRET_KEY`) live only on Cloudflare. Never put them in the repository,
  in `wrangler.jsonc` or in logs. Deploys keep them. `secrets.required` in `wrangler.jsonc` lists every one, so a
  deploy fails if one is missing; update that list when a secret is added or removed. The Turnstile widget is
  "Englishy AI features" in the Cloudflare dashboard (Application security > Turnstile); its sitekey and
  `TURNSTILE_HOSTNAMES` are public and live in `wrangler.jsonc`.
- **No preview versions.** Preview URLs are off (`"preview_urls": false`). Don't run `wrangler versions upload` or
  turn preview URLs back on unless the owner asks.
- **`wrangler.jsonc` is the live configuration.** Its bindings, variables, compatibility date and observability
  are the live Worker's; a change there changes the live site. Each setting has a comment saying what it is for:
  keep them true when you change one. Keep Workers Logs on at `logs.head_sampling_rate` 1: the "Worker errors
  (logged)" and "Worker crashes" Monitors count them. The compatibility date matches Wind's: keep the two Workers
  on the same date, and check the live site after changing it.

## Undoing a bad deploy

Roll back to the previous version (`npx wrangler rollback`, or Workers & Pages > englishy > Deployments in the
Cloudflare dashboard), then revert the commit on `main` so the next deploy doesn't bring it back.
