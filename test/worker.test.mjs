// Worker API tests: the Turnstile bot check in front of the AI routes, and the routes it must leave alone.
// The Worker (worker/index.ts) is bundled with esbuild and called directly. Siteverify and NVIDIA are mocked through
// handleRequest's fetch parameter, so nothing here reaches the network.
//   npm run test:worker

import test, { after, before, beforeEach } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { build } from "esbuild";

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const HOST = "englishy.test";
const ORIGIN = `https://${HOST}`;
const IP = "203.0.113.7";
const SECRET = "0x4AAAAAAAtest-secret-not-real";
const SITE_KEY = "0x4AAAAAAAtest-sitekey";
const SITEVERIFY = "https://challenges.cloudflare.com/turnstile/v0/siteverify";
const PROFILE = { level: "a1", nativeLanguage: "es", explanationLanguage: "es", variety: "british", goals: [] };
const ASSIST = { profile: PROFILE, scenarioId: "ordering-food", kind: "translate", messages: [] };

let dir, api, turnstile;
before(async () => {
  dir = fs.mkdtempSync(path.join(os.tmpdir(), "englishy-worker-test-"));
  const outfile = path.join(dir, "worker.mjs");
  await build({
    stdin: {
      contents: 'export * from "./worker/index.ts"; export * as turnstile from "./worker/services/turnstile.ts"; export { UsageCap } from "./worker/services/usage-cap.ts"; export { resetMemoryUsage } from "./worker/services/usage.ts";',
      resolveDir: ROOT,
      loader: "ts",
    },
    bundle: true,
    format: "esm",
    platform: "node",
    target: "es2022",
    outfile,
    logLevel: "error",
  });
  ({ turnstile, ...api } = await import(pathToFileURL(outfile).href));
});
after(() => fs.rmSync(dir, { recursive: true, force: true }));

// ---- helpers -------------------------------------------------------------------------------------------------

let logs = [];
const realConsole = { warn: console.warn, error: console.error };
beforeEach(() => {
  api.resetMemoryUsage();
  logs = [];
  console.warn = (...a) => logs.push(a.join(" "));
  console.error = (...a) => logs.push(a.join(" "));
});
after(() => Object.assign(console, realConsole));

function limiter() {
  const keys = [];
  return { keys, async limit({ key }) { keys.push(key); return { success: true }; } };
}

// The real UsageCap Durable Object (worker/services/usage-cap.ts) on an in-memory storage, behind a fake USAGE binding.
function memoryStorage() {
  const m = new Map();
  return {
    data: m,
    async get(keys) { return new Map(keys.filter((k) => m.has(k)).map((k) => [k, m.get(k)])); },
    async put(entries) { for (const [k, v] of Object.entries(entries)) m.set(k, v); },
    async list({ end } = {}) { return new Map([...m].filter(([k]) => end === undefined || k < end).sort()); },
    async delete(keys) { let n = 0; for (const k of keys) if (m.delete(k)) n++; return n; },
  };
}
function usageBinding() {
  const objects = new Map();
  const binding = {
    names: [],
    idFromName(name) { binding.names.push(name); return name; },
    get(id) {
      if (!objects.has(id)) objects.set(id, { storage: memoryStorage(), object: null });
      const o = objects.get(id);
      o.object ??= new api.UsageCap({ storage: o.storage });
      return { fetch: (url, init) => o.object.fetch(new Request(url, init)) };
    },
    storage: (id = "global") => objects.get(id)?.storage.data,
  };
  return binding;
}

function makeEnv(extra = {}) {
  return {
    USAGE: usageBinding(),
    NVIDIA_API_KEY: "nvapi-test-key-not-real",
    TURNSTILE_SITE_KEY: SITE_KEY,
    TURNSTILE_SECRET_KEY: SECRET,
    TURNSTILE_HOSTNAMES: HOST,
    AI_RATE_LIMITER: limiter(),
    ...extra,
  };
}

