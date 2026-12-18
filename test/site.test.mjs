// Site tests: the Worker entry (deploy/embedded-worker.ts) serving the embedded files. The built frontend
// (dist/embedded/assets.js) is replaced by a small fixture whose app shell is frontend/index.html itself, so these
// tests need no frontend build.
//   npm run test:worker

import test, { after, before } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { build } from "esbuild";

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const SITE = "https://englishy.assistant-service.workers.dev";
const SHELL_ETAG = '"0123456789abcdef0123"';

const FILES = {
  "/index.html": {
    t: "text/html; charset=utf-8",
    e: SHELL_ETAG,
    s: fs.readFileSync(path.join(ROOT, "frontend/index.html"), "utf8"),
  },
  "/offline.html": { t: "text/html; charset=utf-8", e: '"offline-etag"', s: "<!doctype html><title>Offline</title>" },
  "/assets/app.js": { t: "text/javascript; charset=utf-8", e: '"app-etag"', s: "console.log(1)" },
  "/icons/favicon.svg": { t: "image/svg+xml", e: '"svg-etag"', s: "<svg></svg>" },
};
const HEADER_RULES = [
  {
    pattern: "/*",
    headers: {
      "X-Content-Type-Options": "nosniff",
      "Strict-Transport-Security": "max-age=31536000; includeSubDomains",
    },
  },
  { pattern: "/assets/*", headers: { "Cache-Control": "public, max-age=31536000, immutable" } },
];

let dir, worker;
before(async () => {
  dir = fs.mkdtempSync(path.join(os.tmpdir(), "englishy-site-test-"));
  const outfile = path.join(dir, "site.mjs");
  await build({
    entryPoints: [path.join(ROOT, "deploy/embedded-worker.ts")],
    bundle: true,
    format: "esm",
    platform: "node",
    target: "es2022",
    outfile,
    logLevel: "error",
    plugins: [
      {
        name: "fixture-assets",
        setup(b) {
          b.onResolve({ filter: /dist\/embedded\/assets\.js$/ }, () => ({ path: "assets", namespace: "fixture" }));
          b.onLoad({ filter: /.*/, namespace: "fixture" }, () => ({
            contents: `export const FILES = ${JSON.stringify(FILES)}; export const HEADER_RULES = ${JSON.stringify(HEADER_RULES)};`,
            loader: "js",
          }));
        },
      },
    ],
  });
  worker = (await import(pathToFileURL(outfile).href)).default;
});
after(() => fs.rmSync(dir, { recursive: true, force: true }));

const get = (p, headers = {}) => worker.fetch(new Request(SITE + p, { headers }), {});
const tag = (html, re) => (html.match(re) || [])[1];
const canonical = (html) => tag(html, /<link rel="canonical" href="([^"]*)"/);
const ogUrl = (html) => tag(html, /<meta property="og:url" content="([^"]*)"/);

test("the app shell has complete social preview tags", async () => {
  const html = await (await get("/")).text();
  for (const name of [
    "og:title",
    "og:description",
    "og:url",
    "og:image",
    "og:image:width",
    "og:image:height",
    "og:image:alt",
  ]) {
    assert.match(html, new RegExp(`<meta property="${name}" content="[^"]+"`), name);
  }
  assert.equal(
    tag(html, /<meta property="og:image" content="([^"]*)"/),
    `${SITE}/og/og-image.png`,
    "og:image is an absolute URL",
  );
  assert.equal(tag(html, /<meta property="og:image:width" content="([^"]*)"/), "1200");
  assert.equal(tag(html, /<meta property="og:image:height" content="([^"]*)"/), "630");
  assert.equal(tag(html, /<meta name="twitter:card" content="([^"]*)"/), "summary_large_image");
});

test("every page names its own address in the canonical link and og:url", async () => {
  const home = await get("/");
  const homeHtml = await home.text();
  assert.equal(canonical(homeHtml), `${SITE}/`);
  assert.equal(ogUrl(homeHtml), `${SITE}/`);

  for (const [p, want] of [
    ["/grammar/nouns", "/grammar/nouns"],
    ["/learn/", "/learn"],
    ["/conversation/hotel?x=1", "/conversation/hotel"],
  ]) {
    const r = await get(p);
    assert.equal(r.status, 200);
    const html = await r.text();
    assert.equal(canonical(html), SITE + want, `canonical of ${p}`);
    assert.equal(ogUrl(html), SITE + want, `og:url of ${p}`);
    assert.notEqual(r.headers.get("etag"), home.headers.get("etag"), "another page's shell has its own ETag");
  }

  // A path the app never uses gets the home page's address: nothing from the URL is written into the page.
  const odd = await (await get("/Lessons/%22%3E%3Cscript%3E")).text();
  assert.equal(canonical(odd), `${SITE}/`);
  assert.ok(!odd.includes("<script>alert") && !odd.includes("%22%3E"), "the odd path is not in the page");
});

