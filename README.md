# Englishy

> **Proprietary software — All rights reserved**  
> You may view and study Englishy here. Reuse of new code, documentation, lessons and other course materials requires written permission unless applicable law, GitHub’s terms or another licence permits it. Earlier MIT grants remain valid. See the [full terms](LICENSE).  
> For licensing and partnerships, contact [Evren Phoenix](https://github.com/EvrenPhoenix).

**Live site:** https://englishy.assistant-service.workers.dev (Cloudflare Worker `englishy`)

Englishy is an English-learning web app for absolute beginners through A1. It offers a course of 13 units from Pre-A1 to A1 (104 short lessons, with a story and a checkpoint in each unit), a daily plan, grammar, vocabulary review, writing feedback, conversation practice and an NVIDIA-powered AI tutor. Learners can use the core lessons as guests and keep their progress in their browser.

## Project layout

- `frontend/` is the editable React, Vite and Tailwind CSS source for the browser app. `npm run build` there outputs `frontend/dist`, including a generated `sw.js` and `theme-init.js`.
  - `frontend/sw-template.js` is the service worker source. `frontend/vite.config.ts` fills in its cache version and precache list and writes the result to `dist/sw.js`.
  - `frontend/public/` (icons, the social preview image `og/og-image.png`, web app manifest, offline page, `robots.txt`, `sitemap.xml`) is copied into the build unchanged.
  - `frontend/scripts/` holds the course-content check (`check:data`, which also runs the course's own rules in `check-course.mjs`), the course map generator (`course-map`), the backup merge tests (`test:merge`), the saved-profile check (`check:profile`), the browser smoke test (`test:smoke`) and the parity tools, all described below. `frontend/scripts/check-worker.mjs` checks a running `npx wrangler dev`: deep links, static files and headers, the API, and offline use through the service worker.
- `worker/` contains the recovered Cloudflare Worker API, NVIDIA client, usage safeguards (including the Turnstile bot check in `worker/services/turnstile.ts`, and the daily caps, counted by the `UsageCap` Durable Object in `worker/services/usage-cap.ts`; see SECURITY.md) and tutor prompts.
- `test/` holds the Worker API tests (`worker.test.mjs`), the site tests for the embedded files (`site.test.mjs`), the Turnstile guard test (`turnstile-guard.test.mjs`) and the drift check for the AI agents' instruction files (`agent-rules.test.mjs`); `npm run test:worker` runs them.
- `AGENTS.md` holds the rules every person and AI agent follows here; `CLAUDE.md` imports it, `.github/copilot-instructions.md` copies its shared rule word for word, and `.gemini/settings.json` points Gemini at it.
- `shared/` contains the brand, constants, scenarios and validation schemas used by both the Worker and the frontend.
- `deploy/embedded-worker.ts` is the Worker entry point. It first sends plain `http://` requests to the same URL on `https://` (301; workers.dev has no "Always Use HTTPS" setting). It passes `/api/*` requests to `worker/index.ts`. It also serves the embedded browser files with their content types and caching headers, and uses the app shell for routes such as `/learn`.
- `scripts/build-embedded.mjs` packages `frontend/dist` into the ignored `dist/embedded/assets.js` module. `npm run build` at the root builds the frontend and then runs this script, and Wrangler runs `npm run build` for development and deployment.
- `frontend-compiled/` is the compiled release recovered from the live site before the rebuild. It is no longer deployed. It is kept as the reference for parity checks and course-content checks: `FRONTEND_DIR=frontend-compiled node scripts/build-embedded.mjs` embeds it instead. The `archive/original-release` branch keeps the repository as it was before the rebuild.

Inside `frontend/src`: `pages/` holds one file (or folder, for larger pages) per route, `components/ui/` the shared buttons, fields, notices, dialogs and badges, `components/` the app shell, chat and exercise components, `lib/` storage, AI (including a learner's own key, `own-key.ts`) and progress logic, `data/` the course content (each unit's lessons in `data/lessons/<unit>.ts`, written card by card with `data/lesson-kit.ts`, and the words it adds in `data/words/<unit>.ts`, one line per word, read by `data/word-kit.ts`; after adding, renaming or moving a lesson, `npm --prefix frontend run course-map` rewrites `data/course-map.ts`), `i18n/` the translations, and `styles/` the global CSS and the Lexend fonts with their licence. `main.tsx` starts the app and `router.tsx` defines the routes.

## Local development

Use Node.js 22.22 or newer (`.nvmrc` pins 22) and npm from the repository root.

```sh
npm install          # also installs frontend/ dependencies
npx wrangler dev     # builds the frontend and serves the Worker
```

Open the localhost URL printed by Wrangler. To enable the AI features locally, copy `.dev.vars.example` to `.dev.vars` and replace the placeholder with your NVIDIA API key. Keep `.dev.vars` out of Git. The example file also sets Cloudflare's public Turnstile test keys and `TURNSTILE_HOSTNAMES=example.com` (the hostname their Siteverify result names), so the bot check works locally without the live widget.

For frontend work with hot reload, run `npm run dev` in `frontend/` alongside `npx wrangler dev`; Vite proxies `/api` to the Worker on port 8787.

## Verification and deployment

```sh
npm run format:check                      # Prettier (`npm run format` fixes it); see .prettierignore for what it leaves alone
npm run typecheck
npm --prefix frontend run typecheck
npm --prefix frontend run check:data      # content vs the recovered release, and the course's rules (check-course.mjs)
npm --prefix frontend run test:merge      # backup merge unit tests
npm run test:worker                       # Worker API and site tests, Turnstile guard, agent-rules drift check (all mocked)
npx wrangler deploy --dry-run
npm --prefix frontend run test:smoke      # every page in a browser (needs the build the dry run made)
```

`test:smoke` (`frontend/scripts/smoke.mjs`) serves `frontend/dist` with `vite preview` and opens every page on a 320 px phone, a 390 px phone and a desktop, and again in Arabic with dark mode and extra large text. A page fails if it throws or logs an error, has no main heading, is wider than the screen, or has a button or other control smaller than 24 × 24 px. The AI is reported as unavailable, so nothing leaves the page. Set `CHROMIUM_PATH` to the browser to use.

GitHub Actions runs these checks (and the dry run) on every pull request and push to `main` (`.github/workflows/ci.yml`, job `test`), with `TURNSTILE_LIVE_SITEVERIFY=1`, which adds a check against the real Siteverify with Cloudflare's public test keys. The dry run bundles the Worker and frontend locally. Nothing deploys automatically on push.

To release `main` to Cloudflare, run **Actions → Deploy → Run workflow** on `main` (`.github/workflows/deploy.yml`). It uses the `production` environment (`CLOUDFLARE_API_TOKEN` secret and `CLOUDFLARE_ACCOUNT_ID` variable), runs the full install, checks, tests and build, deploys with `wrangler.jsonc`, downloads the live script to verify it matches the build byte for byte, and checks `GET /api/health`. As a fallback, sign in locally to the account that owns the `englishy` Worker and run `npm run deploy`. `wrangler.jsonc` lists the secrets under `secrets.required`, so a deploy stops with an error if one is missing.

After a deploy, `GET /api/health` answers `{"ok":true,"service":"englishy"}`: the uptime check, the same convention as Wind's (whose answer adds the fields its older pages read). Whether AI is available is `GET /api/ai/status`.

| Secret | What it is for |
| --- | --- |
| `NVIDIA_API_KEY` | The AI tutor and every other AI feature (NVIDIA API). |
| `TURNSTILE_SECRET_KEY` | Checks Turnstile tokens with Siteverify and signs the AI session cookie. It belongs to the "Englishy AI features" widget (Cloudflare dashboard → Application security → Turnstile). |

To set or rotate a secret, use `npx wrangler secret put <NAME> --name englishy` and enter the value interactively. That command creates and deploys a new Worker version, so run it only when a production change is intended. Secrets never go in a file, a commit or a log.

## Bot check for the AI features (Turnstile)

The AI routes (`/api/ai/tutor`, `conversation`, `assist`, `report`, `writing`, `explain`, `exercises`, and Real life's `understand` and `reply`) call NVIDIA with the owner's key and are open to anonymous visitors. The origin check only stops browsers on other sites, and the burst limit counts per IP, so Cloudflare Turnstile checks that a real browser is asking:

1. Before its first AI request, the page asks `GET /api/ai/session` whether it already has a session. If not, it loads Turnstile's script from `https://challenges.cloudflare.com` and runs one challenge. The widget is in Managed mode with appearance "interaction-only", so most visitors see nothing; a small panel appears only when Turnstile wants a tick.
2. The page sends the single-use token to `POST /api/ai/session`. The Worker checks it with Siteverify (the secret, the token and the visitor's `CF-Connecting-IP`; then `success` and the `hostname` against `TURNSTILE_HOSTNAMES`) and sets a signed, HttpOnly, `SameSite=Strict` cookie, `__Host-englishy-ai`, that lasts an hour. There is one widget per hostname, so the sitekey and hostname tie a token to this site.
3. **Protected by default.** `handleRequest` (`worker/index.ts`) serves only the routes on `OPEN_API_ROUTES` before the check: `GET /api/health`, `GET /api/ai/status` and `GET`/`POST /api/ai/session`. Every other `/api/` request, of any method, needs the cookie (`requireSession` in `worker/services/turnstile.ts`), checked before the route, the burst limit, the daily quota and any NVIDIA call, so a refused request costs nothing and a route added later is covered automatically. Without a valid session the answer is `403` with the code `verification_required`; a rejected token is `403 verification_failed`. The page then runs a new check and retries once.

`test/turnstile-guard.test.mjs` (run by CI) fails if any route can reach NVIDIA without a session, if `OPEN_API_ROUTES` gains a route without a comment or stops matching what is served before the check, or if a new AI route is not listed in its `AI_ROUTES`. `AGENTS.md` holds the rule for people and AI agents.

The cookie is an HMAC (keyed from `TURNSTILE_SECRET_KEY`) over its expiry, the hostname and the visitor's network (the IPv4 address, or the IPv6 /64), so one solved challenge can't be copied to other networks or forged. A visitor who changes network gets a new, usually invisible, check.

**Fail closed.** If Siteverify can't be reached or reports an error on its side, or `TURNSTILE_SITE_KEY`, `TURNSTILE_SECRET_KEY` or `TURNSTILE_HOSTNAMES` is missing, no session is issued and protected routes answer `503 verification_unavailable`, logged at error level so the "Worker errors (logged)" monitor sees it. There is no bypass flag or development skip: Cloudflare's test keys work locally only because their result names `example.com`, which only a local `TURNSTILE_HOSTNAMES` allows. Lessons, vocabulary and grammar don't use the API, so they keep working.

The sitekey and hostnames are public and live in `wrangler.jsonc` (`TURNSTILE_SITE_KEY`, `TURNSTILE_HOSTNAMES`); the widget allows only `englishy.assistant-service.workers.dev`. The code is in `worker/services/turnstile.ts` (Worker) and `frontend/src/lib/turnstile.ts` and `frontend/src/lib/ai.ts` (page). The page's CSP allows `https://challenges.cloudflare.com` in `script-src` and `frame-src`, and `https://openrouter.ai` in `connect-src` for a learner's own key (below) (`scripts/build-embedded.mjs`). The service worker never handles cross-origin requests or `/api/`.

### A learner's own AI key (OpenRouter)

A learner can add their own free OpenRouter key under **Use your own key → Your AI key** (`/ownkey`). Every AI feature then asks that key first, straight from the browser, with NVIDIA's free Nemotron models on OpenRouter; without a key nothing changes.

- **Same answers.** `frontend/src/lib/own-key-runner.ts` runs the Worker's own route code (`worker/routes/ai.ts`) in the browser with an OpenRouter client, so prompts, history limits, answer checks and JSON repair match Englishy's AI. It is loaded only when a key is saved.
- **Instant fallback.** If the key's request fails (refused key, daily or per-minute limit, busy models, network, a reply that breaks off or fails the checks), `frontend/src/lib/ai.ts` sends the same request to the Worker at once, through the bot check and every safeguard above, and a short note tells the learner. A failure that will last (a refused key, the daily limit) pauses the key for that long, so later requests go straight to the Worker.
- **The key stays in the browser.** It is kept in `localStorage` (`ln-own-key`), or in `sessionStorage` when the learner doesn't want it remembered, and sent only to `https://openrouter.ai`. The Worker never sees it, backups never include it, and **Delete all my data** removes it. Requests made with it don't count against the Worker's caps.
- **Why OpenRouter.** NVIDIA's API refuses requests from web pages, so a `nvapi-` key can't be used from the browser.

`AGENTS.md` allows this one exception to the rule that paid AI calls pass the bot check.

### Parity checks against the recovered release

`frontend/scripts/` compares the rebuilt app with `frontend-compiled/` in Chromium. Serve the reference with the Worker on port 8787 (`FRONTEND_DIR=frontend-compiled`) and the rebuild with `npx vite preview --port 4173` in `frontend/`, then run these commands from `frontend/` (or call them as `frontend/scripts/...` from the repository root):

```sh
node scripts/compare-pages.mjs <page>[,<page>...]   # screenshots, text, titles, API calls, console errors
node scripts/check-flow-data.mjs <page>[,...]       # stored IndexedDB and localStorage after a flow
node scripts/check-settings-data.mjs                # backup restore, replace, clear and preferences
```

Pages and flows are defined in `frontend/scripts/compare-routes.mjs`. Pages that changed on purpose (see "Changes vs original app" below), such as lessons that lost their audio questions, differ from the reference by design. Every capture seeds the same saved learner, freezes time, disables animation and answers `/api/*` from fixtures, so no live AI is called. Set `CHROME_PATH` if Playwright's bundled browser is not installed.

`npm --prefix frontend run check:profile` (`frontend/scripts/check-saved-profile.mjs`) opens five pages with the same saved learner on `REFERENCE_URL` and on `FRONTEND_URL` (default `http://127.0.0.1:4173`), and checks that both show the same states and keep the saved data. `REFERENCE_URL` defaults to the live site, which now serves the rebuild, so set it to `http://127.0.0.1:8787` to compare with the recovered release. This script reads `CHROMIUM_PATH` instead of `CHROME_PATH`.

## Rebuild notes

The original frontend source was lost; the app was rebuilt from the compiled release and verified screen by screen (desktop and mobile, light and dark, and Arabic right-to-left) and by comparing stored learner data. Existing learners keep their progress: the IndexedDB database (`linguanest` v2), its stores, the `ln-` localStorage keys, the backup format and the service worker cache prefix are unchanged. Zod is pinned to the recovered version, 4.6.7.

## Changes vs original app

The rebuilt frontend matches the compiled release except for these intentional changes. Each one lands in its own commit after a faithful rebuild of the page.

| Area | Original behaviour | Rebuilt behaviour | Test |
| --- | --- | --- | --- |
| Settings → **Add to my progress (safe)** | When a backup lesson had a higher best score, its latest attempt score and date replaced a newer attempt already on the device. A newly completed backup row with a lower best score could also lower the stored best, and a backup row that was only started could undo a completion on the device. | Keeps the higher best score, the larger attempt count, the earlier start date and any completion (from the earlier completion date), and takes the latest attempt's score and date together from whichever record was updated more recently. Storage format is unchanged. | `frontend: npm run test:merge`, `frontend/scripts/check-settings-data.mjs --expect-merge-fix` |
| Your own AI key | Every AI request went to the Worker and NVIDIA. | The **Your AI key** page (`/ownkey`, in the profile menu): with a saved OpenRouter key, every AI feature asks it first from the browser, and Englishy's AI answers at once if it fails. Help → Privacy and the FAQ say where requests go. The key uses new `ln-own-key*` storage entries; the backup format and database are unchanged. | `frontend: npm run check:data` (new labels and privacy text in `frontend/scripts/release-changes.mjs`) |
| Design and navigation | A sidebar with every page, boxed cards with borders and gradients, and a 7-step setup. | A calm look (warm white, one teal accent, no gradients, larger text) and five places: Home, Learn (course and grammar), Practise (exercises and vocabulary), Real life and AI Tutor (chat, conversations and writing), with a profile menu for Progress, Settings, Your AI key and Help; a bottom bar on phones. Each page leads with one main action and shows only what applies: Home has the next lesson, a short list of other things to do (words to review only when some are due) and a one-line box to ask the tutor; Practise starts with a mixed review; a place's tabs are the title of its pages; Progress shows this week, the course by level, words and achievements; Help's articles open one at a time. Lessons open in a focus mode, setup has 5 steps (the menu language and the first language each keep their own step), every page downloads on its own and the rest download while the phone is idle (or when a link to one is touched), so switching pages doesn't wait or flash a placeholder (`frontend/src/page-loaders.ts`), and the Worker writes a page's own title and description into the HTML for guides, grammar topics and conversations. Routes, saved progress, backups and the `linguanest` database are unchanged. | `frontend: npm run test:smoke`, `npm run check:profile`; `test/site.test.mjs` (page titles) |
| Read aloud, speaking and dictation | Listen buttons on lessons, words, grammar, vocabulary and AI replies; a Speaking & Listening page; a microphone in role-play; 66 lesson questions and 1 level-check question that needed audio; voice and speed settings. All used the browser's speech features. | Removed. `/speaking` opens Practise, and the page's Permissions-Policy allows no microphone. Saved progress, backups and the `linguanest` database are unchanged: `speechRate` and `voiceURI` stay in the stored preferences unused, and drafts of lessons that lost questions restart. | `frontend: npm run check:data` (the intended content changes are listed in `frontend/scripts/release-changes.mjs`) |
| Course and daily plan | 43 lessons in 7 units, each a page of explanation followed by its questions. Home led with the next lesson, and Progress showed the course by level. | 13 units from Pre-A1 to A1, each with 8 lessons, a can-do goal, a short story and a checkpoint: 104 lessons, 748 questions and 802 words with translations in seven languages. The first release's lessons keep their text and questions. Lessons teach card by card: a short explanation, examples, then two to four questions. Home is **Today**, a plan of up to three steps (review the words that are due, take the next stop on the road, then use it in a role-play, or a mixed review without AI); Learn is the road through the units; Progress lists what the learner can do, with a certificate to save or share for each finished level. Finishing Pre-A1 moves a learner set to Pre-A1 up to A1. A checkpoint passes at 80% and completes its unit's lessons, with no score of their own; a retry asks each lesson's next questions. Learners who had finished a level's lessons in the first release keep its badge. A sentence to correct that comes back unchanged counts as wrong. Saved progress, backups and the `linguanest` database are unchanged: stories and checkpoints are rows in the lessons store (`story:<unit>`, `checkpoint:<unit>`). | `frontend: npm run check:data` (with `scripts/check-course.mjs`), `npm run test:smoke`, `npm run check:profile` |

## Licence

See the [proprietary terms](LICENSE) for Englishy’s code and course content. Existing MIT grants remain valid. Third-party parts, such as the Lexend font (`frontend/src/styles/fonts/OFL.txt`) and the npm packages bundled into the Worker, keep their own licences; they are listed in `THIRD_PARTY_NOTICES.md`.
