// The course's own rules, beyond matching the release (check-data.mjs runs this too):
// 13 units of 8 lessons; every lesson taught card by card, with every paragraph, example and question on exactly one
// card; a can-do line; word lists that resolve to the word bank; new words complete in all seven languages and taught
// once; a story for every unit; and questions that can be answered.
// Usage: node scripts/check-course.mjs [--draft]   (--draft reports a course still being written instead of failing)
// Requires Node 22.18+ for native TypeScript imports. This check only reads files.
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { pathToFileURL } from "node:url";
import { units } from "../src/data/units.ts";
import { vocabulary } from "../src/data/vocabulary.ts";
import { vocabularyTopics } from "../src/data/vocabulary-topics.ts";
import { scenarios } from "../src/data/scenarios.ts";
import { grammar } from "../src/data/grammar.ts";
import { courseMapSource } from "./course-map.mjs";

const languages = ["es", "fr", "pt", "hi", "bn", "ar", "zh"];
const LESSONS_PER_UNIT = 8;

/** Problems found; with `draft`, missing content is reported as to do rather than as a problem. */
export async function checkCourse({ draft = false } = {}) {
  const problems = [];
  const todo = [];
  const fail = (message) => problems.push(message);
  const missing = (message) => (draft ? todo : problems).push(message);

  const courseMap = readFileSync(new URL("../src/data/course-map.ts", import.meta.url), "utf8");
  if (courseMap !== (await courseMapSource()))
    fail("course-map.ts is out of date: run npm --prefix frontend run course-map");

  const topics = new Set(vocabularyTopics.map((topic) => topic.id));
  const bank = new Map(vocabulary.map((word) => [word.id, { word, unit: null }]));
  const wordFiles = new Set(
    readdirSync(new URL("../src/data/words/", import.meta.url)).filter((name) => name.endsWith(".ts")),
  );
  const unitIds = new Set(units.map((unit) => unit.id));
  for (const name of wordFiles)
    if (!unitIds.has(name.slice(0, -3)) && name !== "index.ts") fail(`words/${name} is not named after a unit`);

  const lessonIds = new Set();
  const taught = new Map(); // word id → lesson ids
  const counts = { lessons: 0, exercises: 0, newWords: 0, words: { "pre-a1": 0, a1: 0 } };
  const scenarioIds = new Set(scenarios.map((scenario) => scenario.id));
  const grammarIds = new Set(grammar.map((topic) => topic.id));

  for (const unit of units) {
    if (!scenarioIds.has(unit.scenario)) fail(`${unit.id}: unknown scenario ${unit.scenario}`);
    if (!unit.canDo?.trim()) fail(`${unit.id}: no can-do goal`);
    const file = await import(`../src/data/lessons/${unit.id}.ts`);
    const own = wordFiles.has(`${unit.id}.ts`) ? (await import(`../src/data/words/${unit.id}.ts`)).words : [];
    for (const word of own) {
      if (bank.has(word.id)) fail(`word ${word.id} is defined twice`);
      bank.set(word.id, { word, unit: unit.id });
      checkWord(word, unit, topics, fail);
      counts.newWords++;
    }
    if (file.lessons.length !== LESSONS_PER_UNIT)
      missing(`${unit.id}: ${file.lessons.length} of ${LESSONS_PER_UNIT} lessons`);
    for (const lesson of file.lessons) {
      counts.lessons++;
      const where = lesson.id;
      if (lessonIds.has(lesson.id)) fail(`${where}: duplicate lesson id`);
      lessonIds.add(lesson.id);
      if (lesson.unitId !== unit.id) fail(`${where}: unitId ${lesson.unitId} in ${unit.id}'s file`);
      if (lesson.level !== unit.level) fail(`${where}: level ${lesson.level} in a ${unit.level} unit`);
      if (lesson.grammarTopic && !grammarIds.has(lesson.grammarTopic)) fail(`${where}: unknown grammar topic`);
      if (!lesson.canDo) missing(`${where}: no can-do line`);
      else if (!/^[A-Z][^.]*[^.\s]$/.test(lesson.canDo))
        fail(`${where}: can-do should be a phrase like "Ask for the time": ${lesson.canDo}`);
      if (!lesson.cards) missing(`${where}: not split into cards`);
      else checkCards(lesson, fail);
      const exerciseIds = new Set();
      for (const exercise of lesson.exercises) {
        counts.exercises++;
        if (!exercise.id.startsWith(`${lesson.id}:`)) fail(`${exercise.id}: id should start with ${lesson.id}:`);
        if (exerciseIds.has(exercise.id)) fail(`${exercise.id}: duplicate id`);
        exerciseIds.add(exercise.id);
        checkExercise(exercise, fail);
      }
      if (!lesson.vocab?.length) missing(`${where}: no words`);
      for (const id of lesson.vocab ?? []) {
        const entry = bank.get(id);
        if (!entry) fail(`${where}: unknown word ${id}`);
        else if (entry.unit && entry.unit !== unit.id) fail(`${where}: word ${id} belongs to ${entry.unit}`);
        taught.set(id, [...(taught.get(id) ?? []), lesson.id]);
      }
    }
    if (!file.story) missing(`${unit.id}: no story`);
    else checkStory(file.story, unit, fail);
    counts.words[unit.level] = [...taught.keys()].length;
  }
  for (const [id, { unit }] of bank) {
    const lessons = taught.get(id) ?? [];
    if (unit && lessons.length !== 1) fail(`word ${id} should be taught by one lesson, not ${lessons.length}`);
    if (!unit && lessons.length === 0) missing(`word ${id} from the first release is not taught by any lesson`);
  }
  return { problems, todo, counts: { ...counts, words: taught.size } };
}

