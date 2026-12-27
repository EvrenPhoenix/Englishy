// Every word, example, story line and model answer of the course has a recording in British and in American English
// (static/audio/, made by scripts/audio). A recording is named after the text it says, so the app finds it from the text
// alone: there is no list of recordings to download.
import type { Variety } from "../../../shared/constants";

const folders: Record<Variety, string> = { british: "gb", american: "us" };

/** The name of the recording of a text: a 53-bit hash (cyrb53) of the text without its **bold** and *italic* marks. */
export function clipName(text: string): string {
  const plain = text.replaceAll("*", "").trim();
  let a = 0xdeadbeef;
  let b = 0x41c6ce57;
  for (let i = 0; i < plain.length; i++) {
    const code = plain.charCodeAt(i);
    a = Math.imul(a ^ code, 2654435761);
    b = Math.imul(b ^ code, 1597334677);
  }
  a = Math.imul(a ^ (a >>> 16), 2246822507) ^ Math.imul(b ^ (b >>> 13), 3266489909);
  b = Math.imul(b ^ (b >>> 16), 2246822507) ^ Math.imul(a ^ (a >>> 13), 3266489909);
  return (4294967296 * (2097151 & b) + (a >>> 0)).toString(36);
}

/** Where a text's recording is served. */
export const clipPath = (text: string, variety: Variety) => `/audio/${folders[variety]}/${clipName(text)}.mp3`;
