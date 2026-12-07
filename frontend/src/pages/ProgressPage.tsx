import { Link } from "react-router";
import { usePageMeta } from "../lib/use-page-meta";
import { useTranslate } from "../i18n/provider";
import { LEVEL_LABELS } from "../../../shared/constants";
import { Award, Check, ChevronRight, Flame } from "lucide-react";
import { usePreferences } from "../components/PreferencesProvider";
import { PageHeader, Section, classes } from "../components/ui";
import { levelComplete, unitStatus, unitsForLevel } from "../lib/course";
import { tomorrow } from "../lib/vocab";
import { availableLevels } from "../data/course-metadata";
import { WordStageBar } from "../components/WordStages";
import { ActivityChart } from "../components/ActivityChart";
import { ProgressBar } from "../components/ProgressIndicators";
import { contentIcon } from "../components/content-icons";
import { achievementProgress } from "../data/achievement-progress";
import { useStoredValue } from "../lib/use-stored-value";
import { readProgressRecords, progressStores } from "../lib/database";
import {
  weekStats,
  dailyTotals,
  vocabCounts,
  courseProgress,
  totalMinutes,
  totalXp,
  currentStreak,
} from "../lib/progress-stats";
export function ProgressPage() {
  const translate = useTranslate();
  const { prefs } = usePreferences();
  usePageMeta({
    title: translate("nav.progress"),
    noindex: true,
  });
  const records = useStoredValue(
    progressStores,
    readProgressRecords,
    undefined,
  );
  if (!records)
    return (
      <div
        className="animate-pulse rounded-2xl bg-surface-2 h-96 w-full"
        aria-hidden
      />
    );
  const { activities, lessons, vocab } = records;
  const course = courseProgress(lessons);
  const week = weekStats(activities);
  const days = dailyTotals(activities, 14);
  const mastery = vocabCounts(vocab);
  const awards = achievementProgress({
    activities,
    lessons,
    vocab,
    streaksEnabled: prefs.streaksEnabled,
  });
  const earned = awards.filter((award) => award.earned).length;
  const stats = [
    {
      label: translate("progress.lessonsCompleted"),
      value: course.completedCount,
      unit: `/ ${course.total}`,
    },
    {
      label: translate("progress.minutesLearned"),
      value: totalMinutes(activities),
      unit: "",
    },
    { label: translate("progress.wordsSaved"), value: vocab.length, unit: "" },
    {
      label: translate("progress.experience"),
      value: totalXp(activities),
      unit: "XP",
    },
  ];
  // Label, value, and whether it is the streak (shown with a flame).
  const thisWeek: [string, string | number, boolean][] = [
    [translate("chart.minutes"), week.minutes, false],
    [translate("progress.activeDays"), `${week.days}/7`, false],
  ];
  if (prefs.streaksEnabled)
    thisWeek.push([
      translate("progress.dayStreak"),
      currentStreak(activities),
      true,
    ]);
  const row = "flex items-center gap-4 px-5 py-4";
  // What you can do, then what you have done: this week, your words and achievements. What to do next is on Home.
  return (
    <div>
      <PageHeader title={translate("nav.progress")} />
      <CanDo lessons={lessons} vocab={vocab} />
      <dl className="mt-12 grid grid-cols-2 gap-x-6 gap-y-7 sm:grid-cols-4">
        {stats.map((stat) => (
          <div key={stat.label} className="flex flex-col-reverse gap-2">
            <dt className="text-[0.95rem] text-muted">{stat.label}</dt>
            <dd className="text-[2rem] leading-none font-semibold tracking-[-0.02em] tabular-nums">
              {stat.value}
              {stat.unit && (
                <span className="ms-1.5 text-base font-normal tracking-normal text-muted">
                  {stat.unit}
                </span>
              )}
            </dd>
          </div>
        ))}
      </dl>
      <div className="mt-12">
        <Section title={translate("progress.thisWeek")} id="progress-week">
          <div className="card p-5 sm:p-6">
            <dl className="flex flex-wrap gap-x-10 gap-y-4">
              {thisWeek.map(([label, value, streak]) => (
                <div key={label} className="flex flex-col-reverse gap-1">
                  <dt className="text-sm text-muted">{label}</dt>
                  <dd className="flex items-center gap-1.5 text-[1.35rem] leading-none font-semibold tabular-nums">
                    {streak && (
                      <Flame className="size-5 text-accent" aria-hidden />
                    )}
                    {value}
                  </dd>
                </div>
              ))}
            </dl>
            <div className="mt-6 border-t border-border pt-5">
              <h3 className="text-[0.95rem] font-medium">
                {translate("progress.last14")}
              </h3>
              <div className="mt-1">
                <ActivityChart days={days} goal={prefs.dailyGoalMinutes} />
              </div>
            </div>
          </div>
        </Section>
        <Section
          title={translate("progress.words")}
          id="progress-words"
          action={
            <Link
              to="/vocabulary"
              className="-me-2 inline-flex min-h-11 items-center rounded-lg px-2 text-sm text-primary-text hover:underline"
            >
              {translate("progress.openNotebook")}
            </Link>
          }
        >
          <div className="card p-5 sm:p-6">
            {vocab.length === 0 ? (
              <p className="text-muted">{translate("progress.wordsEmpty")}</p>
            ) : (
              <>
                <WordStageBar counts={mastery} />
                <p className="mt-4 text-sm text-muted">
                  {translate("progress.masteredRule")}
                </p>
              </>
            )}
          </div>
        </Section>
        <Section
          title={translate("dashboard.achievements")}
          id="progress-awards"
          action={
            <span className="text-sm text-muted tabular-nums">
              {translate("progress.earnedCount", {
                n: earned,
                total: awards.length,
              })}
            </span>
          }
        >
          <ul className="card divide-y divide-border overflow-hidden">
            {awards.map((award) => {
              const Icon = contentIcon(award.icon);
              return (
                <li key={award.id} className={row}>
                  <span
                    className={classes(
                      "grid size-10 shrink-0 place-items-center rounded-xl",
                      award.earned
                        ? "bg-accent-soft text-accent"
                        : "bg-surface-2 text-muted",
                    )}
                    aria-hidden
                  >
                    <Icon className="size-5" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block font-medium">
                      {translate(`badge.${award.id}` as const)}
                      {award.earned && (
                        <span className="sr-only">
                          {" "}
                          {translate("progress.earned")}
                        </span>
                      )}
                    </span>
                    <span className="block text-sm text-muted">
                      {translate(`badge.${award.id}.about` as const)}
                    </span>
                  </span>
                  {award.earned ? (
                    <Check
                      className="size-5 shrink-0 text-accent"
                      aria-hidden
                    />
                  ) : (
                    award.progress && (
                      <span
                        className="shrink-0 text-sm text-muted tabular-nums"
                        aria-label={translate("lesson.cardOf", {
                          current: award.progress.current,
                          total: award.progress.target,
                        })}
                      >
                        {award.progress.current}/{award.progress.target}
                      </span>
                    )
                  )}
                </li>
              );
            })}
          </ul>
        </Section>
      </div>
    </div>
  );
}