/** A fake fetch: Siteverify answers with `verify` (an object, a Response, or a function that throws); NVIDIA replies "Hola". */
function makeFetch(verify = { success: true, hostname: HOST }) {
  const calls = [];
  const fn = async (url, init = {}) => {
    calls.push({ url: String(url), body: init.body === undefined ? "" : String(init.body) });
    if (String(url) === SITEVERIFY) {
      if (typeof verify === "function") return verify();
      if (verify instanceof Response) return verify;
      return Response.json(verify);
    }
    return Response.json({ choices: [{ message: { content: "Hola" } }] });
  };
  fn.calls = calls;
  fn.siteverifyCalls = () => calls.filter((c) => c.url === SITEVERIFY);
  fn.nvidiaCalls = () => calls.filter((c) => c.url !== SITEVERIFY);
  return fn;
}

function req(p, { method = "POST", body, cookie, ip = IP, origin = ORIGIN, host = HOST } = {}) {
  const headers = { "CF-Connecting-IP": ip };
  if (origin) headers.Origin = origin;
  if (cookie) headers.Cookie = cookie;
  if (body !== undefined) headers["Content-Type"] = "application/json";
  return new Request(`https://${host}${p}`, { method, headers, body: body === undefined ? undefined : JSON.stringify(body) });
}

const errorCode = async (res) => (await res.clone().json())?.error?.code;
const cookieFrom = (res) => (res.headers.get("set-cookie") ?? "").split(";")[0];

async function startSession(env, fetchImpl = makeFetch(), opts = {}) {
  const res = await api.handleRequest(req("/api/ai/session", { body: { token: "token-from-the-widget" }, ...opts }), env, fetchImpl);
  assert.equal(res.status, 200, "session started");
  return cookieFrom(res);
}

// ---- the bot check -------------------------------------------------------------------------------------------

test("GET /api/ai/session gives the public sitekey and says there is no session yet", async () => {
  const res = await api.handleRequest(req("/api/ai/session", { method: "GET", origin: null }), makeEnv(), makeFetch());
  assert.equal(res.status, 200);
  assert.deepEqual(await res.json(), { siteKey: SITE_KEY, active: false, expiresAt: null });
});

test("AI routes refuse requests without a session, before any rate limit, quota or NVIDIA call", async () => {
  const env = makeEnv();
  const fetchImpl = makeFetch();
  for (const route of ["tutor", "conversation", "assist", "report", "writing", "explain", "exercises", "understand", "reply"]) {
    const res = await api.handleRequest(req(`/api/ai/${route}`, { body: ASSIST }), env, fetchImpl);
    assert.equal(res.status, 403, route);
    assert.equal(await errorCode(res), "verification_required", route);
  }
  assert.deepEqual(env.AI_RATE_LIMITER.keys, [], "no rate-limit bucket was touched");
  assert.equal(fetchImpl.calls.length, 0, "neither Siteverify nor NVIDIA was called");
});

test("refused requests don't use up a visitor's daily quota", async () => {
  const env = makeEnv({ AI_DAILY_LIMIT_PER_CLIENT: "2", AI_RATE_LIMITER: undefined });
  const ip = "198.51.100.23";
  for (let i = 0; i < 5; i++) {
    const res = await api.handleRequest(req("/api/ai/assist", { body: ASSIST, ip }), env, makeFetch());
    assert.equal(res.status, 403);
  }
  const cookie = await startSession(env, makeFetch(), { ip });
  for (let i = 0; i < 2; i++) {
    const res = await api.handleRequest(req("/api/ai/assist", { body: ASSIST, cookie, ip }), env, makeFetch());
    assert.equal(res.status, 200, `request ${i + 1} within the quota of 2`);
  }
  const third = await api.handleRequest(req("/api/ai/assist", { body: ASSIST, cookie, ip }), env, makeFetch());
  assert.equal(third.status, 429, "the quota itself still applies");
});

