// Lesson content loads one unit at a time: the lessons, the unit's story and the words its lessons teach. Each unit
// is its own file in the build, downloaded the first time it is needed (and kept by the service worker for offline
// use), so opening Home or one lesson never downloads the whole course.
import type { Lesson, Story, VocabularyWord } from "../data/types";
import { findLesson, findUnit } from "./course";
import { withListening } from "./listening";

const lessonFiles = import.meta.glob<{ lessons: Lesson[]; story?: Story }>([
  "../data/lessons/*.ts",
  "!../data/lessons/index.ts",
]);
const wordFiles = import.meta.glob<{ words: VocabularyWord[] }>("../data/words/*.ts");

export interface UnitContent {
  lessons: Lesson[];
  story?: Story;
  /** The word bank entries for every word the unit's lessons teach, by id. */
  words: Map<string, VocabularyWord>;
}

const loaded = new Map<string, Promise<UnitContent>>();
/** Units that have finished downloading, so a page can show them at once instead of a loading state. */
const ready = new Map<string, UnitContent>();

async function read(unitId: string): Promise<UnitContent> {
  const lessonFile = lessonFiles[`../data/lessons/${unitId}.ts`];
  if (!lessonFile) throw new Error(`No unit ${unitId}`);
  const wordFile = wordFiles[`../data/words/${unitId}.ts`];
  const [{ lessons, story }, { vocabulary }, own] = await Promise.all([
    lessonFile(),
    import("../data/vocabulary"),
    wordFile ? wordFile().then((file) => file.words) : [],
  ]);
  const bank = new Map([...vocabulary, ...own].map((word) => [word.id, word] as const));
  const words = new Map<string, VocabularyWord>();
  for (const id of lessons.flatMap((lesson) => lesson.vocab ?? [])) {
    const word = bank.get(id);
    if (word) words.set(id, word);
  }
  const content = { lessons: lessons.map(withListening), story, words };
  ready.set(unitId, content);
  return content;
}

/** A unit's content if it has already downloaded. */
export const loadedUnit = (unitId: string) => ready.get(unitId);

/** A unit's content. A failed download is forgotten, so the next call tries again. */
export function loadUnit(unitId: string) {
  let content = loaded.get(unitId);
  if (!content) {
    content = read(unitId);
    loaded.set(unitId, content);
    content.catch(() => loaded.delete(unitId));
  }
  return content;
}

/** A lesson with its content, or undefined for an unknown id. */
export async function loadLesson(lessonId: string) {
  const summary = findLesson(lessonId);
  if (!summary) return undefined;
  const { lessons, words } = await loadUnit(summary.unitId);
  const lesson = lessons.find((item) => item.id === lessonId);
  return lesson && { lesson, words };
}

/** Starts downloading a unit (when a link to one of its lessons is about to be followed). */
export function preloadUnit(unitId: string) {
  void loadUnit(unitId).catch(() => {});
}

/** Starts downloading the unit a lesson id or unit id belongs to. */
export function preloadUnitOf(id: string) {
  const unitId = findLesson(id)?.unitId ?? (findUnit(id) ? id : undefined);
  if (unitId) preloadUnit(unitId);
}

/** Lesson content for several lessons at once, loading only the units they are in. */
export async function loadLessons(lessonIds: Iterable<string>) {
  const unitIds = new Set<string>();
  for (const id of lessonIds) {
    const summary = findLesson(id);
    if (summary) unitIds.add(summary.unitId);
  }
  const contents = await Promise.all([...unitIds].map(loadUnit));
  return contents.flatMap((content) => content.lessons);
}