test("a page with its own title and description has them in the HTML, escaped", async () => {
  const title = (html) => tag(html, /<title>([^<]*)<\/title>/);
  const meta = (html, attr, name) => tag(html, new RegExp(`<meta ${attr}="${name}" content="([^"]*)"`));
  const home = await (await get("/")).text();
  assert.match(title(home), /^Englishy · /, "the home page keeps the shell's title");

  const guide = await (await get("/guides/common-english-mistakes")).text();
  assert.equal(title(guide), "Common English mistakes and how to fix them · Englishy");
  assert.equal(meta(guide, "property", "og:title"), "Common English mistakes and how to fix them");
  assert.equal(meta(guide, "name", "twitter:title"), "Common English mistakes and how to fix them");
  const description = meta(guide, "name", "description");
  assert.match(
    description,
    /^Ten common English mistakes beginners make — like &quot;I have 20 years&quot;/,
    "quotes are escaped",
  );
  assert.equal(meta(guide, "property", "og:description"), description);
  assert.equal(meta(guide, "name", "twitter:description"), description);

  assert.equal(
    title(await (await get("/grammar/nouns")).text()),
    "Nouns: singular, plural, countable and uncountable · English grammar · Englishy",
  );
  assert.equal(title(await (await get("/learn/")).text()), "Learn English step by step · Englishy");
  assert.match(title(await (await get("/conversation/ordering-food")).text()), / · Conversation practice · Englishy$/);
  // An address with no page of its own (or an unknown topic) keeps the shell's title and description.
  for (const p of ["/grammar/no-such-topic", "/settings", "/guides"]) {
    const html = await (await get(p)).text();
    assert.equal(title(html), title(home), p);
    assert.equal(meta(html, "name", "description"), meta(home, "name", "description"), p);
  }
});

test("a cached copy is confirmed with 304, also when the browser sends the ETag back weak", async () => {
  for (const p of ["/", "/grammar/nouns", "/assets/app.js"]) {
    const first = await get(p);
    const etag = first.headers.get("etag");
    assert.match(etag, /^"[^"]+"$/, `${p} has a strong ETag`);
    // Cloudflare weakens the ETag when it compresses a response, so browsers send W/"..." back.
    for (const inm of [etag, `W/${etag}`, `"something-else", W/${etag}`, "*"]) {
      const again = await get(p, { "If-None-Match": inm });
      assert.equal(again.status, 304, `${p} with If-None-Match: ${inm}`);
      assert.equal(again.headers.get("etag"), etag);
      assert.equal(await again.text(), "");
    }
    assert.equal((await get(p, { "If-None-Match": 'W/"stale"' })).status, 200, `${p} with an old ETag`);
  }
  const home = (await get("/")).headers.get("etag");
  assert.equal(
    (await get("/grammar/nouns", { "If-None-Match": home })).status,
    200,
    "one page's ETag doesn't confirm another page",
  );
});

test("404 and 405 answers carry the security headers too, without the asset caching", async () => {
  for (const [r, status] of [
    [await get("/nothing-here.png"), 404],
    [await get("/assets/missing.js"), 404],
    [await worker.fetch(new Request(SITE + "/", { method: "POST" }), {}), 405],
  ]) {
    assert.equal(r.status, status);
    assert.equal(r.headers.get("x-content-type-options"), "nosniff");
    assert.equal(r.headers.get("strict-transport-security"), "max-age=31536000; includeSubDomains");
    assert.equal(r.headers.get("cache-control"), "no-cache", "a missing asset is not cached for a year");
  }
});

test("plain http:// is sent to the same URL on https:// with 301, pages and API alike", async () => {
  for (const p of ["/", "/grammar/nouns?x=1", "/api/health", "/api/ai/tutor"]) {
    const method = p === "/api/ai/tutor" ? "POST" : "GET";
    const r = await worker.fetch(new Request("http://englishy.assistant-service.workers.dev" + p, { method }), {});
    assert.equal(r.status, 301, `${method} ${p}`);
    assert.equal(r.headers.get("location"), SITE + p);
  }
  // `wrangler dev` serves plain http on this computer: left alone.
  for (const host of ["localhost:8787", "127.0.0.1:8787", "[::1]:8787"]) {
    assert.equal((await worker.fetch(new Request(`http://${host}/`), {})).status, 200, host);
  }
  // https keeps its HSTS header.
  assert.equal((await get("/")).headers.get("strict-transport-security"), "max-age=31536000; includeSubDomains");
});
