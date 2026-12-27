// Everything the course says aloud, taken from the course data itself, so a changed sentence is a new recording:
//   the letters and words, their examples, the lessons' and grammar topics' examples, the stories line by line,
//   the listening questions, and the model answer to every question.
// Used by record.mjs (makes what is missing) and check.mjs (nothing missing, nothing left over).
import { registerHooks } from "node:module";
import { existsSync } from "node:fs";

// The site's own modules import each other without file extensions, as Vite allows; Node needs them.
registerHooks({
  resolve(specifier, context, next) {
    if (specifier.startsWith(".") && context.parentURL && !/\.\w+$/.test(specifier)) {
      const url = new URL(`${specifier}.ts`, context.parentURL);
      if (existsSync(url)) return next(url.href, context);
    }
    return next(specifier, context);
  },
});

const site = new URL("../../frontend/src/", import.meta.url);
const load = (path) => import(new URL(path, site).href);

/** Every text to record, once each: `{ name, text, kind, level }`. */
export async function courseTexts() {
  const { clipName } = await load("lib/clip-name.ts");
  const { modelAnswer } = await load("lib/model-answer.ts");
  const { listening } = await load("data/listening.ts");
  const { units } = await load("data/units.ts");
  const { vocabulary } = await load("data/vocabulary.ts");
  const { grammar } = await load("data/grammar.ts");
  const texts = new Map();
  const add = (text, kind, level) => {
    if (!text?.trim()) return;
    const name = clipName(text);
    const known = texts.get(name);
    if (!known) texts.set(name, { name, text, kind, level });
    else if (known.text.replaceAll("*", "").trim() !== text.replaceAll("*", "").trim())
      throw new Error(`Two texts share the name ${name}: "${known.text}" and "${text}"`);
  };
  const addWords = (words) => {
    for (const word of words) {
      add(word.word, "word", word.level);
      for (const example of word.examples) add(example, "sentence", word.level);
    }
  };

  for (const letter of "ABCDEFGHIJKLMNOPQRSTUVWXYZ") add(letter, "letter", "pre-a1");
  addWords(vocabulary);
  for (const unit of units) {
    const own = new URL(`data/words/${unit.id}.ts`, site);
    if (existsSync(own)) addWords((await import(own.href)).words);
    const { lessons, story } = await load(`data/lessons/${unit.id}.ts`);
    for (const lesson of lessons) {
      for (const example of lesson.examples) add(example.en, "sentence", unit.level);
      for (const { exercise } of listening[lesson.id] ?? []) add(exercise.audio, "listening", unit.level);
      for (const exercise of lesson.exercises) add(modelAnswer(exercise), "answer", unit.level);
    }
    for (const line of story?.text ?? []) add(line, "story", unit.level);
    for (const exercise of story?.questions ?? []) add(modelAnswer(exercise), "answer", unit.level);
  }
  for (const topic of grammar) {
    for (const example of topic.examples) add(example, "sentence", "a1");
    for (const exercise of topic.exercises) add(modelAnswer(exercise), "answer", "a1");
  }
  return [...texts.values()];
}
