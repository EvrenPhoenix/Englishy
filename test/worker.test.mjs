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
      contents: 'export * from "./worker/index.ts"; export * as turnstile from "./worker/services/turnstile.ts";',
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
  logs = [];
  console.warn = (...a) => logs.push(a.join(" "));
  console.error = (...a) => logs.push(a.join(" "));
});
after(() => Object.assign(console, realConsole));

function limiter() {
  const keys = [];
  return { keys, async limit({ key }) { keys.push(key); return { success: true }; } };
}

function makeEnv(extra = {}) {
  return {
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
  for (const route of ["tutor", "conversation", "assist", "report", "writing", "explain", "exercises"]) {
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