/** Progress as things the learner can do: each unit's goal, done, in progress or still ahead. */
function CanDo({
  lessons,
  vocab,
}: {
  lessons: { lessonId: string; status: string }[];
  vocab: { srs: { due: string } }[];
}) {
  const translate = useTranslate();
  const done = new Set(
    lessons.filter((row) => row.status === "completed").map((row) => row.lessonId),
  );
  // Words to review now, counted as Today counts them; when there are none, those due by the end of tomorrow.
  const now = Date.now();
  const dueNow = vocab.filter((word) => new Date(word.srs.due).getTime() <= now).length;
  const dayAfterTomorrow = tomorrow(tomorrow()).getTime();
  const dueSoon = vocab.filter((word) => new Date(word.srs.due).getTime() < dayAfterTomorrow).length;
  const levelLine = availableLevels
    .map((level) => {
      const units = unitsForLevel(level);
      const started = units.some((unit) => unitStatus(unit.id, done).completed > 0);
      const code = LEVEL_LABELS[level].code;
      return levelComplete(level, done)
        ? translate("progress.levelComplete", { level: code })
        : started
          ? translate("progress.levelInProgress", { level: code })
          : null;
    })
    .filter(Boolean)
    .join(" · ");
  // The certificate to show: the highest level finished, else the level being worked on.
  const finished = availableLevels.filter((level) => levelComplete(level, done));
  const working = availableLevels.find((level) => !levelComplete(level, done));
  return (
    <section aria-labelledby="progress-can-do">
      <h2 id="progress-can-do" className="text-[1.35rem] font-semibold tracking-[-0.01em]">
        {translate("progress.canDo")}
      </h2>
      {levelLine && <p className="mt-1 text-muted">{levelLine}</p>}
      <ul className="card mt-4 divide-y divide-border overflow-hidden">
        {availableLevels.flatMap((level) =>
          unitsForLevel(level).map((unit) => {
            const status = unitStatus(unit.id, done);
            return (
              <li key={unit.id}>
                <Link
                  to={`/learn#${unit.id}`}
                  className="flex items-center gap-3.5 px-5 py-3.5 hover:bg-surface-2/60"
                >
                  <span
                    aria-hidden
                    className={classes(
                      "grid size-8 shrink-0 place-items-center rounded-full",
                      status.finished
                        ? "bg-success-soft text-success"
                        : status.completed
                          ? "bg-primary-soft text-primary-text"
                          : "bg-surface-2 text-muted",
                    )}
                  >
                    {status.finished ? (
                      <Check className="size-4.5" strokeWidth={2.6} />
                    ) : (
                      <span className="size-2 rounded-full bg-current" />
                    )}
                  </span>
                  <span
                    className={classes(
                      "min-w-0 flex-1 leading-snug",
                      status.finished ? "font-medium" : !status.completed && "text-muted",
                    )}
                  >
                    <span lang="en">{unit.canDo}</span>
                  </span>
                  {!status.finished && status.completed > 0 && (
                    <span className="shrink-0 text-sm text-muted tabular-nums">
                      {status.completed}/{status.lessons}
                    </span>
                  )}
                </Link>
              </li>
            );
          }),
        )}
      </ul>
      <p className="mt-3 px-1 text-sm text-muted">
        {translate("progress.wordsLearned", { n: vocab.length })}
        {" · "}
        {dueNow
          ? translate("progress.reviewToday", { n: dueNow })
          : translate("progress.reviewTomorrow", { n: dueSoon })}
      </p>
      <div className="mt-4 space-y-2">
        {finished.map((level) => (
          <Link
            key={level}
            to={`/progress/certificate/${level}`}
            className="group flex items-center gap-4 rounded-[1.25rem] bg-accent-soft px-5 py-4"
          >
            <Award className="size-6 shrink-0 text-accent" aria-hidden />
            <span className="min-w-0 flex-1 font-medium">
              {translate("progress.certificateReady", { level: LEVEL_LABELS[level].code })}
            </span>
            <ChevronRight className="size-4.5 shrink-0 text-muted rtl:-scale-x-100" aria-hidden />
          </Link>
        ))}
        {working && (
          <p className="flex items-center gap-4 rounded-[1.25rem] px-5 py-4 text-sm text-muted ring-1 ring-border">
            <Award className="size-6 shrink-0" aria-hidden />
            {translate("progress.certificateHint", { level: LEVEL_LABELS[working].code })}
          </p>
        )}
      </div>
    </section>
  );
}
