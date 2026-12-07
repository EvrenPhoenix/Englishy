// Lesson progress rows ("lessons" store) and the in-progress lesson draft
// (ln-lesson-draft:<lessonId>). Both formats are read by existing installs.
import type { CourseLevel, Exercise, Lesson } from "../data/types";
import { learnerDb, notifyStore, readLessonProgress, updatePreferences } from "./database";
import {
  learnerDatabase,
  storageKeys,
  type LessonOutcome,
} from "./storage-keys";

const { stores } = learnerDatabase;

/** A lesson counts as completed with at least 70% of scored answers correct. */
export const PASS_SCORE = 0.7;

export interface LessonRecord {
  lessonId: string;
  status: "started" | "completed";
  attempts: number;
  bestScore: number;
  lastScore: number;
  startedAt: string;
  completedAt: string | null;
  updatedAt: string;
}

/** Create the "started" row the first time a lesson is opened. */
export async function markLessonStarted(lessonId: string) {
  const db = await learnerDb();
  if (!db || (await db.get(stores.lessons, lessonId))) return;
  const now = new Date().toISOString();
  await db.put(stores.lessons, {
    lessonId,
    status: "started",
    attempts: 0,
    bestScore: 0,
    lastScore: 0,
    startedAt: now,
    completedAt: null,
    updatedAt: now,
  } satisfies LessonRecord);
  notifyStore(stores.lessons);
}

/**
 * Record a finished attempt. `score` is the share answered right first time. The attempt completes the lesson when
 * `completed` says so, or else with a score of at least PASS_SCORE. Completion is permanent once reached. Units'
 * stories and checkpoints are recorded the same way, under storyKey and checkpointKey (lib/course.ts).
 */
export async function recordLessonAttempt(
  lessonId: string,
  score: number,
  completed = score >= PASS_SCORE,
) {
  const db = await learnerDb();
  const now = new Date().toISOString();
  const previous: LessonRecord | undefined = await db?.get(
    stores.lessons,
    lessonId,
  );
  const row: LessonRecord = {
    lessonId,
    status:
      completed || previous?.status === "completed" ? "completed" : "started",
    attempts: (previous?.attempts ?? 0) + 1,
    bestScore: Math.max(previous?.bestScore ?? 0, score),
    lastScore: score,
    startedAt: previous?.startedAt ?? now,
    completedAt: previous?.completedAt ?? (completed ? now : null),
    updatedAt: now,
  };
  await db?.put(stores.lessons, row);
  notifyStore(stores.lessons);
  return row;
}

/**
 * Complete a lesson without an attempt of its own, as a passed checkpoint does for the unit's lessons not done yet.
 * Its attempts and scores stay as they were, since none of its own questions were answered.
 */
export async function completeLesson(lessonId: string) {
  const db = await learnerDb();
  const previous: LessonRecord | undefined = await db?.get(stores.lessons, lessonId);
  if (!db || previous?.status === "completed") return;
  const now = new Date().toISOString();
  await db.put(stores.lessons, {
    lessonId,
    status: "completed",
    attempts: previous?.attempts ?? 0,
    bestScore: previous?.bestScore ?? 0,
    lastScore: previous?.lastScore ?? 0,
    startedAt: previous?.startedAt ?? now,
    completedAt: now,
    updatedAt: now,
  } satisfies LessonRecord);
  notifyStore(stores.lessons);
}

/** The ids of the completed lessons, stories and checkpoints. */
export async function completedIds() {
  return new Set(
    (await readLessonProgress()).filter((row) => row.status === "completed").map((row) => row.lessonId),
  );
}

/**
 * After a level is finished: a learner still set to Pre-A1 moves up to A1, so the road, the AI tutor's language and
 * the level in the header move on with them. A1 is the course's last level, so finishing it only earns the
 * certificate. Returns whether the learner moved up.
 */
export async function moveUpAfter(level: CourseLevel): Promise<boolean> {
  let moved = false;
  if (level === "pre-a1")
    await updatePreferences((prefs) => {
      moved = prefs.level === "pre-a1";
      return moved ? { level: "a1" } : {};
    });
  return moved;
}

const exerciseKey = (lesson: Lesson) =>
  lesson.exercises.map(({ id }) => id).join("|");

/**
 * Read a saved draft. It is used only if it belongs to this exact version of the
 * lesson (same exercise ids in the same order) and points at a valid question.
 * `index` counts questions in the order the lesson asks them; the answers kept are
 * those of this lesson's questions, whatever their order.
 */
export function loadLessonDraft(lesson: Lesson) {
  try {
    const draft = JSON.parse(
      localStorage.getItem(storageKeys.lessonDraft(lesson.id)) ?? "null",
    );
    if (
      draft?.version !== 1 ||
      !Number.isInteger(draft.index) ||
      draft.index < 0 ||
      draft.index >= lesson.exercises.length ||
      draft.exerciseIds !== exerciseKey(lesson) ||
      !draft.outcomes ||
      typeof draft.outcomes !== "object"
    )
      return null;
    const outcomes: Record<string, LessonOutcome> = {};
    for (const { id } of lesson.exercises) {
      const result = draft.outcomes[id];
      if (result && typeof result.correct === "boolean")
        outcomes[id] = {
          correct: result.correct,
          skipped: result.skipped === true,
          given: typeof result.given === "string" ? result.given : undefined,
          expected:
            typeof result.expected === "string" ? result.expected : undefined,
        };
    }
    return { index: draft.index as number, outcomes };
  } catch {
    return null;
  }
}

export function saveLessonDraft(
  lesson: Lesson,
  index: number,
  outcomes: Record<string, LessonOutcome>,
) {
  try {
    localStorage.setItem(
      storageKeys.lessonDraft(lesson.id),
      JSON.stringify({
        version: 1,
        index,
        outcomes,
        exerciseIds: exerciseKey(lesson),
      }),
    );
  } catch {
    // Storage can be disabled. The current lesson remains usable in memory.
  }
}

export function clearLessonDraft(lesson: Lesson) {
  try {
    localStorage.removeItem(storageKeys.lessonDraft(lesson.id));
  } catch {
    // Nothing to clear.
  }
}

export type { Exercise };