test("requests a route rejects as invalid don't use up the daily quota either", async () => {
  const env = makeEnv({ AI_DAILY_LIMIT_PER_CLIENT: "2", AI_RATE_LIMITER: undefined });
  const ip = "198.51.100.24";
  const cookie = await startSession(env, makeFetch(), { ip });
  for (const body of [{ ...ASSIST, scenarioId: "no-such-scenario" }, { ...ASSIST, kind: "nonsense" }, { nothing: true }]) {
    const fetchImpl = makeFetch();
    const res = await api.handleRequest(req("/api/ai/assist", { body, cookie, ip }), env, fetchImpl);
    assert.equal(res.status, 400, "rejected as invalid");
    assert.equal(fetchImpl.nvidiaCalls().length, 0, "no NVIDIA call");
  }
  for (let i = 0; i < 2; i++) {
    const res = await api.handleRequest(req("/api/ai/assist", { body: ASSIST, cookie, ip }), env, makeFetch());
    assert.equal(res.status, 200, `request ${i + 1} within the quota of 2`);
  }
  const third = await api.handleRequest(req("/api/ai/assist", { body: ASSIST, cookie, ip }), env, makeFetch());
  assert.equal(third.status, 429, "the quota counts the requests that reached NVIDIA");
});

test("a passing token starts a session, and the AI routes then work", async () => {
  const env = makeEnv();
  const fetchImpl = makeFetch();
  const res = await api.handleRequest(req("/api/ai/session", { body: { token: "token-from-the-widget" } }), env, fetchImpl);
  assert.equal(res.status, 200);
  const body = await res.json();
  assert.equal(body.ok, true);
  const now = Math.floor(Date.now() / 1000);
  assert.ok(body.expiresAt > now + 3500 && body.expiresAt <= now + 3600, "lasts an hour");

  const setCookie = res.headers.get("set-cookie");
  assert.match(setCookie, /^__Host-englishy-ai=\d{10}\.[A-Za-z0-9_-]{43}; /);
  for (const attr of ["Max-Age=3600", "Path=/", "Secure", "HttpOnly", "SameSite=Strict"]) assert.ok(setCookie.includes(attr), attr);
  assert.ok(!/Domain=/i.test(setCookie), "host-only cookie");

  const [call] = fetchImpl.siteverifyCalls();
  const sent = new URLSearchParams(call.body);
  assert.equal(sent.get("secret"), SECRET);
  assert.equal(sent.get("response"), "token-from-the-widget");
  assert.equal(sent.get("remoteip"), IP);

  const cookie = cookieFrom(res);
  const status = await (await api.handleRequest(req("/api/ai/session", { method: "GET", cookie }), env, fetchImpl)).json();
  assert.equal(status.active, true);
  assert.equal(status.expiresAt, body.expiresAt);

  const ai = await api.handleRequest(req("/api/ai/assist", { body: ASSIST, cookie }), env, fetchImpl);
  assert.equal(ai.status, 200);
  assert.deepEqual(await ai.json(), { text: "Hola" });
  assert.equal(fetchImpl.nvidiaCalls().length, 1);
  assert.equal(env.AI_RATE_LIMITER.keys.length, 2, "one burst count for the session, one for the AI request");
  assert.ok(env.AI_RATE_LIMITER.keys[0].startsWith("session:"), "the session uses its own bucket");
  assert.ok(!env.AI_RATE_LIMITER.keys[1].startsWith("session:"));
});

// ---- Real life ----------------------------------------------------------------------------------------------

/** Like makeFetch, but NVIDIA answers with `answer` as JSON text. */
function answeringFetch(answer) {
  const base = makeFetch();
  const fn = async (url, init = {}) => {
    if (String(url) === SITEVERIFY) return base(url, init);
    base.calls.push({ url: String(url), body: init.body === undefined ? "" : String(init.body) });
    return Response.json({ choices: [{ message: { content: JSON.stringify(answer) } }] });
  };
  fn.calls = base.calls;
  fn.nvidiaCalls = base.nvidiaCalls;
  return fn;
}

