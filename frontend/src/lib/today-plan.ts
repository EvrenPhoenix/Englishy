// Today's plan: up to three steps a day, in order. Review the words that are due, take the next stop on the road
// (a lesson, a story or a checkpoint), then use what the unit teaches in a short role-play (or, without AI, a mixed
// review). Each step is done when today's activity log or lesson records show it.
import type { Activity, LessonProgress, SavedWord } from "./database";
import type { Level } from "../../../shared/constants";
import type { Unit } from "../data/types";
import { scenarios } from "../data/scenarios";
import { localDay } from "./activity";
import {
  findLesson,
  findUnit,
  nextOnRoad,
  stopPath,
  storyTitle,
  unitNumber,
  type RoadStop,
} from "./course";

export interface PlanStep {
  kind: "review" | "learn" | "use";
  done: boolean;
  to: string;
  /** What the step is, e.g. a lesson title; the page adds "Lesson:" or "Use it:". */
  title: string;
  stop?: RoadStop;
  minutes: number;
  /** For review: how many words are due. */
  count?: number;
  /** For use: a role-play, or a mixed review when AI can't be used. */
  practice?: "role-play" | "review";
}

export interface TodayPlan {
  steps: PlanStep[];
  done: number;
  /** The first step not done yet. */
  next?: PlanStep;
  /** The next stop on the road, which may be after today's lesson step. */
  road?: RoadStop;
  /** The unit the learner is in: the one of their latest completed lesson, else the road's. */
  unit?: Unit;
}

export function todayPlan(
  {
    activities,
    lessons,
    vocab,
  }: { activities: Activity[]; lessons: LessonProgress[]; vocab: SavedWord[] },
  level: Level,
  canRolePlay: boolean,
  now = new Date(),
): TodayPlan {
  const today = localDay(now);
  const todays = activities.filter((activity) => activity.day === today);
  const completed = lessons.filter((row) => row.status === "completed");
  const done = new Set(completed.map((row) => row.lessonId));
  const road = nextOnRoad(level, done);
  const steps: PlanStep[] = [];

  const due = vocab.filter((word) => new Date(word.srs.due) <= now).length;
  if (due > 0 || todays.some((activity) => activity.type === "flashcards"))
    steps.push({
      kind: "review",
      done: due === 0,
      to: "/vocabulary?review=1",
      title: "",
      count: due,
      minutes: Math.max(1, Math.min(10, Math.round(due / 4))),
    });

  // Today's road step is done once a lesson, story or checkpoint was first completed today. A checkpoint passed at
  // the same moment as the lessons it completes wins the tie.
  const finishedToday = completed
    .filter((row) => row.completedAt && localDay(new Date(row.completedAt)) === today)
    .sort(
      (a, b) =>
        (b.completedAt ?? "").localeCompare(a.completedAt ?? "") ||
        Number(b.lessonId.includes(":")) - Number(a.lessonId.includes(":")),
    )[0];
  const stopDone = finishedToday && stopFor(finishedToday.lessonId);
  const stop = stopDone ?? road;
  if (stop)
    steps.push({
      kind: "learn",
      done: !!stopDone,
      to: stopPath(stop),
      title: stopTitle(stop),
      stop,
      minutes: stopMinutes(stop),
    });

  // Use it: the unit of the latest lesson finished, so the role-play practises what was just learned.
  const latest = [...completed]
    .filter((row) => !row.lessonId.includes(":"))
    .sort((a, b) => (b.completedAt ?? "").localeCompare(a.completedAt ?? ""))[0];
  const unit = (latest && findUnit(findLesson(latest.lessonId)?.unitId ?? "")) ?? road?.unit;
  const scenario = unit && scenarios.find((item) => item.id === unit.scenario);
  if (scenario && canRolePlay)
    steps.push({
      kind: "use",
      done: todays.some((activity) => activity.type === "conversation"),
      to: `/conversation/${scenario.id}`,
      title: scenario.title,
      minutes: 3,
      practice: "role-play",
    });
  else
    steps.push({
      kind: "use",
      done: todays.some((activity) => activity.type === "review"),
      to: "/practise",
      title: "",
      minutes: 4,
      practice: "review",
    });

  return {
    steps,
    done: steps.filter((step) => step.done).length,
    next: steps.find((step) => !step.done),
    road,
    unit,
  };
}

/** The stop a lessons-store row records: a lesson, or a unit's story or checkpoint. */
function stopFor(id: string): RoadStop | undefined {
  const [kind, unitId] = id.split(":");
  if (unitId && (kind === "story" || kind === "checkpoint")) {
    const unit = findUnit(unitId);
    return unit && { kind, unit };
  }
  const lesson = findLesson(id);
  const unit = lesson && findUnit(lesson.unitId);
  return lesson && unit ? { kind: "lesson", unit, lesson } : undefined;
}

export function stopTitle(stop: RoadStop) {
  return stop.kind === "lesson"
    ? stop.lesson.title
    : stop.kind === "story"
      ? (storyTitle(stop.unit.id) ?? stop.unit.title)
      : stop.unit.title;
}

export function stopMinutes(stop: RoadStop) {
  return stop.kind === "lesson" ? stop.lesson.minutes : stop.kind === "story" ? 6 : 10;
}

/** "unit 5, lesson 4" and the like, for the line under a step. */
export const stopPlace = (stop: RoadStop) => ({
  unit: unitNumber(stop.unit),
  lesson: stop.kind === "lesson" ? stop.lesson.number : undefined,
});