function checkWord(word, unit, topics, fail) {
  const where = `word ${word.id}`;
  if (!/^[a-z0-9-]+$/.test(word.id)) fail(`${where}: id should be lower case with hyphens`);
  if (word.level !== unit.level) fail(`${where}: level ${word.level} in a ${unit.level} unit`);
  if (!topics.has(word.topic)) fail(`${where}: unknown topic ${word.topic}`);
  if (!/^\/[^/]+\/$/.test(word.ipa)) fail(`${where}: IPA should look like /wɜːd/: ${word.ipa}`);
  for (const field of ["word", "pos", "definition"]) if (!word[field]) fail(`${where}: no ${field}`);
  if (word.examples.length !== 1 || !/[.?!]$/.test(word.examples[0])) fail(`${where}: one example sentence`);
  for (const code of languages) if (!word.translations[code]) fail(`${where}: no ${code} translation`);
}

function checkCards(lesson, fail) {
  const seen = { explain: [], examples: [], ask: [] };
  for (const card of lesson.cards) {
    if (!card.explain.length) fail(`${lesson.id}: a card with nothing to read`);
    for (const key of ["explain", "examples", "ask"]) seen[key].push(...(card[key] ?? []));
  }
  const all = (n) => Array.from({ length: n }, (_, i) => i).join();
  const sorted = (list) => [...list].sort((a, b) => a - b).join();
  if (sorted(seen.explain) !== all(lesson.explanation.length))
    fail(`${lesson.id}: cards must show every paragraph once`);
  if (sorted(seen.examples) !== all(lesson.examples.length)) fail(`${lesson.id}: cards must show every example once`);
  if (sorted(seen.ask) !== all(lesson.exercises.length)) fail(`${lesson.id}: cards must ask every question once`);
}

function checkExercise(exercise, fail) {
  const where = exercise.id;
  switch (exercise.type) {
    case "mc":
    case "reading":
      if (!(exercise.answer >= 0 && exercise.answer < exercise.options.length)) fail(`${where}: answer out of range`);
      if (new Set(exercise.options).size !== exercise.options.length) fail(`${where}: repeated option`);
      break;
    case "blank":
      if (!exercise.prompt.includes("___")) fail(`${where}: no gap (___) in the prompt`);
      if (!exercise.answers.length) fail(`${where}: no answers`);
      break;
    case "order":
      if (exercise.words.length < 2 || exercise.words.some((word) => !word)) fail(`${where}: words`);
      break;
    case "match":
      if (new Set(exercise.pairs.map((pair) => pair[0])).size !== exercise.pairs.length)
        fail(`${where}: repeated left item`);
      if (new Set(exercise.pairs.map((pair) => pair[1])).size !== exercise.pairs.length)
        fail(`${where}: repeated right item`);
      break;
    case "spot":
      if (!(exercise.wrongIndex >= 0 && exercise.wrongIndex < exercise.sentence.split(" ").length))
        fail(`${where}: wrongIndex`);
      break;
    case "translate":
      if (!exercise.fallback || !exercise.answers.length) fail(`${where}: fallback and answers`);
      break;
    case "correct":
    case "recall":
      if (!exercise.answers.length) fail(`${where}: no answers`);
      break;
  }
}

function checkStory(story, unit, fail) {
  const where = `story ${unit.id}`;
  if (story.unitId !== unit.id) fail(`${where}: unitId ${story.unitId}`);
  if (!story.title || story.text.length < 3) fail(`${where}: title and at least three paragraphs`);
  if (story.questions.length < 4) fail(`${where}: at least four questions`);
  const ids = new Set();
  for (const question of story.questions) {
    if (!question.id.startsWith(`story:${unit.id}:`)) fail(`${question.id}: id should start with story:${unit.id}:`);
    if (ids.has(question.id)) fail(`${question.id}: duplicate`);
    ids.add(question.id);
    checkExercise(question, fail);
  }
}

// Run directly (not imported by check-data.mjs). pathToFileURL gives the same URL as import.meta.url on Windows too.
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const draft = process.argv.includes("--draft");
  const { problems, todo, counts } = await checkCourse({ draft });
  console.log(
    `Course: ${counts.lessons} lessons, ${counts.exercises} questions, ${counts.words} words taught (${counts.newWords} new).`,
  );
  if (todo.length)
    console.log(`To do (${todo.length}):\n  ${todo.slice(0, 60).join("\n  ")}${todo.length > 60 ? "\n  …" : ""}`);
  for (const problem of problems) console.log("PROBLEM " + problem);
  assert.deepEqual(problems, [], "course problems");
}
