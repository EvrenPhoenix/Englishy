import { createHash } from "node:crypto";
import { mkdir, readdir, readFile, writeFile } from "node:fs/promises";
import { extname, join } from "node:path";
import { fileURLToPath } from "node:url";

// The built frontend (frontend/dist, produced by `npm run build`). Set FRONTEND_DIR to
// embed another build, e.g. FRONTEND_DIR=frontend-compiled for the recovered release.
const frontend = fileURLToPath(new URL(`../${process.env.FRONTEND_DIR ?? "frontend/dist"}/`, import.meta.url));
const output = new URL("../dist/embedded/", import.meta.url);
const types = new Map([
  [".css", "text/css; charset=utf-8"],
  [".html", "text/html; charset=utf-8"],
  [".js", "text/javascript; charset=utf-8"],
  [".png", "image/png"],
  [".svg", "image/svg+xml"],
  [".txt", "text/plain; charset=utf-8"],
  [".webmanifest", "application/manifest+json"],
  [".woff2", "font/woff2"],
  [".xml", "application/xml; charset=utf-8"],
]);
const files = Object.create(null);

async function collect(relativeDirectory = "") {
  const entries = await readdir(join(frontend, relativeDirectory), { withFileTypes: true });
  entries.sort((a, b) => a.name.localeCompare(b.name, "en"));
  for (const entry of entries) {
    if (entry.name.startsWith(".") || entry.name.endsWith(".map")) continue;
    const relativePath = relativeDirectory ? relativeDirectory + "/" + entry.name : entry.name;
    if (entry.isDirectory()) {
      await collect(relativePath);
      continue;
    }
    const type = types.get(extname(entry.name));
    if (!entry.isFile() || !type) throw new Error("Unsupported frontend entry: " + relativePath);
    const bytes = await readFile(join(frontend, relativePath));
    const etag = '"' + createHash("sha256").update(bytes).digest("hex").slice(0, 20) + '"';
    const body =
      type === "image/png" || type === "font/woff2" ? { b: bytes.toString("base64") } : { s: bytes.toString("utf8") };
    files["/" + relativePath] = { t: type, e: etag, ...body };
  }
}

await collect();

// /favicon.ico: browsers, feed readers and crawlers ask for it without reading the page. It is the 192 px app icon
// in an ICO file (one PNG image, which every current browser reads), so there is a single icon source.
{
  const png = await readFile(join(frontend, "icons/icon-192.png"));
  if (png.readUInt32BE(16) !== 192 || png.readUInt32BE(20) !== 192)
    throw new Error("icons/icon-192.png is not 192 x 192");
  const head = Buffer.alloc(22);
  head.writeUInt16LE(1, 2); // type: icon
  head.writeUInt16LE(1, 4); // one image
  head.writeUInt8(192, 6); // width
  head.writeUInt8(192, 7); // height
  head.writeUInt16LE(1, 10); // colour planes
  head.writeUInt16LE(32, 12); // bits per pixel
  head.writeUInt32LE(png.length, 14);
  head.writeUInt32LE(head.length, 18); // the PNG starts right after this header
  const ico = Buffer.concat([head, png]);
  files["/favicon.ico"] = {
    t: "image/x-icon",
    e: '"' + createHash("sha256").update(ico).digest("hex").slice(0, 20) + '"',
    b: ico.toString("base64"),
  };
}

const index = files["/index.html"]?.s;
const entry = index?.match(/<script\b[^>]*\btype="module"[^>]*\bsrc="(\/assets\/[^"]+)"/)?.[1];
if (!entry || !files[entry]) throw new Error("Missing frontend entry referenced by index.html");
if (!files["/sw.js"] || !files["/offline.html"] || !files["/theme-init.js"])
  throw new Error("Missing offline frontend files");
const assetRoot = "/assets/";
const releaseRoot = entry.slice(0, entry.lastIndexOf("/") + 1);
const aliases = [];
if (releaseRoot !== assetRoot) {
  for (const asset of Object.keys(files)) {
    if (!asset.startsWith(assetRoot)) continue;
    const name = asset.slice(assetRoot.length);
    if (name.includes("/")) continue;
    const alias = releaseRoot + name;
    if (!files[alias]) aliases.push([alias, asset]);
  }
}

// Turnstile (the bot check in front of the AI features) loads its script and its challenge frame from
// https://challenges.cloudflare.com. A learner who adds their own OpenRouter key (frontend/src/lib/own-key.ts) has the
// AI features sent from the browser to OpenRouter with it first. Nothing else is allowed from outside, and there is no
// 'unsafe-inline' script.
const TURNSTILE = "https://challenges.cloudflare.com";
const OPENROUTER = "https://openrouter.ai";
const headers = [
  {
    pattern: "/*",
    headers: {
      "Content-Security-Policy": [
        "default-src 'self'",
        `script-src 'self' ${TURNSTILE}`,
        "style-src 'self' 'unsafe-inline'",
        "img-src 'self' data: blob:",
        "font-src 'self'",
        `connect-src 'self' ${OPENROUTER}`,
        "media-src 'self' blob:",
        "worker-src 'self'",
        "manifest-src 'self'",
        `frame-src ${TURNSTILE}`,
        "object-src 'none'",
        "base-uri 'self'",
        "form-action 'self'",
        "frame-ancestors 'none'",
      ].join("; "),
      "X-Content-Type-Options": "nosniff",
      "Referrer-Policy": "strict-origin-when-cross-origin",
      "Permissions-Policy": "microphone=(), camera=(), geolocation=(), payment=(), usb=()",
      "Cross-Origin-Opener-Policy": "same-origin",
      "Strict-Transport-Security": "max-age=31536000; includeSubDomains",
    },
  },
  { pattern: "/assets/*", headers: { "Cache-Control": "public, max-age=31536000, immutable" } },
  { pattern: "/sw.js", headers: { "Cache-Control": "no-cache" } },
];

await mkdir(output, { recursive: true });
await writeFile(
  new URL("assets.js", output),
  [
    "// Generated by scripts/build-embedded.mjs.",
    "export const FILES = " + JSON.stringify(files) + ";",
    "for (const [alias, asset] of " + JSON.stringify(aliases) + ") FILES[alias] = FILES[asset];",
    "export const HEADER_RULES = " + JSON.stringify(headers) + ";",
    "",
  ].join("\n"),
);
console.log("Embedded " + Object.keys(files).length + " frontend files and " + aliases.length + " asset aliases.");
