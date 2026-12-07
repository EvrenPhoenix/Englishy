import * as React from "react";
import { Link, useLocation } from "react-router";
import { usePageMeta } from "../lib/use-page-meta";
import { sitePages } from "../data/page-meta";
import { useTranslate } from "../i18n/provider";
import { Interpolate } from "../components/Interpolate";
import {
  BookOpen,
  Check,
  ChevronDown,
  ChevronRight,
  Flag,
  Lock,
  type LucideIcon,
} from "lucide-react";
import { LEVEL_LABELS, LEVELS, type Level } from "../../../shared/constants";
import { usePreferences } from "../components/PreferencesProvider";
import { classes, ButtonLink, Segmented } from "../components/ui";
import { ProgressBar } from "../components/ProgressIndicators";
import { contentIcon } from "../components/content-icons";
import { useStoredValue } from "../lib/use-stored-value";
import { learnerDatabase } from "../lib/storage-keys";
import { readLessonProgress } from "../lib/database";
import { availableLevels } from "../data/course-metadata";
import {
  lessonsForUnit,
  lessonsForLevel,
  nextOnRoad,
  storyTitle,
  unitNumber,
  unitsForLevel,
  unitStatus,
  type RoadStop,
} from "../lib/course";
import { units } from "../data/units";
import type { Unit } from "../data/types";

/**
 * Learn is the road: the units of a level in order, each with a goal, eight lessons, a story and a checkpoint. The
 * unit with the next stop is open; finished units fold away, and later ones show what they hold and offer the unit
 * test to skip ahead.
 */
export function LearnPage() {
  const translate = useTranslate();
  const { prefs } = usePreferences();
  const location = useLocation();
  usePageMeta({ ...sitePages["/learn"], path: "/learn" });
  const savedLessons = useStoredValue(
    learnerDatabase.stores.lessons,
    readLessonProgress,
    undefined,
  );
  const linkedUnit = units.find((unit) => `#${unit.id}` === location.hash);
  const [linkedLevelOnEntry] = React.useState(linkedUnit?.level);
  const savedById = new Map(
    (savedLessons ?? []).map((record) => [record.lessonId, record]),
  );
  const done = new Set(
    (savedLessons ?? [])
      .filter((record) => record.status === "completed")
      .map((record) => record.lessonId),
  );
  const road = nextOnRoad(prefs.level, done);
  // Learn opens on the unit linked to, else where the next stop on the road is, else the learner's level.
  const initialLevel =
    linkedLevelOnEntry ??
    road?.unit.level ??
    (availableLevels.some((option) => option === prefs.level)
      ? prefs.level
      : "a1");
  const [selectedLevel, setLevel] = React.useState<Level | null>(null);
  const level = selectedLevel ?? initialLevel;
  const levelLessons = lessonsForLevel(level);
  const completedCount = levelLessons.filter((lesson) => done.has(lesson.id)).length;
  React.useEffect(() => {
    savedLessons &&
      linkedUnit &&
      document.getElementById(linkedUnit.id)?.scrollIntoView({
        block: "start",
      });
  }, [savedLessons, linkedUnit]);
  // One unit open at a time: the one linked to, else the one with the next stop, else the first unfinished one.
  const levelUnits = unitsForLevel(level);
  const current =
    levelUnits.find((unit) => unit.id === road?.unit.id) ??
    levelUnits.find((unit) => !unitStatus(unit.id, done).finished);
  const openUnit = linkedUnit?.id ?? current?.id ?? levelUnits[0]?.id;
  // The course has Pre-A1 and A1; a learner above them sees what to use instead, before the course.
  const beyondCourse = !availableLevels.some((option) => option === prefs.level);
  // After the course's last level, the level that comes next on the road.
  const nextLevel =
    level === availableLevels[availableLevels.length - 1]
      ? LEVELS[LEVELS.indexOf(level) + 1]
      : undefined;
  return (
    <div>
      <h1 className="sr-only">{translate("nav.learn")}</h1>
      {beyondCourse && (
        <div className="tint mb-8 p-5 sm:p-6">
          <p className="flex items-center gap-2 font-semibold">
            <Lock className="size-4.5 text-muted" aria-hidden={true} />
            {LEVEL_LABELS[prefs.level].code}
            {" · "}
            {translate("learn.planned")}
          </p>
          <p className="mt-1.5 text-muted">{translate("learn.beyondBody")}</p>
          <div className="mt-4 flex flex-wrap gap-2">
            <ButtonLink to="/conversation" size="sm">
              {translate("learn.conversationPractice")}
            </ButtonLink>
            <ButtonLink to="/grammar" variant="secondary" size="sm">
              {translate("grammar.library")}
            </ButtonLink>
          </div>
        </div>
      )}
      <Segmented
        label={translate("learn.levels")}
        value={level}
        onChange={setLevel}
        options={availableLevels.map((option) => ({
          value: option,
          label: LEVEL_LABELS[option].code,
        }))}
        className="mb-6 w-full sm:w-64"
      />
      <div className="mb-7">
        <p className="text-sm font-medium text-primary-text">
          {LEVEL_LABELS[level].code}
          {" · "}
          {translate(`level.${level}`)}
        </p>
        <h2 className="mt-0.5 text-[1.6rem] leading-tight font-semibold tracking-[-0.02em]">
          {translate("learn.yourRoad")}
        </h2>
        <p className="mt-1 text-muted">
          {translate("learn.roadProgress", {
            done: completedCount,
            total: levelLessons.length,
            from: levelUnits.length ? unitNumber(levelUnits[0]) : 0,
            to: levelUnits.length ? unitNumber(levelUnits[levelUnits.length - 1]) : 0,
          })}
        </p>
        <ProgressBar
          value={levelLessons.length ? completedCount / levelLessons.length : 0}
          label={`${completedCount} of ${levelLessons.length}`}
          className="mt-4 h-1.5 w-full max-w-md"
        />
      </div>
      <div className="space-y-3">
        {levelUnits.map((unit) => (
          <UnitCard
            key={`${level}:${unit.id}:${openUnit === unit.id}`}
            unit={unit}
            open={openUnit === unit.id}
            current={current?.id === unit.id}
            done={done}
            road={road}
            savedById={savedById}
          />
        ))}
      </div>
      {nextLevel && (
        <p className="mt-6 flex items-center gap-2 px-1 text-sm text-muted">
          <Lock className="size-4 shrink-0" aria-hidden />
          {translate("learn.nextLevel", {
            level: `${LEVEL_LABELS[nextLevel].code} · ${translate(`level.${nextLevel}`)}`,
          })}
        </p>
      )}
    </div>
  );
}

