// The course map: units and the titles of their lessons, without lesson content (see unit-content.ts). Light enough
// for Home, Learn and Progress to load at once.
import type { Level } from "../../../shared/constants";
import { courseMap, storyTitles } from "../data/course-map";
import { units } from "../data/units";
import type { CourseLevel, LessonSummary, Unit } from "../data/types";

/** A lesson on the course map: its summary, its unit and where it is in the unit. */
export interface CourseLesson extends LessonSummary {
  unitId: string;
  level: CourseLevel;
  /** 1 for a unit's first lesson. */
  number: number;
}

/** Every lesson in course order. */
export const courseLessons: CourseLesson[] = units.flatMap((unit) =>
  (courseMap[unit.id] ?? []).map((lesson, i) => ({
    ...lesson,
    unitId: unit.id,
    level: unit.level,
    number: i + 1,
  })),
);
const byId = new Map(courseLessons.map((lesson) => [lesson.id, lesson]));

export const lessonsForUnit = (id: string) =>
  courseLessons.filter((lesson) => lesson.unitId === id);
export const unitsForLevel = (level: Level) =>
  units.filter((unit) => unit.level === level);
export const lessonsForLevel = (level: Level) =>
  courseLessons.filter((lesson) => lesson.level === level);
export const findLesson = (id: string) => byId.get(id);
export const findUnit = (id: string) => units.find((unit) => unit.id === id);
/** The unit's number, counted from the start of the course. */
export const unitNumber = (unit: Unit) => units.indexOf(unit) + 1;

/** The lesson after this one in course order. */
export function lessonAfter(lessonId: string) {
  const index = courseLessons.findIndex((lesson) => lesson.id === lessonId);
  return index >= 0 ? courseLessons[index + 1] : undefined;
}

/** Rows in the lessons store that record a unit's story or checkpoint rather than a lesson. */
export const storyKey = (unitId: string) => `story:${unitId}`;
export const checkpointKey = (unitId: string) => `checkpoint:${unitId}`;
export const storyTitle = (unitId: string) => storyTitles[unitId];

/** How far a learner is in a unit. `done` holds the ids of completed lessons, stories and checkpoints. */
export function unitStatus(unitId: string, done: Set<string>) {
  const items = lessonsForUnit(unitId);
  const completed = items.filter((lesson) => done.has(lesson.id)).length;
  return {
    lessons: items.length,
    completed,
    story: done.has(storyKey(unitId)),
    checkpoint: done.has(checkpointKey(unitId)),
    /** Every lesson done (a passed checkpoint completes them all). */
    finished: items.length > 0 && completed === items.length,
  };
}

/** A level is complete when every lesson of every unit in it is done. */
export function levelComplete(level: CourseLevel, done: Set<string>) {
  return unitsForLevel(level).every((unit) => unitStatus(unit.id, done).finished);
}

/** The moment a level is finished: complete with the lessons done `after`, not with those done `before`. */
export const finishesLevel = (level: CourseLevel, before: Set<string>, after: Set<string>) =>
  !levelComplete(level, before) && levelComplete(level, after);

/** A stop on the road: a lesson, or a unit's story or checkpoint. */
export type RoadStop =
  | { kind: "lesson"; unit: Unit; lesson: CourseLesson }
  | { kind: "story" | "checkpoint"; unit: Unit };

/** Where a stop's page is. */
export function stopPath(stop: RoadStop) {
  return stop.kind === "lesson"
    ? `/learn/${stop.lesson.id}`
    : `/learn/${stop.unit.id}/${stop.kind}`;
}

/**
 * The next stop on the road: from the first unit of the learner's level (Pre-A1 or A1) onwards, the first unit with
 * something left, and in it the first lesson not done, then its story, then its checkpoint. Earlier units come last.
 */
export function nextOnRoad(level: Level, done: Set<string>): RoadStop | undefined {
  const start = Math.max(
    0,
    units.findIndex((unit) => unit.level === (level === "pre-a1" ? "pre-a1" : "a1")),
  );
  for (const unit of [...units.slice(start), ...units.slice(0, start)]) {
    const lesson = lessonsForUnit(unit.id).find((item) => !done.has(item.id));
    if (lesson) return { kind: "lesson", unit, lesson };
    if (storyTitle(unit.id) && !done.has(storyKey(unit.id)))
      return { kind: "story", unit };
    if (!done.has(checkpointKey(unit.id))) return { kind: "checkpoint", unit };
  }
}
