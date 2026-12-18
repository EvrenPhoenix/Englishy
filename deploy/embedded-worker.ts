/**
 * The Worker's entry point ("main" in wrangler.jsonc), and its only one. It serves the built site from an embedded
 * module (dist/embedded/assets.js; the Worker uses no Workers Static Assets) and hands every /api/ request to
 * handleRequest in worker/index.ts. Wrangler runs `npm run build` (the frontend, then scripts/build-embedded.mjs)
 * before `wrangler dev` and `wrangler deploy`.
 */
// @ts-expect-error generated at build time
import { FILES, HEADER_RULES } from "../dist/embedded/assets.js";
import { BRAND } from "../shared/brand";
import { canonicalPath } from "../shared/canonical";
import { pageMeta, type PageMeta } from "../frontend/src/data/page-meta";
import { handleRequest } from "../worker/index";
import type { AppEnv } from "../worker/env";

// The Durable Object class that counts the daily AI caps (binding USAGE); Cloudflare finds it among the entry's exports.
export { UsageCap } from "../worker/services/usage-cap";

type Entry = { t: string; e: string; s?: string; b?: string };
const files = FILES as Record<string, Entry>;
const rules = HEADER_RULES as { pattern: string; headers: Record<string, string> }[];
const binary = new Map<string, Uint8Array>();

function body(path: string, f: Entry): BodyInit {
  if (f.s !== undefined) return f.s;
  let b = binary.get(path);
  if (!b) {
    b = Uint8Array.from(atob(f.b ?? ""), (c) => c.charCodeAt(0));
    binary.set(path, b);
  }
  return b;
}

// The app shell (index.html) names its own address in the canonical link and og:url. Every page is served the same
// shell, so the Worker writes each page's own address there (crawlers and link previews don't run the app's JavaScript),
// and, for a page with its own title and description (frontend/src/data/page-meta.ts), those too.
const SHELL = "/index.html";
const HOME = BRAND.defaultSiteUrl + "/";
const shells = new Map<string, { html: string; etag: string }>();

function shellFor(pathname: string, f: Entry): { html: string; etag: string } {
  const path = canonicalPath(pathname);
  let hit = shells.get(path);
  if (!hit) {
    const url = BRAND.defaultSiteUrl + path;
    const meta = pageMeta(path);
    let html = (f.s ?? "")
      .replace(`<link rel="canonical" href="${HOME}"`, `<link rel="canonical" href="${url}"`)
      .replace(`<meta property="og:url" content="${HOME}"`, `<meta property="og:url" content="${url}"`);
    if (meta) html = withMeta(html, meta);
    // Same file, other bytes: the ETag names the path too.
    hit = { html, etag: path === "/" ? f.e : f.e.slice(0, -1) + "-" + fnv(path) + '"' };
    if (shells.size < 500) shells.set(path, hit);
  }
  return hit;
}

// The same title and description the page sets for itself (usePageMeta), escaped for an attribute or text.
function withMeta(html: string, { title, description }: PageMeta): string {
  const escape = (text: string) =>
    text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  const set = (pattern: RegExp, value: string) => (page: string) =>
    page.replace(pattern, (_, open: string, close: string) => open + escape(value) + close);
  return [
    set(/(<title>)[^<]*(<\/title>)/, `${title} · ${BRAND.name}`),
    set(/(<meta name="description" content=")[^"]*(")/, description),
    set(/(<meta property="og:title" content=")[^"]*(")/, title),
    set(/(<meta property="og:description" content=")[^"]*(")/, description),
    set(/(<meta name="twitter:title" content=")[^"]*(")/, title),
    set(/(<meta name="twitter:description" content=")[^"]*(")/, description),
  ].reduce((page, apply) => apply(page), html);
}

function fnv(s: string): string {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return (h >>> 0).toString(36);
}

// If-None-Match uses the weak comparison (RFC 9110): W/"x" matches "x". Cloudflare turns the ETag into a weak one
// when it compresses a response, so browsers send W/"..." back; a list of tags and "*" are allowed too.
function notModified(request: Request, etag: string): boolean {
  const header = request.headers.get("If-None-Match");
  if (!header) return false;
  if (header.trim() === "*") return true;
  const opaque = (tag: string) => tag.trim().replace(/^W\//, "");
  return header.split(",").some((tag) => opaque(tag) === opaque(etag));
}

function matches(pattern: string, path: string): boolean {
  if (pattern.endsWith("/*")) return path.startsWith(pattern.slice(0, -1));
  return pattern === path;
}

function resolve(pathname: string): { path: string; spa: boolean } | null {
  const candidates = [pathname, `${pathname}.html`, `${pathname.replace(/\/$/, "")}/index.html`];
  for (const c of candidates) if (files[c]) return { path: c, spa: false };
  return null;
}

// Error answers get the security headers every file has (the "/*" rule: CSP, HSTS, nosniff and so on), and nothing
// from the other rules, such as the year-long caching of /assets/*.
function errorResponse(status: 404 | 405, text: string, extra: Record<string, string> = {}): Response {
  const headers = new Headers({ "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-cache", ...extra });
  for (const r of rules) if (r.pattern === "/*") for (const [k, v] of Object.entries(r.headers)) headers.set(k, v);
  return new Response(text, { status, headers });
}

function serve(request: Request): Response {
  const url = new URL(request.url);
  if (request.method !== "GET" && request.method !== "HEAD")
    return errorResponse(405, "Method not allowed", { Allow: "GET, HEAD" });
  let hit = resolve(url.pathname);
  // Single-page application fallback: unknown paths without a file extension get the app shell.
  if (!hit && !/\.[a-z0-9]+$/i.test(url.pathname)) hit = { path: "/index.html", spa: true };
  if (!hit) return errorResponse(404, "Not found");
  const f = files[hit.path];
  const shell = hit.path === SHELL ? shellFor(url.pathname, f) : undefined;
  const etag = shell ? shell.etag : f.e;
  const headers = new Headers({
    "Content-Type": f.t,
    ETag: etag,
    "Cache-Control": "public, max-age=0, must-revalidate",
  });
  for (const r of rules)
    if (matches(r.pattern, url.pathname)) for (const [k, v] of Object.entries(r.headers)) headers.set(k, v);
  if (notModified(request, etag)) return new Response(null, { status: 304, headers });
  return new Response(request.method === "HEAD" ? null : shell ? shell.html : body(hit.path, f), {
    status: 200,
    headers,
  });
}

// workers.dev has no "Always Use HTTPS" setting and answers plain http:// too, so the Worker sends those requests to
// the same URL on https:// first of all (HSTS then keeps the browser on https). `wrangler dev` serves plain http on
// this computer, so localhost and loopback addresses are left alone.
const LOCAL = new Set(["localhost", "127.0.0.1", "[::1]"]);

function httpsRedirect(url: URL): Response | undefined {
  if (url.protocol !== "http:" || LOCAL.has(url.hostname)) return undefined;
  const to = new URL(url);
  to.protocol = "https:";
  return new Response(null, { status: 301, headers: { Location: to.href, "Cache-Control": "no-cache" } });
}

export default {
  fetch(request: Request, env: AppEnv) {
    const url = new URL(request.url);
    const redirect = httpsRedirect(url);
    if (redirect) return redirect;
    if (url.pathname.startsWith("/api/")) return handleRequest(request, env);
    return serve(request);
  },
};
