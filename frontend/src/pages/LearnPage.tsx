import * as React from "react";
import { Link, useLocation } from "react-router";
import { usePageMeta } from "../lib/use-page-meta";
import { sitePages } from "../data/page-meta";
import { useTranslate } from "../i18n/provider";
import { Check, ChevronDown, ChevronRight, Lock } from "lucide-react";
import { LEVELS, LEVEL_LABELS, type Level } from "../../../shared/constants";
import { usePreferences } from "../components/PreferencesProvider";
import { classes, PageHeader, ButtonLink } from "../components/ui";
import { ProgressBar } from "../components/ProgressIndicators";
import { contentIcon } from "../components/content-icons";
import { useStoredValue } from "../lib/use-stored-value";
import { learnerDatabase } from "../lib/storage-keys";
import { readLessonProgress } from "../lib/database";
import { availableLevels, levelDescriptions } from "../data/course-metadata";
import {
  lessonsForUnit,
  lessonsForLevel,
  unitsForLevel,
  nextLesson,
} from "../lib/course";
import { units } from "../data/units";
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
  const initialLevel =
    linkedLevelOnEntry ??
    (availableLevels.some((option) => option === prefs.level)
      ? prefs.level
      : "a1");
  const [selectedLevel, setLevel] = React.useState<Level | null>(null);
  const level = selectedLevel ?? initialLevel;
  const savedById = new Map(
    (savedLessons ?? []).map((record) => [record.lessonId, record]),
  );
  const completedIds = new Set(
    (savedLessons ?? [])
      .filter((record) => record.status === "completed")
      .map((record) => record.lessonId),
  );
  const next = nextLesson(prefs.level, completedIds);
  const available = availableLevels.some((option) => option === level);
  const levelLessons = lessonsForLevel(level);
  const completedCount = levelLessons.filter((lesson) =>
    completedIds.has(lesson.id),
  ).length;
  React.useEffect(() => {
    savedLessons &&
      linkedUnit &&
      document.getElementById(linkedUnit.id)?.scrollIntoView({
        block: "start",
      });
  }, [savedLessons, linkedUnit]);
  // One unit open at a time: the one linked to, else the one with the next lesson, else the first unfinished one.
  const levelUnits = unitsForLevel(level);
  const openUnit =
    linkedUnit?.id ??
    levelUnits.find((unit) => unit.id === next?.unitId)?.id ??
    levelUnits.find((unit) =>
      lessonsForUnit(unit.id).some((lesson) => !completedIds.has(lesson.id)),
    )?.id ??
    levelUnits[0]?.id;
  return (
    <div>
      <PageHeader
        title={translate("nav.learn")}
        subtitle={translate("learn.subtitle")}
      />
      <div
        role="group"
        aria-label="Levels"
        className="relative -mx-1 mb-8 flex gap-1 overflow-x-auto px-1 pb-1"
      >
        {LEVELS.map((option) => {
          const inCourse = availableLevels.some((item) => item === option);
          return (
            <button
              key={option}
              type="button"
              aria-pressed={level === option}
              onClick={() => setLevel(option)}
              className={classes(
                "flex h-10 shrink-0 items-center gap-1.5 rounded-full px-4 text-sm font-medium transition-colors",
                level === option
                  ? "bg-surface text-text shadow-[0_1px_3px_#1a1c1b1f]"
                  : "text-muted hover:bg-surface-2 hover:text-text",
              )}
            >
              {!inCourse && <Lock className="size-3.5" aria-hidden={true} />}
              {LEVEL_LABELS[option].code}
              {!inCourse && (
                <span className="sr-only">
                  {" ("}
                  {translate("lesson.locked")})
                </span>
              )}
            </button>
          );
        })}
      </div>
      <div className="mb-8">
        <h2 className="text-[1.2rem] font-semibold tracking-[-0.01em]">
          {LEVEL_LABELS[level].code}
          {" · "}
          {translate(`level.${level}`)}
        </h2>
        <p className="mt-1 text-muted">{levelDescriptions[level]}</p>
        {available && (
          <div className="mt-4 flex max-w-md items-center gap-3">
            <ProgressBar
              value={
                levelLessons.length ? completedCount / levelLessons.length : 0
              }
              label={`${completedCount} of ${levelLessons.length}`}
              className="h-1.5 flex-1"
            />
            <span className="shrink-0 text-sm text-muted tabular-nums">
              {completedCount}/{levelLessons.length}
            </span>
          </div>
        )}
      </div>
      {available ? (
        <div className="space-y-3">
          {levelUnits.map((unit) => {
            const unitLessons = lessonsForUnit(unit.id);
            const unitCompleted = unitLessons.filter((lesson) =>
              completedIds.has(lesson.id),
            ).length;
            const unitNumber = units.indexOf(unit) + 1;
            const finished = unitCompleted === unitLessons.length;
            return (
              <details
                key={`${level}:${unit.id}:${openUnit === unit.id}`}
                id={unit.id}
                open={openUnit === unit.id}
                className="group card scroll-mt-24 overflow-hidden"
              >
                <summary className="flex cursor-pointer list-none items-center gap-4 px-5 py-4 hover:bg-surface-2/60 sm:px-6 [&::-webkit-details-marker]:hidden">
                  <span
                    aria-hidden
                    className={classes(
                      "grid size-10 shrink-0 place-items-center rounded-full text-sm font-semibold tabular-nums",
                      finished
                        ? "bg-success-soft text-success"
                        : "bg-surface-2 text-muted",
                    )}
                  >
                    {finished ? (
                      <Check className="size-5" strokeWidth={2.6} />
                    ) : (
                      unitNumber
                    )}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-sm text-muted">
                      {translate("learn.unit", { n: unitNumber })}
                    </span>
                    <span className="block font-semibold tracking-[-0.01em]">
                      {unit.title}
                    </span>
                  </span>
                  <span className="shrink-0 text-sm text-muted tabular-nums">
                    {unitCompleted}/{unitLessons.length}
                  </span>
                  <ChevronDown
                    aria-hidden
                    className="size-5 shrink-0 text-muted transition-transform group-open:rotate-180"
                  />
                </summary>
                <p className="-mt-1 px-5 pb-3 text-sm text-muted sm:px-6 sm:ps-20">
                  {unit.description}
                </p>
                <ol className="divide-y divide-border border-t border-border">
                  {unitLessons.map((lesson) => {
                    const record = savedById.get(lesson.id);
                    const Icon = contentIcon(lesson.icon);
                    const completed = record?.status === "completed";
                    const upNext = next?.id === lesson.id;
                    return (
                      <li key={lesson.id}>
                        <Link
                          to={`/learn/${lesson.id}`}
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
                            {completed ? (
                              <Check className="size-5" strokeWidth={2.6} />
                            ) : (
                              <Icon className="size-5" />
                            )}
                          </span>
                          <span className="min-w-0 flex-1">
                            <span className="block leading-snug font-medium">
                              {lesson.title}
                            </span>
                            <span className="mt-0.5 flex flex-wrap items-center gap-x-2 text-sm text-muted">
                              <span>
                                {translate("common.minutes", {
                                  n: lesson.minutes,
                                })}
                              </span>
                              {completed ? (
                                <span className="text-success">
                                  {"· "}
                                  {translate("lesson.completed")}
                                  {" · "}
                                  {Math.round(record.bestScore * 100)}%
                                </span>
                              ) : record ? (
                                <span className="text-accent">
                                  {"· "}
                                  {translate("lesson.inProgress")}
                                </span>
                              ) : null}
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
                  })}
                </ol>
              </details>
            );
          })}
        </div>
      ) : (
        <div className="tint p-6 sm:p-8">
          <p className="flex items-center gap-2 font-semibold">
            <Lock className="size-4.5 text-muted" aria-hidden={true} />
            {LEVEL_LABELS[level].code}
            {" · "}
            {translate("learn.planned")}
          </p>
          <p className="mt-2 max-w-2xl text-muted">
            This release includes a complete Pre-A1 and A1 course. Higher levels
            are planned. Meanwhile, you can practise at your level with the AI
            tutor, conversation scenarios (several are written for A2 and B1),
            the writing assistant and the grammar library.
          </p>
          <div className="mt-5 flex flex-wrap gap-2">
            <ButtonLink to="/conversation">Conversation practice</ButtonLink>
            <ButtonLink to="/grammar" variant="secondary">
              Grammar library
            </ButtonLink>
          </div>
        </div>
      )}
    </div>
  );
}
