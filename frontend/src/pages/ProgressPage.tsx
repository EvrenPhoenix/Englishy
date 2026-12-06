import { Link } from "react-router";
import { usePageMeta } from "../lib/use-page-meta";
import { useTranslate } from "../i18n/provider";
import { LEVEL_LABELS } from "../../../shared/constants";
import {
  Activity,
  BookOpen,
  BookText,
  Check,
  ChevronRight,
  Compass,
  Flame,
  Layers,
  MessagesSquare,
  PenLine,
  Sparkles,
  Target,
  type LucideIcon,
} from "lucide-react";
import { usePreferences } from "../components/PreferencesProvider";
import { PageHeader, Section, classes } from "../components/ui";
import { WordStageBar } from "../components/WordStages";
import { activityLabels } from "../data/catalogues";
import { ActivityChart } from "../components/ActivityChart";
import { ProgressBar } from "../components/ProgressIndicators";
import { contentIcon } from "../components/content-icons";
import { units } from "../data/units";
import { achievementProgress } from "../data/achievement-progress";
import { lessonsForUnit, nextLesson } from "../lib/course";
import { useStoredValue } from "../lib/use-stored-value";
import { readProgressRecords, progressStores } from "../lib/database";
import {
  weekStats,
  dailyTotals,
  vocabCounts,
  revisionTopics,
  courseProgress,
  totalMinutes,
  totalXp,
  currentStreak,
  bestStreak,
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
  const { activities, lessons, vocab, results } = records;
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
  const revision = revisionTopics(results);
  const next = nextLesson(prefs.level, course.completed);
  const recent = [...activities]
    .sort((first, second) => second.at.localeCompare(first.at))
    .slice(0, 6);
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
  const thisWeek = [
    ["Minutes", week.minutes],
    ["Active days", `${week.days}/7`],
    ["Lessons", week.lessons],
    ["Reviews", week.reviews],
    ["Conversations", week.conversations],
    ["Writing", week.writing],
  ] as const;
  const row = "flex items-center gap-4 px-5 py-4";
  const tile =
    "grid size-11 shrink-0 place-items-center rounded-xl bg-surface-2 text-primary-text";
  return (
    <div>
      <PageHeader
        title={translate("nav.progress")}
        subtitle="Everything here comes from what you have done on this device. Nothing is estimated."
      />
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
      <div className="mt-14">
        <Section title="This week" id="progress-week">
          <div className="card p-5 sm:p-6">
            <dl className="grid grid-cols-3 gap-x-4 gap-y-5 sm:grid-cols-6">
              {thisWeek.map(([label, value]) => (
                <div key={label} className="flex flex-col-reverse gap-1">
                  <dt className="truncate text-sm text-muted">{label}</dt>
                  <dd className="text-[1.35rem] leading-none font-semibold tabular-nums">
                    {value}
                  </dd>
                </div>
              ))}
            </dl>
            {(week.previousMinutes > 0 || prefs.streaksEnabled) && (
              <p className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 text-[0.95rem] text-muted">
                {prefs.streaksEnabled && (
                  <span className="inline-flex items-center gap-2">
                    <Flame className="size-4.5 text-accent" aria-hidden />
                    <span>
                      <strong className="font-semibold text-text">
                        {currentStreak(activities)}
                      </strong>
                      {"-day streak · best "}
                      {bestStreak(activities)}
                    </span>
                  </span>
                )}
                {week.previousMinutes > 0 && (
                  <span>
                    {"Last week: "}
                    {week.previousMinutes}
                    {" minutes"}
                  </span>
                )}
              </p>
            )}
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
        <Section title="Up next" id="progress-next">
          {next || revision.length ? (
            <ul className="card divide-y divide-border overflow-hidden">
              {next && (
                <li>
                  <Link
                    to={`/learn/${next.id}`}
                    className={classes(row, "group hover:bg-surface-2/60")}
                  >
                    <span className={tile}>
                      {(() => {
                        const Icon = contentIcon(next.icon);
                        return <Icon className="size-5" aria-hidden />;
                      })()}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-sm text-muted">
                        Next lesson
                      </span>
                      <span className="block font-medium">{next.title}</span>
                    </span>
                    <ChevronRight
                      className="size-5 shrink-0 text-muted group-hover:text-text rtl:-scale-x-100"
                      aria-hidden
                    />
                  </Link>
                </li>
              )}
              {revision.map((topic) => (
                <li key={topic.lessonId}>
                  <Link
                    className={classes(row, "group hover:bg-surface-2/60")}
                    to={
                      topic.lessonId.startsWith("grammar:")
                        ? `/grammar/${topic.lessonId.slice(8)}`
                        : `/learn/${topic.lessonId}`
                    }
                  >
                    <span className={tile}>
                      <Target className="size-5" aria-hidden />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-sm text-muted">
                        {"Revise · "}
                        {Math.round(topic.accuracy * 100)}
                        {"% correct recently"}
                      </span>
                      <span className="block font-medium">{topic.title}</span>
                    </span>
                    <ChevronRight
                      className="size-5 shrink-0 text-muted group-hover:text-text rtl:-scale-x-100"
                      aria-hidden
                    />
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p className="tint p-5 text-muted">
              You have finished the course. Try conversation practice or writing
              feedback.
            </p>
          )}
          {revision.length === 0 && (
            <p className="mt-3 text-sm text-muted">
              Topics you find hard appear here when your recent accuracy is
              under 70%.
            </p>
          )}
        </Section>
        <Section
          title="Course"
          id="progress-course"
          action={
            <span className="text-sm text-muted tabular-nums">
              {"Pre-A1 "}
              {course.preA1.completed}/{course.preA1.total}
              {" · A1 "}
              {course.a1.completed}/{course.a1.total}
            </span>
          }
        >
          <ul className="card divide-y divide-border overflow-hidden">
            {units.map((unit) => {
              const unitLessons = lessonsForUnit(unit.id);
              const completed = unitLessons.filter((lesson) =>
                course.completed.has(lesson.id),
              ).length;
              return (
                <li key={unit.id} className={row}>
                  <span className="min-w-0 flex-1">
                    <span className="block text-sm text-muted">
                      {LEVEL_LABELS[unit.level].code}
                    </span>
                    <span className="block truncate font-medium">
                      {unit.title}
                    </span>
                  </span>
                  <ProgressBar
                    value={completed / unitLessons.length}
                    label={`${unit.title}: ${completed} of ${unitLessons.length}`}
                    tone="success"
                    className="w-20 shrink-0 sm:w-40"
                  />
                  <span className="w-10 shrink-0 text-end text-sm text-muted tabular-nums">
                    {completed}/{unitLessons.length}
                  </span>
                </li>
              );
            })}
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
              <WordStageBar counts={mastery} />
            )}
            <p className="mt-4 text-sm text-muted">
              A word is mastered when its next review is 21 or more days away.
            </p>
          </div>
        </Section>
        <Section title={translate("dashboard.recent")} id="progress-recent">
          {recent.length ? (
            <ul className="card divide-y divide-border overflow-hidden">
              {recent.map((activity) => {
                const Icon = activityIcons[activity.type] ?? Activity;
                return (
                  <li key={activity.id} className={row}>
                    <span className={tile}>
                      <Icon className="size-5" aria-hidden />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate font-medium">
                        {activity.title}
                      </span>
                      <span className="block text-sm text-muted">
                        {activityLabels[
                          activity.type as keyof typeof activityLabels
                        ] ?? activity.type}
                        {" · "}
                        {new Date(activity.at).toLocaleDateString(undefined, {
                          weekday: "short",
                          day: "numeric",
                          month: "short",
                        })}
                        {activity.total
                          ? ` · ${activity.correct ?? 0}/${activity.total}`
                          : ""}
                      </span>
                    </span>
                    {activity.xp > 0 && (
                      <span className="shrink-0 text-sm text-muted tabular-nums">
                        {"+"}
                        {activity.xp}
                        {" XP"}
                      </span>
                    )}
                  </li>
                );
              })}
            </ul>
          ) : (
            <p className="tint p-5 text-muted">
              {translate("dashboard.noActivity")}
            </p>
          )}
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
          <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {awards.map((award) => {
              const Icon = contentIcon(award.icon);
              return (
                <li
                  key={award.id}
                  className={classes(
                    "flex gap-4 rounded-[1.25rem] p-4",
                    award.earned ? "bg-accent-soft" : "card",
                  )}
                >
                  <span
                    className={classes(
                      "grid size-10 shrink-0 place-items-center rounded-xl",
                      award.earned
                        ? "bg-surface text-accent"
                        : "bg-surface-2 text-muted",
                    )}
                  >
                    <Icon className="size-5" aria-hidden />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="font-medium">
                      {award.title}
                      {award.earned && (
                        <span className="sr-only"> (earned)</span>
                      )}
                    </p>
                    <p className="text-sm text-muted">{award.description}</p>
                    {award.earned ? (
                      <p className="mt-2 inline-flex items-center gap-1.5 text-sm font-medium text-accent">
                        <Check className="size-4" aria-hidden />
                        Earned
                      </p>
                    ) : (
                      award.progress && (
                        <div className="mt-2.5 flex items-center gap-3">
                          <ProgressBar
                            value={
                              award.progress.current / award.progress.target
                            }
                            label={`${award.title}: ${award.progress.current} of ${award.progress.target}`}
                            className="h-1.5 flex-1"
                          />
                          <span className="text-sm text-muted tabular-nums">
                            {award.progress.current}/{award.progress.target}
                          </span>
                        </div>
                      )
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        </Section>
      </div>
    </div>
  );
}

const activityIcons: Record<string, LucideIcon> = {
  lesson: BookOpen,
  review: Layers,
  flashcards: Layers,
  grammar: BookText,
  conversation: MessagesSquare,
  tutor: Sparkles,
  writing: PenLine,
  placement: Compass,
};
