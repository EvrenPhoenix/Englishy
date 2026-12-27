// Writes the pictures the app shows (frontend/src/data/pictures.ts) to static/pictures, one small SVG each.
// Usage: npm pack @iconify-json/fluent-emoji-flat@1.2.6, unpack it, then
//   node scripts/pictures/build.mjs <the unpacked "package" folder>
// The files are in the repository, so this only needs running after adding or changing a picture.
import { mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { allPictures } from "../../frontend/src/data/pictures.ts";
import { drawings } from "./drawings.mjs";

const source = process.argv[2];
if (!source) throw new Error("Give the folder of the unpacked @iconify-json/fluent-emoji-flat package.");
const { icons } = JSON.parse(readFileSync(join(source, "icons.json"), "utf8"));
const folder = fileURLToPath(new URL("../../static/pictures/", import.meta.url));
mkdirSync(folder, { recursive: true });

let copies = 0;
/** An emoji to put inside a drawing. Its ids are renamed, so that two emoji in one drawing can't mix them up. */
function emoji(name, x, y, size, opacity = 1) {
  if (!icons[name]) throw new Error(`No Fluent Emoji called ${name}`);
  copies += 1;
  const body = icons[name].body
    .replace(/\bid="([^"]+)"/g, `id="$1-${copies}"`)
    .replace(/url\(#([^)]+)\)/g, `url(#$1-${copies})`);
  const faded = opacity < 1 ? ` opacity="${opacity}"` : "";
  return `<g transform="translate(${x} ${y}) scale(${+(size / 32).toFixed(3)})"${faded}>${body}</g>`;
}

const own = drawings(emoji);
const unused = Object.keys(own).filter((name) => !allPictures.includes(name));
if (unused.length) throw new Error(`Drawings that no word uses: ${unused.join(", ")}`);
const wanted = new Set();
for (const name of allPictures) {
  const inner = own[name] ?? icons[name]?.body;
  if (!inner) throw new Error(`No picture called ${name}`);
  const body = inner
    .replace(/(\.\d*?)0+(?=[^\d.])/g, "$1")
    .replace(/\.(?=[^\d])/g, "")
    .replace(/ +\/>/g, "/>");
  writeFileSync(
    join(folder, `${name}.svg`),
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32">${body}</svg>\n`,
  );
  wanted.add(`${name}.svg`);
}
for (const file of readdirSync(folder)) if (!wanted.has(file)) rmSync(join(folder, file));
console.log(`${wanted.size} pictures`);
