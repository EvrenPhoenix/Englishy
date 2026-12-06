import { Link } from "react-router";
import { usePageMeta } from "../lib/use-page-meta";
import { useTranslate } from "../i18n/provider";
import { LEVEL_LABELS } from "../../../shared/constants";
import { Check, Flame } from "lucide-react";
import { usePreferences } from "../components/PreferencesProvider";
import { PageHeader, Section, classes } from "../components/ui";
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
      label: "Lessons completed",
      value: course.completedCount,
      unit: `/ ${course.total}`,
    },
    { label: "Minutes learned", value: totalMinutes(activities), unit: "" },
    { label: "Words saved", value: vocab.length, unit: "" },
    { label: "Experience", value: totalXp(activities), unit: "XP" },
  ];
  const thisWeek: [string, string | number][] = [
    ["Minutes", week.minutes],
    ["Active days", `${week.days}/7`],
  ];
  if (prefs.streaksEnabled)
    thisWeek.push(["Day streak", currentStreak(activities)]);
  const levels = [
    ["pre-a1", course.preA1],
    ["a1", course.a1],
  ] as const;
  const row = "flex items-center gap-4 px-5 py-4";
  // What you have done, in four parts: this week, the course, your words and achievements. What to do next is on
  // Home and Practise.
  return (
    <div>
      <PageHeader title={translate("nav.progress")} />
      <dl className="grid grid-cols-2 gap-x-6 gap-y-7 sm:grid-cols-4">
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
        <Section title="This week" id="progress-week">
          <div className="card p-5 sm:p-6">
            <dl className="flex flex-wrap gap-x-10 gap-y-4">
              {thisWeek.map(([label, value]) => (
                <div key={label} className="flex flex-col-reverse gap-1">
                  <dt className="text-sm text-muted">{label}</dt>
                  <dd className="flex items-center gap-1.5 text-[1.35rem] leading-none font-semibold tabular-nums">
                    {label === "Day streak" && (
                      <Flame className="size-5 text-accent" aria-hidden />
                    )}
                    {value}
                  </dd>
                </div>
              ))}
            </dl>
            <div className="mt-6 border-t border-border pt-5">
              <h3 className="text-[0.95rem] font-medium">
                Minutes learned · last 14 days
              </h3>
              <div className="mt-1">
                <ActivityChart days={days} goal={prefs.dailyGoalMinutes} />
              </div>
            </div>
          </div>
        </Section>
        <Section
          title="Course"
          id="progress-course"
          action={
            <Link
              to="/learn"
              className="-me-2 inline-flex min-h-11 items-center rounded-lg px-2 text-sm text-primary-text hover:underline"
            >
              {translate("nav.learn")}
            </Link>
          }
        >
          <ul className="card divide-y divide-border overflow-hidden">
            {levels.map(([level, progress]) => (
              <li key={level} className={row}>
                <span className="min-w-0 flex-1">
                  <span className="block font-medium">
                    {LEVEL_LABELS[level].code}
                    {" · "}
                    {translate(`level.${level}`)}
                  </span>
                  <ProgressBar
                    value={progress.completed / progress.total}
                    label={`${LEVEL_LABELS[level].code}: ${progress.completed} of ${progress.total}`}
                    tone="success"
                    className="mt-2.5 h-1.5"
                  />
                </span>
                <span className="w-12 shrink-0 self-end text-end text-sm text-muted tabular-nums">
                  {progress.completed}/{progress.total}
                </span>
              </li>
            ))}
          </ul>
        </Section>
        <Section
          title="Words"
          id="progress-words"
          action={
            <Link
              to="/vocabulary"
              className="-me-2 inline-flex min-h-11 items-center rounded-lg px-2 text-sm text-primary-text hover:underline"
            >
              Open your notebook
            </Link>
          }
        >
          <div className="card p-5 sm:p-6">
            {vocab.length === 0 ? (
              <p className="text-muted">
                Save words from lessons and topics to see how well you know
                them.
              </p>
            ) : (
              <>
                <WordStageBar counts={mastery} />
                <p className="mt-4 text-sm text-muted">
                  A word is mastered when its next review is 21 or more days
                  away.
                </p>
              </>
            )}
          </div>
        </Section>
        <Section
          title="Achievements"
          id="progress-awards"
          action={
            <span className="text-sm text-muted tabular-nums">
              {earned}/{awards.length}
              {" earned"}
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
                      {award.title}
                      {award.earned && (
                        <span className="sr-only"> (earned)</span>
                      )}
                    </span>
                    <span className="block text-sm text-muted">
                      {award.description}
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
                        aria-label={`${award.progress.current} of ${award.progress.target}`}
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