test("Real life: understand explains a text in the learner's language, as checked JSON", async () => {
  const env = makeEnv();
  const cookie = await startSession(env);
  const text = "Please confirm your availability for Saturday's shift by EOD Thursday.";
  const fetchImpl = answeringFetch({
    kind: "Un mensaje de tu jefa",
    meaning: "Tu jefa pregunta si puedes trabajar el sábado.",
    action: "",
    warning: null,
    simple: "Can you work on Saturday? Tell me before the end of Thursday.",
    words: [{ english: "availability", definition: "the times when you are free", translation: "disponibilidad", example: "Tell me your availability." }],
  });
  const res = await api.handleRequest(req("/api/ai/understand", { body: { profile: PROFILE, text }, cookie }), env, fetchImpl);
  assert.equal(res.status, 200);
  const body = await res.json();
  assert.equal(body.action, null, "an empty action becomes null");
  assert.equal(body.warning, null);
  assert.equal(body.words[0].translation, "disponibilidad");
  const [call] = fetchImpl.nvidiaCalls();
  const sent = JSON.parse(call.body);
  assert.match(sent.messages[0].content, /"Real life" helper/);
  assert.match(sent.messages[0].content, /in Spanish/, "explained in the learner's explanation language");
  assert.match(sent.messages[1].content, /<<<\n.*Saturday's shift/s, "the text goes in as data");
  assert.equal(sent.response_format?.type, "json_object");
});

test("Real life: reply writes the message and keeps only fixes that point at the learner's own English", async () => {
  const env = makeEnv();
  const cookie = await startSession(env);
  const intent = "yes I can work saturday but 2 hour late";
  const fetchImpl = answeringFetch({
    reply: "Hi Priya, yes, I can work on Saturday, but I will be about two hours late. Is that OK?",
    check: "Dices que sí puedes trabajar el sábado, pero llegarás dos horas tarde.",
    fixes: [
      { original: "2 hour late", better: "two hours late", why: "Hour necesita plural." },
      { original: "something they never wrote", better: "x", why: "y" },
      { original: "saturday", better: "saturday", why: "No change." },
    ],
    words: [],
  });
  const body = { profile: PROFILE, intent, received: "Could you cover Saturday's shift?", tone: "polite" };
  const res = await api.handleRequest(req("/api/ai/reply", { body, cookie }), env, fetchImpl);
  assert.equal(res.status, 200);
  const data = await res.json();
  assert.match(data.reply, /two hours late/);
  assert.deepEqual(data.fixes.map((f) => f.original), ["2 hour late"]);
  const sent = JSON.parse(fetchImpl.nvidiaCalls()[0].body);
  assert.match(sent.messages[0].content, /The tone is polite/);
  assert.match(sent.messages[1].content, /The message the learner is answering[\s\S]*What the learner wants to say/);

  for (const bad of [{ ...body, tone: "rude" }, { ...body, intent: "" }, { ...body, intent: "x".repeat(2001) }]) {
    const refused = await api.handleRequest(req("/api/ai/reply", { body: bad, cookie }), env, answeringFetch({}));
    assert.equal(refused.status, 400, "rejected as invalid before NVIDIA");
  }
});

test("a token Siteverify rejects, or one for another hostname, gets a 403 and no cookie", async () => {
  const env = makeEnv();
  const cases = [
    { success: false, "error-codes": ["invalid-input-response"] },
    { success: false, "error-codes": ["timeout-or-duplicate"] },
    { success: true, hostname: "evil.example" },
    { success: true, hostname: "example.com" },
    { success: true },
    { success: "true", hostname: HOST },
  ];
  for (const verify of cases) {
    const res = await api.handleRequest(req("/api/ai/session", { body: { token: "bad-token" } }), env, makeFetch(verify));
    assert.equal(res.status, 403, JSON.stringify(verify));
    assert.equal(await errorCode(res), "verification_failed");
    assert.equal(res.headers.get("set-cookie"), null);
  }
});

test("a missing, empty or oversized token gets a 403 without calling Siteverify", async () => {
  const env = makeEnv();
  const fetchImpl = makeFetch();
  for (const body of [{}, { token: "" }, { token: 42 }, { token: "x".repeat(2049) }]) {
    const res = await api.handleRequest(req("/api/ai/session", { body }), env, fetchImpl);
    assert.equal(res.status, 403, JSON.stringify(body).slice(0, 40));
    assert.equal(await errorCode(res), "verification_failed");
  }
  assert.equal(fetchImpl.siteverifyCalls().length, 0);
});

test("fails closed (503) when Siteverify can't be reached or has an error of its own", async () => {
  const env = makeEnv();
  const cases = [
    () => { throw new TypeError("network down"); },
    new Response("busy", { status: 500 }),
    new Response("not json", { status: 200 }),
    { success: false, "error-codes": ["internal-error"] },
    { success: false, "error-codes": ["invalid-input-secret"] },
  ];
  for (const verify of cases) {
    const res = await api.handleRequest(req("/api/ai/session", { body: { token: "token" } }), env, makeFetch(verify));
    assert.equal(res.status, 503);
    assert.equal(await errorCode(res), "verification_unavailable");
    assert.equal(res.headers.get("set-cookie"), null);
  }
});

test("fails closed (503) when the Turnstile settings are missing", async () => {
  for (const missing of ["TURNSTILE_SECRET_KEY", "TURNSTILE_SITE_KEY", "TURNSTILE_HOSTNAMES"]) {
    const env = makeEnv({ [missing]: undefined });
    const fetchImpl = makeFetch();
    const session = await api.handleRequest(req("/api/ai/session", { body: { token: "token" } }), env, fetchImpl);
    assert.equal(session.status, 503, missing);
    assert.equal(await errorCode(session), "verification_unavailable");
    const ai = await api.handleRequest(req("/api/ai/assist", { body: ASSIST }), env, fetchImpl);
    assert.equal(ai.status, 503, missing);
    assert.equal(await errorCode(ai), "verification_unavailable");
    assert.equal(fetchImpl.calls.length, 0);
    // Only the session endpoint's own burst bucket was counted, never an AI one.
    assert.ok(env.AI_RATE_LIMITER.keys.every((k) => k.startsWith("session:")), missing);
  }
});

test("expired, tampered, copied or forged session cookies are refused", async () => {
  const env = makeEnv();
  const now = Math.floor(Date.now() / 1000);
  const sign = (opts = {}) =>
    turnstile.signSession(opts.secret ?? SECRET, opts.host ?? HOST, opts.network ?? IP, opts.expires ?? now + 600);
  const good = await sign();
  const cases = {
    expired: await sign({ expires: now - 1 }),
    "from too far in the future": await sign({ expires: now + 7200 }),
    "signed for another site": await sign({ host: "evil.example" }),
    "signed for another network": await sign({ network: "198.51.100.1" }),
    "signed with another secret": await sign({ secret: "0x4AAAAAAAsome-other-secret" }),
    "with a changed expiry": `${now + 900}.${good.split(".")[1]}`,
    "with a changed signature": `${good.slice(0, -2)}${good.endsWith("AA") ? "BB" : "AA"}`,
    garbage: "hello",
  };
  for (const [name, value] of Object.entries(cases)) {
    const res = await api.handleRequest(req("/api/ai/assist", { body: ASSIST, cookie: `__Host-englishy-ai=${value}` }), env, makeFetch());
    assert.equal(res.status, 403, name);
    assert.equal(await errorCode(res), "verification_required", name);
  }
  assert.deepEqual(env.AI_RATE_LIMITER.keys, []);
  const ok = await api.handleRequest(req("/api/ai/assist", { body: ASSIST, cookie: `other=1; __Host-englishy-ai=${good}` }), env, makeFetch());
  assert.equal(ok.status, 200, "a valid cookie among others is accepted");
});

test("a session follows the visitor's network: one IPv4 address, or one IPv6 /64", async () => {
  const env = makeEnv();
  const v6 = "2001:db8:abcd:12::1";
  const cookie = await startSession(env, makeFetch(), { ip: v6 });
  const sameNet = await api.handleRequest(req("/api/ai/assist", { body: ASSIST, cookie, ip: "2001:0db8:abcd:0012:ffff:1:2:3" }), env, makeFetch());
  assert.equal(sameNet.status, 200, "another address in the same /64");
  const otherNet = await api.handleRequest(req("/api/ai/assist", { body: ASSIST, cookie, ip: "2001:db8:abcd:13::1" }), env, makeFetch());
  assert.equal(otherNet.status, 403);
  assert.equal(turnstile.networkOf(req("/", { ip: "::1" })), "0:0:0:0::/64");
  assert.equal(turnstile.networkOf(req("/", { ip: "2001:db8::" })), "2001:db8:0:0::/64");
});

test("Cloudflare's test keys need no special case: their result names example.com, which only local runs allow", async () => {
  const local = makeEnv({ TURNSTILE_SECRET_KEY: "1x0000000000000000000000000000000AA", TURNSTILE_HOSTNAMES: "example.com" });
  await startSession(local, makeFetch({ success: true, hostname: "example.com" }));
  const live = makeEnv({ TURNSTILE_SECRET_KEY: "1x0000000000000000000000000000000AA" });
  const res = await api.handleRequest(req("/api/ai/session", { body: { token: "XXXX.DUMMY.TOKEN.XXXX" } }), live, makeFetch({ success: true, hostname: "example.com" }));
  assert.equal(res.status, 403, "with the live hostname, a test key can't start a session");
});

test("the session endpoint keeps the origin check; other methods on it need a session like any route", async () => {
  const env = makeEnv();
  const foreign = await api.handleRequest(req("/api/ai/session", { body: { token: "t" }, origin: "https://evil.example" }), env, makeFetch());
  assert.equal(foreign.status, 403);
  assert.equal(await errorCode(foreign), "forbidden_origin");
  const put = await api.handleRequest(req("/api/ai/session", { method: "PUT", body: {} }), env, makeFetch());
  assert.equal(put.status, 403);
  assert.equal(await errorCode(put), "verification_required");
});

test("logs never contain the token, the secret or the visitor's IP address", async () => {
  const env = makeEnv();
  await api.handleRequest(req("/api/ai/session", { body: { token: "secret-token-value" } }), env, makeFetch({ success: false, "error-codes": ["invalid-input-response"] }));
  await api.handleRequest(req("/api/ai/session", { body: { token: "secret-token-value" } }), env, makeFetch(() => { throw new Error("down"); }));
  await api.handleRequest(req("/api/ai/assist", { body: ASSIST }), makeEnv({ TURNSTILE_SECRET_KEY: undefined }), makeFetch());
  assert.ok(logs.length >= 3, "the failures were logged");
  for (const line of logs) {
    for (const value of ["secret-token-value", SECRET, IP]) assert.ok(!line.includes(value), `log line leaks ${value}: ${line}`);
  }
});

// ---- routes the bot check must leave alone ------------------------------------------------------------------------

test("/api/health and /api/ai/status are unchanged and need no session", async () => {
  const env = makeEnv();
  const health = await api.handleRequest(req("/api/health", { method: "GET", origin: null }), env, makeFetch());
  assert.equal(health.status, 200);
  assert.deepEqual(await health.json(), { ok: true, service: "englishy" });
  const status = await api.handleRequest(req("/api/ai/status", { method: "GET", origin: null }), env, makeFetch());
  assert.equal(status.status, 200);
  assert.deepEqual(await status.json(), { enabled: true, configured: true, available: true }, "only what the page reads");
});

test("AI switched off or without its key: /api/ai/status says so openly, and the AI routes too once checked", async () => {
  for (const [extra, code, available] of [[{ AI_ENABLED: "false" }, "ai_disabled", false], [{ NVIDIA_API_KEY: undefined }, "ai_not_configured", false]]) {
    const env = makeEnv(extra);
    const status = await (await api.handleRequest(req("/api/ai/status", { method: "GET", origin: null }), env, makeFetch())).json();
    assert.equal(status.available, available);
    const cookie = await startSession(env);
    const res = await api.handleRequest(req("/api/ai/assist", { body: ASSIST, cookie }), env, makeFetch());
    assert.equal(await errorCode(res), code);
  }
});

// ---- the daily caps (UsageCap) ------------------------------------------------------------------------------

const secondsToUtcMidnight = () => {
  const n = new Date();
  return Math.ceil((Date.UTC(n.getUTCFullYear(), n.getUTCMonth(), n.getUTCDate() + 1) - n.getTime()) / 1000);
};
const assist = (env, { cookie, ip }, fetchImpl = makeFetch()) => api.handleRequest(req("/api/ai/assist", { body: ASSIST, cookie, ip }), env, fetchImpl);

test("the per-client cap answers 429 until UTC midnight, and requests over it aren't counted", async () => {
  const env = makeEnv({ AI_DAILY_LIMIT_PER_CLIENT: "2", AI_RATE_LIMITER: undefined });
  const ip = "198.51.100.31";
  const cookie = await startSession(env, makeFetch(), { ip });
  for (let i = 0; i < 2; i++) assert.equal((await assist(env, { cookie, ip })).status, 200, `request ${i + 1}`);
  for (let i = 0; i < 3; i++) {
    const fetchImpl = makeFetch();
    const res = await assist(env, { cookie, ip }, fetchImpl);
    assert.equal(res.status, 429);
    assert.equal(await errorCode(res), "daily_limit");
    const retry = Number(res.headers.get("retry-after"));
    assert.ok(Math.abs(retry - secondsToUtcMidnight()) <= 5, `Retry-After ${retry} points to midnight UTC`);
    assert.equal(fetchImpl.nvidiaCalls().length, 0, "no NVIDIA call");
  }
  assert.deepEqual([...env.USAGE.storage().values()], [2, 2], "two requests counted (this client, everyone); the refused ones not");
  const other = "198.51.100.32";
  assert.equal((await assist(env, { cookie: await startSession(env, makeFetch(), { ip: other }), ip: other })).status, 200, "another visitor still gets through");
});

test("the global cap holds across visitors, refusals aren't counted, and the isolate then stops asking", async () => {
  const env = makeEnv({ AI_DAILY_GLOBAL_LIMIT: "3", AI_RATE_LIMITER: undefined });
  const visitors = ["198.51.100.41", "198.51.100.42", "198.51.100.43", "198.51.100.44"];
  const cookies = [];
  for (const ip of visitors) cookies.push(await startSession(env, makeFetch(), { ip }));
  for (let i = 0; i < 3; i++) assert.equal((await assist(env, { cookie: cookies[i], ip: visitors[i] })).status, 200, visitors[i]);
  const res = await assist(env, { cookie: cookies[3], ip: visitors[3] });
  assert.equal(res.status, 429, "a fourth visitor finds everyone's cap reached");
  assert.equal(await errorCode(res), "daily_limit");
  assert.ok(Math.abs(Number(res.headers.get("retry-after")) - secondsToUtcMidnight()) <= 5, "Retry-After points to midnight UTC");
  const stored = env.USAGE.storage();
  assert.equal([...stored].find(([k]) => k.endsWith("|global"))[1], 3, "everyone's count stays at the cap");
  assert.equal(stored.size, 4, "everyone plus the three visitors who got through; the refused one isn't stored");
  const asked = env.USAGE.names.length;
  assert.equal((await assist(env, { cookie: cookies[0], ip: visitors[0] })).status, 429);
  assert.equal(env.USAGE.names.length, asked, "once everyone's cap is reached, this isolate refuses without asking the counter");
});

test("requests refused by the Turnstile check or the burst limit aren't counted", async () => {
  // The burst limit refuses AI requests but lets the session start (its own "session:" bucket).
  const env = makeEnv({ AI_RATE_LIMITER: { async limit({ key }) { return { success: key.startsWith("session:") }; } } });
  const ip = "198.51.100.51";
  assert.equal((await assist(env, { ip })).status, 403, "no session");
  const cookie = await startSession(env, makeFetch(), { ip });
  const limited = await assist(env, { cookie, ip });
  assert.equal(limited.status, 429);
  assert.equal(await errorCode(limited), "rate_limited");
  assert.equal(env.USAGE.storage(), undefined, "the counter was never asked");
});

test("visitors are counted by network: addresses in one IPv6 /64 share the per-client cap", async () => {
  const env = makeEnv({ AI_DAILY_LIMIT_PER_CLIENT: "2", AI_RATE_LIMITER: undefined });
  const a = "2001:db8:1:2::1", b = "2001:db8:1:2:ffff::9", other = "2001:db8:1:3::1";
  const cookie = await startSession(env, makeFetch(), { ip: a });
  assert.equal((await assist(env, { cookie, ip: a })).status, 200);
  assert.equal((await assist(env, { cookie, ip: b })).status, 200, "same /64, same session");
  assert.equal((await assist(env, { cookie, ip: b })).status, 429, "a new address in the same /64 doesn't get a new quota");
  assert.equal((await assist(env, { cookie: await startSession(env, makeFetch(), { ip: other }), ip: other })).status, 200, "another /64 has its own");
});

test("if the counter can't be reached, AI requests are refused (503) before NVIDIA, and the error is logged", async () => {
  const throwing = { idFromName: (n) => n, get: () => ({ fetch: async () => { throw new Error("Durable Object reset"); } }) };
  const failing = { idFromName: (n) => n, get: () => ({ fetch: async () => new Response("error", { status: 500 }) }) };
  for (const [what, USAGE] of [["not bound", undefined], ["throws", throwing], ["answers 500", failing]]) {
    const env = makeEnv({ USAGE });
    const ip = "198.51.100.61";
    const cookie = await startSession(env, makeFetch(), { ip });
    const fetchImpl = makeFetch();
    logs = [];
    const res = await assist(env, { cookie, ip }, fetchImpl);
    assert.equal(res.status, 503, what);
    assert.equal(await errorCode(res), "usage_unavailable", what);
    assert.equal(fetchImpl.nvidiaCalls().length, 0, `${what}: no NVIDIA call`);
    assert.ok(logs.some((l) => l.includes('"event":"usage_cap_unavailable"')), `${what}: logged as usage_cap_unavailable`);
  }
});

test("UsageCap keeps only today's counts and refuses malformed requests", async () => {
  const storage = memoryStorage();
  const cap = new api.UsageCap({ storage });
  const ask = (body) => cap.fetch(new Request("https://usage-cap/count", { method: "POST", body: JSON.stringify(body) }));
  const a = "a".repeat(24), b = "b".repeat(24);
  await ask({ day: "2026-11-28", client: a, perClient: 5, global: 5 });
  await ask({ day: "2026-11-28", client: b, perClient: 5, global: 5 });
  assert.equal(storage.data.size, 3);
  assert.deepEqual(await (await ask({ day: "2026-11-29", client: a, perClient: 5, global: 5 })).json(), { ok: true, global: 1, client: 1 });
  assert.deepEqual([...storage.data.keys()].sort(), [`2026-11-29|${a}`, "2026-11-29|global"], "the first count of a day deletes the days before");
  for (const bad of [{}, { day: "today", client: a, perClient: 1, global: 1 }, { day: "2026-11-29", client: "not-hex", perClient: 1, global: 1 }, { day: "2026-11-29", client: a, perClient: 0, global: 1 }]) {
    assert.equal((await ask(bad)).status, 400, JSON.stringify(bad));
  }
});
