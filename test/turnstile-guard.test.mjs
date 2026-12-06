// Guard test: nothing that can reach a paid AI provider (NVIDIA today, any other later) answers without a Turnstile
// session. It fails when
//   - a route under /api/ answers a request that has no session, unless the route is on OPEN_API_ROUTES in
//     worker/index.ts (the short, commented list of exceptions);
//   - handleRequest can do anything before the Turnstile check other than serve those open routes;
//   - the NVIDIA client is created anywhere but after the check, or a module not listed below makes outbound requests.
// If it fails for code you added: put the new route behind the check (anything after `await requireSession` in
// handleRequest is). Don't weaken this test or add a provider-calling route to OPEN_API_ROUTES.
//   npm run test:worker

import test, { after, before } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { build } from "esbuild";

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const HOST = "englishy.test";
const SITEVERIFY = "https://challenges.cloudflare.com/turnstile/v0/siteverify";
const METHODS = ["GET", "HEAD", "POST", "PUT", "PATCH", "DELETE"];
// Every route that reaches NVIDIA (or any other paid provider). Add each new one here; the check below already covers
// it, and this list makes sure nobody adds one without looking at this file.
const AI_ROUTES = [
  "/api/ai/tutor",
  "/api/ai/conversation",
  "/api/ai/assist",
  "/api/ai/report",
  "/api/ai/writing",
  "/api/ai/explain",
  "/api/ai/exercises",
  "/api/ai/understand",
  "/api/ai/reply",
];
// Modules allowed to make outbound requests or to name a provider's address, and why. Anything else fails the test.
const OUTBOUND_MODULES = {
  "worker/services/nvidia.ts": "the NVIDIA client; handleRequest creates it only after the Turnstile check",
  "worker/services/turnstile.ts": "calls Siteverify, and nothing else",
  "worker/index.ts": "passes its fetch to the NVIDIA client (after the check) and to startSession (Siteverify)",
  "worker/env.ts": "the default NVIDIA base URL",
};
const PROVIDER_HOSTS = /nvidia\.com|groq\.com|tavily\.com|langsearch\.com|openai\.com|anthropic\.com|generativelanguage\.googleapis\.com|openrouter\.ai|mistral\.ai|cohere\.(?:ai|com)|together\.(?:ai|xyz)|deepseek\.com|perplexity\.ai/i;

