import { achievements } from "./achievements.ts";
import { courseMap } from "./course-map.ts";
import { units } from "./units.ts";

// Every lesson's level, from the course map (the lessons themselves load one unit at a time).
const curriculum = units.flatMap((unit) => (courseMap[unit.id] ?? []).map(({ id }) => ({ id, level: unit.level })));
const curriculumIds = new Set(curriculum.map((lesson) => lesson.id));

/**
 * Each level's lessons before the course grew to 13 units (December 2026). A learner who had finished all of them had
 * earned the level's badge, and keeps it. check:data compares these lists with the recovered release.
 */
export const firstCourseLessons: Partial<Record<string, string[]>> = {
  "pre-a1": [
    "pa1-alphabet",
    "pa1-sounds",
    "pa1-greetings",
    "pa1-introductions",
    "pa1-polite",
    "pa1-numbers-20",
    "pa1-numbers-100",
    "pa1-colours",
    "pa1-objects",
    "pa1-pronouns",
    "pa1-family",
    "pa1-days",
    "pa1-months",
    "pa1-food",
    "pa1-clothes",
    "pa1-body",
    "pa1-help",
  ],
  a1: [
    "a1-be-positive",
    "a1-be-negative",
    "a1-articles",
    "a1-plurals",
    "a1-have",
    "a1-adjectives",
    "a1-time",
    "a1-dates",
    "a1-present-simple",
    "a1-present-simple-questions",
    "a1-routines",
    "a1-common-verbs",
    "a1-weather",
    "a1-places",
    "a1-prepositions",
    "a1-directions",
    "a1-transport",
    "a1-shopping",
    "a1-present-continuous",
    "a1-questions",
    "a1-negatives",
    "a1-past-be",
    "a1-past-simple",
    "a1-future",
    "a1-reading",
    "a1-everyday-conversation",
  ],
};

interface AchievementInput {
  lessons: { lessonId: string; status: string; bestScore: number }[];
  activities: { day: string; durationSec: number; type: string }[];
  vocab: { srs: { lastReviewed: string | null; interval: number } }[];
  streaksEnabled: boolean;
}

function localDay(date: Date) {
  return [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, "0"),
    String(date.getDate()).padStart(2, "0"),
  ].join("-");
}

export function achievementProgress({ activities, lessons, vocab, streaksEnabled }: AchievementInput) {
  const completedIds = new Set(lessons.filter((row) => row.status === "completed").map((row) => row.lessonId));
  const completed = curriculum.filter((lesson) => completedIds.has(lesson.id));
  const days = new Set(activities.map((activity) => activity.day));
  const cursor = new Date();
  if (!days.has(localDay(cursor))) cursor.setDate(cursor.getDate() - 1);
  let streak = 0;
  while (days.has(localDay(cursor))) {
    streak++;
    cursor.setDate(cursor.getDate() - 1);
  }
  const counts = {
    "first-lesson": completed.length,
    "five-lessons": completed.length,
    "pre-a1": completed.filter((row) => row.level === "pre-a1").length,
    a1: completed.filter((row) => row.level === "a1").length,
    // Lessons only: stories and checkpoints have rows too, and lessons a checkpoint completed have no score.
    perfect: Number(lessons.some((row) => row.bestScore >= 1 && curriculumIds.has(row.lessonId))),
    "words-10": vocab.length,
    "mastered-10": vocab.filter((row) => row.srs.lastReviewed && row.srs.interval >= 21).length,
    conversation: activities.filter((row) => row.type === "conversation").length,
    writer: activities.filter((row) => row.type === "writing").length,
    hour: Math.round(activities.reduce((seconds, row) => seconds + row.durationSec, 0) / 60),
    "streak-7": streak,
  };
  return achievements
    .filter((row) => row.id !== "streak-7" || streaksEnabled)
    .map(({ target, id, ...metadata }) => ({
      id,
      ...metadata,
      earned:
        target > 0 &&
        (counts[id] >= target || !!firstCourseLessons[id]?.every((lessonId) => completedIds.has(lessonId))),
      progress: { current: Math.min(counts[id], target), target },
    }));
}
