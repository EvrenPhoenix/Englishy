// Records what the course says (course.mjs) in British and American English, into static/audio/gb and static/audio/us.
// Usage: KOKORO=<folder with the speech model> PYTHON=<python with requirements.txt> node scripts/audio/record.mjs
//   (no option)      records only what is missing, so after changing a sentence just run it again
//   --match <regex>  records these texts again, for example after correcting a pronunciation in spoken.mjs
//   --prune          deletes recordings of texts the course no longer has
//   --workers <n>    how many recordings to make at the same time (default: 2)
// See README.md in this folder for the one-time set-up.
import { spawn } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { courseTexts } from "./course.mjs";
import { spoken } from "./spoken.mjs";

const option = (name) => (process.argv.includes(name) ? process.argv[process.argv.indexOf(name) + 1] : undefined);
const match = option("--match") && new RegExp(option("--match"), "u");
const workers = Number(option("--workers") ?? 2);
const audio = fileURLToPath(new URL("../../static/audio/", import.meta.url));

const texts = await courseTexts();
const jobs = [];
for (const accent of ["gb", "us"]) {
  const folder = join(audio, accent);
  mkdirSync(folder, { recursive: true });
  if (process.argv.includes("--prune")) {
    const wanted = new Set(texts.map((text) => `${text.name}.mp3`));
    for (const file of readdirSync(folder)) if (!wanted.has(file)) rmSync(join(folder, file));
  }
  for (const text of texts) {
    const file = join(folder, `${text.name}.mp3`);
    if (match ? !match.test(text.text) : existsSync(file)) continue;
    jobs.push({ file, accent, kind: text.kind, level: text.level, parts: spoken(text, accent) });
  }
}
console.log(`${texts.length} texts, ${jobs.length} recordings to make`);
if (jobs.length) {
  const work = mkdtempSync(join(tmpdir(), "englishy-audio-"));
  // Neighbouring jobs go to different workers, so that all of them finish at about the same time.
  const runs = Array.from({ length: Math.min(workers, jobs.length) }, (_, n) => {
    const list = join(work, `jobs-${n}.json`);
    writeFileSync(list, JSON.stringify(jobs.filter((_, i) => i % workers === n)));
    const script = fileURLToPath(new URL("record.py", import.meta.url));
    const child = spawn(process.env.PYTHON ?? "python3", [script, process.env.KOKORO ?? "kokoro", list], {
      stdio: "inherit",
    });
    return new Promise((done) => child.on("close", done));
  });
  const codes = await Promise.all(runs);
  rmSync(work, { recursive: true });
  if (codes.some(Boolean)) process.exit(1);
}