const read = (rel) => fs.readFileSync(path.join(ROOT, rel), "utf8");
const stripComments = (code) => code.replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "").replace(/ \/\/ [^'"`\n]*$/gm, "");
function sources() {
  const out = [];
  const walk = (dir) => {
    for (const e of fs.readdirSync(path.join(ROOT, dir), { withFileTypes: true })) {
      const rel = `${dir}/${e.name}`;
      if (e.isDirectory()) walk(rel);
      else if (/\.(ts|js|mjs)$/.test(e.name)) out.push({ rel, text: read(rel) });
    }
  };
  for (const dir of ["worker", "deploy", "shared"]) walk(dir);
  return out;
}

let dir, api;
before(async () => {
  dir = fs.mkdtempSync(path.join(os.tmpdir(), "englishy-guard-"));
  const outfile = path.join(dir, "worker.mjs");
  await build({
    stdin: { contents: 'export * from "./worker/index.ts"; export { aiRoutes } from "./worker/routes/ai.ts";', resolveDir: ROOT, loader: "ts" },
    bundle: true, format: "esm", platform: "node", target: "es2022", outfile, logLevel: "error",
  });
  api = await import(pathToFileURL(outfile).href);
});
after(() => fs.rmSync(dir, { recursive: true, force: true }));

function recordingFetch() {
  const calls = [];
  const fn = async (url) => {
    calls.push(String(url));
    if (String(url) === SITEVERIFY) return Response.json({ success: true, hostname: HOST, action: "englishy-ai" });
    return new Response("no provider calls in tests", { status: 502 });
  };
  fn.calls = calls;
  return fn;
}
const limiter = () => ({ keys: [], async limit({ key }) { this.keys.push(key); return { success: true }; } });
const env = (rl) => ({
  NVIDIA_API_KEY: "nvapi-test-key-not-real",
  TURNSTILE_SITE_KEY: "0x4AAAAAAAtest-sitekey",
  TURNSTILE_SECRET_KEY: "0x4AAAAAAAtest-secret-not-real",
  TURNSTILE_HOSTNAMES: HOST,
  AI_RATE_LIMITER: rl,
});
const req = (p, method, body) =>
  new Request(`https://${HOST}${p}`, {
    method,
    headers: { Origin: `https://${HOST}`, "CF-Connecting-IP": "203.0.113.9", ...(body === undefined ? {} : { "Content-Type": "application/json" }) },
    body: body === undefined ? undefined : JSON.stringify(body),
  });

test("the guard lists every AI route the Worker has", () => {
  const routes = Object.keys(api.aiRoutes).map((name) => `/api/ai/${name}`);
  assert.deepEqual(routes.sort(), [...AI_ROUTES].sort(), "a new AI route must be added to AI_ROUTES in this test");
});

// Every /api/ path the code names, every AI route, and some paths that don't exist yet (a future route).
function knownApiPaths() {
  const paths = new Set(["/api/", "/api/new-feature", "/api/ai/brand-new-route", "/api/ai/tutor/", "/api/AI/TUTOR", "/api/ai/tutor/extra", ...AI_ROUTES]);
  for (const name of Object.keys(api.aiRoutes)) paths.add(`/api/ai/${name}`);
  // '/api/...' paths and 'METHOD /api/...' routes named anywhere in the Worker's source
  for (const { text } of sources()) {
    for (const m of text.matchAll(/['"`](?:(?:GET|HEAD|POST|PUT|PATCH|DELETE) )?(\/api\/[A-Za-z0-9/_.-]*)['"`]/g)) paths.add(m[1]);
  }
  for (const r of api.OPEN_API_ROUTES) paths.add(r.split(" ")[1]);
  return [...paths];
}

test("every /api/ route answers 403 without a Turnstile session, unless it is on OPEN_API_ROUTES", async () => {
  const fetchImpl = recordingFetch();
  const rl = limiter();
  let checked = 0;
  for (const p of knownApiPaths()) {
    for (const method of METHODS) {
      if (api.OPEN_API_ROUTES.has(`${method} ${p}`)) continue;
      const body = method === "GET" || method === "HEAD" ? undefined : { token: "t", messages: [{ role: "user", content: "hi" }] };
      const res = await api.handleRequest(req(p, method, body), env(rl), fetchImpl);
      assert.equal(res.status, 403, `${method} ${p} must need a session`);
      if (method !== "HEAD") assert.equal((await res.json()).error.code, "verification_required", `${method} ${p}`);
      checked++;
    }
  }
  assert.ok(checked > 50, `checked ${checked} route and method pairs`);
  assert.deepEqual(fetchImpl.calls, [], "no request without a session reached NVIDIA, Siteverify or anything else");
  assert.deepEqual(rl.keys, [], "no request without a session was counted against a rate limit");
});

test("the open routes never reach a provider", async () => {
  const fetchImpl = recordingFetch();
  for (const r of api.OPEN_API_ROUTES) {
    const [method, p] = r.split(" ");
    const res = await api.handleRequest(req(p, method, method === "POST" ? { token: "t" } : undefined), env(limiter()), fetchImpl);
    assert.ok(res.status < 500, `${r} answers`);
  }
  assert.ok(fetchImpl.calls.every((url) => url === SITEVERIFY), `open routes may only call Siteverify: ${fetchImpl.calls}`);
});

test("if Siteverify can't be reached, no session is issued and no route opens (fail closed)", async () => {
  const calls = [];
  const down = async (url) => { calls.push(String(url)); throw new TypeError("network down"); };
  const session = await api.handleRequest(req("/api/ai/session", "POST", { token: "XXXX.DUMMY.TOKEN.XXXX" }), env(limiter()), down);
  assert.equal(session.status, 503);
  assert.equal((await session.json()).error.code, "verification_unavailable");
  assert.equal(session.headers.get("set-cookie"), null);
  for (const p of AI_ROUTES) {
    const res = await api.handleRequest(req(p, "POST", { messages: [] }), env(limiter()), down);
    assert.equal(res.status, 403, p);
  }
  assert.deepEqual(calls, [SITEVERIFY], "only the one Siteverify attempt; nothing reached NVIDIA");
});

// Against the real Siteverify, with Cloudflare's public test secrets. CI sets TURNSTILE_LIVE_SITEVERIFY=1.
test("live Siteverify with Cloudflare's test secrets: pass, fail, spent token, and never the live hostname", { skip: process.env.TURNSTILE_LIVE_SITEVERIFY !== "1" && "set TURNSTILE_LIVE_SITEVERIFY=1 (CI does) to run" }, async () => {
  const live = async (secret, hostnames) => {
    for (let attempt = 1; ; attempt++) {
      const e = { ...env(limiter()), TURNSTILE_SECRET_KEY: secret, TURNSTILE_HOSTNAMES: hostnames };
      const res = await api.handleRequest(req("/api/ai/session", "POST", { token: "XXXX.DUMMY.TOKEN.XXXX" }), e, fetch);
      if (res.status !== 503 || attempt === 3) return res;   // 503: Siteverify unreachable; try again
      await new Promise((r) => setTimeout(r, 2000));
    }
  };
  assert.equal((await live("1x0000000000000000000000000000000AA", "example.com")).status, 200, "1x...AA always passes");
  const fail = await live("2x0000000000000000000000000000000AA", "example.com");
  assert.equal(fail.status, 403, "2x...AA always fails");
  assert.equal((await fail.json()).error.code, "verification_failed");
  assert.equal((await live("3x0000000000000000000000000000000AA", "example.com")).status, 403, "3x...AA: token already spent");
  assert.equal((await live("1x0000000000000000000000000000000AA", HOST)).status, 403, "a test key never passes for the live hostname");
});

test("OPEN_API_ROUTES is short, commented, and exactly what handleRequest serves before the check", () => {
  const src = read("worker/index.ts");
  const start = src.indexOf("export async function handleRequest(");
  const gate = src.indexOf("await requireSession(request, env)", start);
  assert.ok(start >= 0 && gate > start, "handleRequest runs requireSession");
  const beforeGate = stripComments(src.slice(start, gate));

  const served = [...beforeGate.matchAll(/'((?:GET|HEAD|POST|PUT|PATCH|DELETE) \/api\/[^']*)'/g)].map((m) => m[1]);
  assert.deepEqual([...new Set(served)].sort(), [...api.OPEN_API_ROUTES].sort(), "routes served before the check = OPEN_API_ROUTES");
  assert.ok(api.OPEN_API_ROUTES.size <= 6, "keep the exceptions few");
  const listStart = src.indexOf("export const OPEN_API_ROUTES");
  const list = src.slice(listStart, src.indexOf("]);", listStart));
  for (const r of api.OPEN_API_ROUTES) assert.match(list, new RegExp(`'${r}',\\s*//\\s*\\S`), `${r} needs a comment saying why it is open`);

  // Before the check: no provider client, no outbound request, and only these functions.
  const bodyBeforeGate = beforeGate.slice(beforeGate.indexOf("{"));   // skip the signature (its default `= fetch`)
  assert.ok(!/NvidiaClient|fetchImpl\s*\(|(?<![.\w$])fetch\s*\(/.test(bodyBeforeGate), "nothing before the check may call a provider");
  const allowed = new Set([
    "handleRequest", "if", "catch", "URL", "readConfig", "corsHeaders", "isAllowedOrigin", "errorResponse", "json",
    "Response", "sessionStatus", "checkBurst", "clientKey", "readJsonBody", "startSession", "ApiError",
  ]);
  const calls = [...beforeGate.matchAll(/(?<![.\w$])([A-Za-z_$][\w$]*)\s*\(/g)].map((m) => m[1]);
  const unexpected = [...new Set(calls)].filter((c) => !allowed.has(c));
  assert.deepEqual(unexpected, [], "handleRequest calls something new before the Turnstile check; move it after the check");
});

test("the NVIDIA client is created in one place, after the check", () => {
  const uses = sources().flatMap(({ rel, text }) => [...text.matchAll(/new NvidiaClient\s*\(/g)].map((m) => ({ rel, at: m.index })));
  assert.equal(uses.length, 1, "exactly one place creates the NVIDIA client");
  assert.equal(uses[0].rel, "worker/index.ts");
  assert.ok(uses[0].at > read("worker/index.ts").indexOf("await requireSession(request, env)"), "it comes after the Turnstile check");
});

test("only known modules make outbound requests or name a provider", () => {
  // A call of the global fetch (not a method named fetch, like a Worker's `fetch(request, env) {` or ASSETS.fetch).
  const fetchCall = /(?:await|return|=>|=|\(|,|\?|:|&&|\|\|)\s*fetch\s*\(/;
  for (const { rel, text } of sources()) {
    const outbound = /fetchImpl/.test(text) || fetchCall.test(text) || PROVIDER_HOSTS.test(text);
    if (outbound) assert.ok(rel in OUTBOUND_MODULES, `${rel} makes outbound requests or names a provider: route its use behind the Turnstile check and list it in OUTBOUND_MODULES with the reason`);
  }
  const turnstile = read("worker/services/turnstile.ts");
  const targets = [...turnstile.matchAll(/fetchImpl\(\s*([^,)]+)/g)].map((m) => m[1].trim());
  assert.deepEqual([...new Set(targets)], ["SITEVERIFY_URL"], "the Turnstile module only calls Siteverify");
  assert.ok(!/NvidiaClient|fetchImpl/.test(read("deploy/embedded-worker.ts")), "the static-file entry never calls a provider");
});