function UnitCard({
  unit,
  open,
  current,
  done,
  road,
  savedById,
}: {
  unit: Unit;
  open: boolean;
  current: boolean;
  done: Set<string>;
  road: RoadStop | undefined;
  savedById: Map<string, Awaited<ReturnType<typeof readLessonProgress>>[number]>;
}) {
  const translate = useTranslate();
  const status = unitStatus(unit.id, done);
  const unitLessons = lessonsForUnit(unit.id);
  const number = unitNumber(unit);
  const story = storyTitle(unit.id);
  const nextHere = road?.unit.id === unit.id ? road : undefined;
  return (
    <details id={unit.id} open={open} className="group card scroll-mt-24 overflow-hidden">
      <summary className="flex cursor-pointer list-none items-center gap-4 px-5 py-4 hover:bg-surface-2/60 sm:px-6 [&::-webkit-details-marker]:hidden">
        <span
          aria-hidden
          className={classes(
            "grid size-10 shrink-0 place-items-center rounded-full text-sm font-semibold tabular-nums",
            status.finished
              ? "bg-success-soft text-success"
              : current
                ? "bg-primary text-on-primary"
                : "bg-surface-2 text-muted",
          )}
        >
          {status.finished ? <Check className="size-5" strokeWidth={2.6} /> : number}
        </span>
        <span className="min-w-0 flex-1">
          <span className="block text-sm text-muted">
            {translate("learn.unit", { n: number })}
          </span>
          <span className="block font-semibold tracking-[-0.01em]">
            <span lang="en">{unit.title}</span>
          </span>
          <span className="block text-sm text-muted">
            {status.finished ? (
              `${status.completed}/${status.lessons}${status.checkpoint ? ` · ${translate("learn.checkpointPassed")}` : ""}`
            ) : current ? (
              <Interpolate
                text={translate("learn.goalLine")}
                values={{ goal: <span lang="en">{unit.canDo}</span> }}
              />
            ) : (
              translate("learn.unitShape", { n: status.lessons })
            )}
          </span>
        </span>
        {!status.finished && status.completed > 0 && (
          <span className="shrink-0 text-sm text-muted tabular-nums">
            {status.completed}/{status.lessons}
          </span>
        )}
        <ChevronDown
          aria-hidden
          className="size-5 shrink-0 text-muted transition-transform group-open:rotate-180"
        />
      </summary>
      <p className="-mt-1 px-5 pb-3 text-sm text-muted sm:px-6 sm:ps-20" lang="en">
        {unit.description}
      </p>
      <ol className="divide-y divide-border border-t border-border">
        {unitLessons.map((lesson) => {
          const record = savedById.get(lesson.id);
          const completed = record?.status === "completed";
          const upNext = nextHere?.kind === "lesson" && nextHere.lesson.id === lesson.id;
          return (
            <RoadRow
              key={lesson.id}
              to={`/learn/${lesson.id}`}
              icon={contentIcon(lesson.icon)}
              title={<span lang="en">{lesson.title}</span>}
              completed={completed}
              upNext={upNext}
              detail={
                <>
                  <span>{translate("common.minutes", { n: lesson.minutes })}</span>
                  {completed ? (
                    <span className="text-success">
                      {"· "}
                      {translate("lesson.completed")}
                    </span>
                  ) : record ? (
                    <span className="text-accent">
                      {"· "}
                      {translate("lesson.inProgress")}
                    </span>
                  ) : null}
                </>
              }
            />
          );
        })}
        {story && (
          <RoadRow
            to={`/learn/${unit.id}/story`}
            icon={BookOpen}
            title={
              <Interpolate text={translate("today.story")} values={{ title: <span lang="en">{story}</span> }} />
            }
            completed={status.story}
            upNext={nextHere?.kind === "story"}
            detail={
              status.story ? (
                <span className="text-success">{translate("lesson.completed")}</span>
              ) : (
                <span>{translate("common.minutes", { n: 6 })}</span>
              )
            }
          />
        )}
        <RoadRow
          to={`/learn/${unit.id}/checkpoint`}
          icon={Flag}
          title={translate("learn.checkpoint")}
          completed={status.checkpoint}
          upNext={nextHere?.kind === "checkpoint"}
          detail={
            status.checkpoint ? (
              <span className="text-success">{translate("learn.checkpointPassed")}</span>
            ) : status.completed === 0 && !current ? (
              <span>{translate("learn.testOut")}</span>
            ) : (
              <span>{translate("common.minutes", { n: 10 })}</span>
            )
          }
        />
      </ol>
    </details>
  );
}

