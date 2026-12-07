// Requires Node 22.18+ for native TypeScript imports. This check only reads files.
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { achievementList, compiledContent } from "./compiled-content.mjs";
import { applyReleaseChanges } from "./release-changes.mjs";
import { checkCourse } from "./check-course.mjs";
import { lessons } from "../src/data/lessons/index.ts";
import { units } from "../src/data/units.ts";
import { grammar } from "../src/data/grammar.ts";
import { guides } from "../src/data/guides.ts";
import { vocabulary } from "../src/data/vocabulary.ts";
import { vocabularyTopics } from "../src/data/vocabulary-topics.ts";
import { placement } from "../src/data/placement.ts";
import { scenarios } from "../src/data/scenarios.ts";
import { achievements } from "../src/data/achievements.ts";
import { achievementProgress, firstCourseLessons } from "../src/data/achievement-progress.ts";
import * as metadata from "../src/data/course-metadata.ts";
import * as catalogues from "../src/data/catalogues.ts";
import * as constants from "../../shared/constants.ts";

// The recovered release, with the intended changes listed in release-changes.mjs.
const release = await compiledContent();
// The release's own lessons, kept before applyReleaseChanges brings in the course as it is now.
const releaseLessons = release.lessons.map(({ id, level }) => ({ id, level }));
const localeDir = new URL("../src/i18n/locales/", import.meta.url);
const sourceDictionaries = Object.fromEntries(
  readdirSync(localeDir)
    .filter((name) => name.endsWith(".json"))
    .map((name) => [name.slice(0, -5), JSON.parse(readFileSync(new URL(name, localeDir), "utf8"))]),
);
const reference = applyReleaseChanges(release, {
  lessons,
  units,
  vocabularyTopics,
  dictionaries: sourceDictionaries,
});
// Achievements count the course's lessons with the release's own evaluator, over the course as it is now.
reference.evaluateAchievements = await release.achievementsFor(reference.lessons);
reference.achievements = achievementList(reference.evaluateAchievements);
function compare(name, actual, expected) {
  // Normalize cross-realm prototypes. Unlike JSON serialization, structuredClone
  // retains own properties with undefined values and distinguishes array holes.
  try {
    assert.deepStrictEqual(structuredClone(actual), structuredClone(expected));
  } catch (cause) {
    throw new Error(`Content differs in ${name}`, { cause });
  }
}
function records(name, source, compiled) {
  assert.equal(source.length, compiled.length, name);
  source.forEach((row, index) =>
    compare(
      `${name}[${index}] ${row.id ?? row.slug ?? row.level}`,
      row,
      compiled[index],
    ),
  );
  console.log(`${name}: ${source.length}`);
}
assert.equal(reference.lessons.length, 104);
assert.equal(reference.units.length, 13);
for (const [name, rows] of Object.entries({
  units,
  lessons,
  grammar,
  vocabularyTopics,
  vocabulary,
  guides,
  placement,
  achievements,
  scenarios,
}))
  records(name, rows, reference[name]);
for (const [name, value] of Object.entries(metadata))
  compare(name, value, reference[name]);
compare("page catalogues", { ...catalogues }, reference.catalogues);
compare(
  "language and preference constants",
  { ...constants },
  reference.constants,
);

const locales = new URL("../src/i18n/locales/", import.meta.url);
compare(
  "locale inventory",
  readdirSync(locales).sort(),
  Object.keys(reference.dictionaries)
    .map((code) => code + ".json")
    .sort(),
);
let total = 0;
for (const [code, messages] of Object.entries(reference.dictionaries)) {
  const editable = JSON.parse(
    readFileSync(new URL(code + ".json", locales), "utf8"),
  );
  compare(
    `${code} keys`,
    Object.keys(editable).sort(),
    Object.keys(messages).sort(),
  );
  for (const key of Object.keys(messages))
    compare(`${code}.${key}`, editable[key], messages[key]);
  total += Object.keys(messages).length;
  console.log(`${code}: ${Object.keys(messages).length} messages`);
}
const empty = { lessons: [], activities: [], vocab: [], streaksEnabled: true };
const populated = {
  lessons: lessons.map(({ id }) => ({
    lessonId: id,
    status: "completed",
    bestScore: 1,
  })),
  activities: Array.from({ length: 9 }, (_, i) => {
    const date = new Date();
    date.setDate(date.getDate() - i);
    const day = [
      date.getFullYear(),
      String(date.getMonth() + 1).padStart(2, "0"),
      String(date.getDate()).padStart(2, "0"),
    ].join("-");
    return { day, type: i < 4 ? "writing" : "conversation", durationSec: 600 };
  }),
  vocab: Array.from({ length: 12 }, () => ({
    srs: { interval: 21, lastReviewed: "2025-01-01" },
  })),
  streaksEnabled: true,
};
const partial = {
  ...populated,
  lessons: populated.lessons.slice(0, 3),
  activities: populated.activities.slice(1, 3),
  vocab: populated.vocab.slice(0, 4),
};
for (const state of [empty, partial, populated])
  for (const streaksEnabled of [false, true]) {
    const fixture = { ...state, streaksEnabled };
    compare(
      "achievement progress",
      achievementProgress(fixture),
      reference.evaluateAchievements(fixture),
    );
  }
// Beyond the release: badges earned before the course grew stay earned, and only lessons count as perfect.
for (const level of ["pre-a1", "a1"])
  compare(
    `${level} lessons before the course grew`,
    firstCourseLessons[level],
    releaseLessons.filter((lesson) => lesson.level === level).map(({ id }) => id),
  );
const kept = achievementProgress({
  ...empty,
  lessons: releaseLessons.map(({ id }) => ({ lessonId: id, status: "completed", bestScore: 0.8 })),
});
assert.ok(
  ["pre-a1", "a1"].every((id) => kept.find((award) => award.id === id)?.earned),
  "a learner who finished the release's lessons keeps the level badges",
);
const notLessons = achievementProgress({
  ...empty,
  lessons: ["story:pa1-u1", "checkpoint:pa1-u1"].map((lessonId) => ({ lessonId, status: "completed", bestScore: 1 })),
});
assert.ok(
  !notLessons.find((award) => award.id === "perfect")?.earned,
  "a perfect story or checkpoint is not a perfect lesson",
);
console.log(
  `Matched ${lessons.flatMap((x) => x.exercises).length} lesson exercises, ${grammar.flatMap((x) => x.exercises).length} grammar exercises, ${placement.flatMap((x) => x.questions).length} placement questions and ${total} locale entries.`,
);

// The course's own rules (check-course.mjs): every unit complete, taught card by card, with its words and story.
const course = await checkCourse();
for (const problem of course.problems) console.log(`PROBLEM ${problem}`);
assert.deepEqual(course.problems, [], "course problems");
console.log(
  `Course: ${course.counts.lessons} lessons, ${course.counts.exercises} questions, ${course.counts.words} words taught (${course.counts.newWords} new).`,
);
