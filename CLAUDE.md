@AGENTS.md

All shared rules for AI agents live in AGENTS.md; open and follow it before changing code.

# Englishy: notes for Claude

- This repository is the source of the live Cloudflare Worker `englishy`. Building `main` reproduces the live Worker,
  so a deploy is a release: the owner makes deploys by hand, and CI never deploys.
- Commands are in `README.md`. `npm run test:worker` runs the Worker tests, the Turnstile guard test and the
  agent-rules drift check; CI runs the same with `TURNSTILE_LIVE_SITEVERIFY=1`, which adds a check against the real
  Siteverify with Cloudflare's public test keys.
- `frontend-compiled/` is the recovered release, kept as a reference: don't edit it by hand.