function RoadRow({
  to,
  icon: Icon,
  title,
  detail,
  completed,
  upNext,
}: {
  to: string;
  icon: LucideIcon;
  title: React.ReactNode;
  detail: React.ReactNode;
  completed: boolean;
  upNext: boolean;
}) {
  const translate = useTranslate();
  return (
    <li>
      <Link
        to={to}
        className={classes(
          "group/row flex items-center gap-4 px-5 py-3.5 transition-colors hover:bg-surface-2/60 sm:px-6",
          upNext && "bg-primary-soft/45",
        )}
      >
        <span
          aria-hidden={true}
          className={classes(
            "grid size-10 shrink-0 place-items-center rounded-full",
            completed
              ? "bg-success-soft text-success"
              : upNext
                ? "bg-primary text-on-primary"
                : "bg-surface-2 text-muted",
          )}
        >
          {completed ? <Check className="size-5" strokeWidth={2.6} /> : <Icon className="size-5" />}
        </span>
        <span className="min-w-0 flex-1">
          <span className="block leading-snug font-medium">{title}</span>
          <span className="mt-0.5 flex flex-wrap items-center gap-x-2 text-sm text-muted">
            {detail}
            {upNext && (
              <span className="font-medium text-primary-text">
                {"· "}
                {translate("learn.upNext")}
              </span>
            )}
          </span>
        </span>
        <ChevronRight
          className="size-5 shrink-0 text-muted opacity-60 transition-opacity group-hover/row:opacity-100 rtl:-scale-x-100"
          aria-hidden={true}
        />
      </Link>
    </li>
  );
}
