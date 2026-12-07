import type { CourseLevel, Lesson, VocabularyWord } from "../../data/types";
import { Link } from "react-router";
import {
  ArrowRight,
  Award,
  Check,
  ChevronRight,
  Clock,
  Library,
  RotateCcw,
  Target,
  Trophy,
} from "lucide-react";
import { LEVEL_LABELS } from "../../../../shared/constants";
import { useTranslate } from "../../i18n/provider";
import { Interpolate } from "../../components/Interpolate";
import { usePreferences } from "../../components/PreferencesProvider";
import { ButtonLink, Button, classes } from "../../components/ui";
import { ProgressRing } from "../../components/ProgressIndicators";
import { RichText } from "../../components/RichText";
import { useTodayPlan } from "../../lib/use-today-plan";
import { stopPath } from "../../lib/course";
import { Confetti } from "./Confetti";
import { usePlanLabels } from "../../lib/plan-labels";

export interface LessonSummary {
  completed: boolean;
  /** Questions right first time, out of `total`. */
  firstTry: number;
  total: number;
  /** Questions missed first time, and how many of them were right on "one more look". */
  missed: number;
  fixed: number;
  minutes: number;
  /** Words added to the learner's review. */
  added: number;
  words: VocabularyWord[];
  /** The level this lesson finished, if it was the last one left, and whether the learner moved up to A1. */
  finishedLevel?: CourseLevel;
  movedUp?: boolean;
}

/** The end of a level: its certificate to open and, when the learner moved up, their new level. */
export function LevelFinished({ level, movedUp }: { level: CourseLevel; movedUp: boolean }) {
  const t = useTranslate();
  const code = LEVEL_LABELS[level].code;
  return (
    <Link
      to={`/progress/certificate/${level}`}
      className="animate-fade-up flex items-center gap-4 rounded-[1.25rem] bg-accent-soft px-5 py-4 text-start"
    >
      <Award className="size-7 shrink-0 text-accent" aria-hidden />
      <span className="min-w-0 flex-1">
        <span className="block font-semibold">{t("progress.levelComplete", { level: code })}</span>
        {movedUp && <span className="block text-sm">{t("lesson.levelUp", { level: LEVEL_LABELS.a1.code })}</span>}
        <span className="block text-sm text-muted">{t("progress.certificateReady", { level: code })}</span>
      </span>
      <ChevronRight className="size-4.5 shrink-0 text-muted rtl:-scale-x-100" aria-hidden />
    </Link>
  );
}

/** The end of a lesson: what the learner can do now, three numbers, and the next step of today's plan. */
export function LessonComplete({
  lesson,
  summary,
  onRestart,
}: {
  lesson: Lesson;
  summary: LessonSummary;
  onRestart: () => void;
}) {
  const t = useTranslate();
  const { prefs } = usePreferences();
  const today = useTodayPlan();
  const labels = usePlanLabels();
  const plan = today?.plan;
  const { completed } = summary;
  const translation = (word: VocabularyWord) =>
    prefs.nativeLanguage !== "en" && prefs.nativeLanguage !== "other"
      ? word.translations[prefs.nativeLanguage]
      : undefined;
  // The button leads on through today's plan, then along the road.
  const nextStep = plan?.next;
  const road = plan?.road;
  return (
    <section aria-labelledby="summary-title" className="space-y-10 pb-6">
      {completed && <Confetti />}
      <div className="animate-fade-up pt-2 text-center">
        <span
          className={classes(
            "mx-auto grid size-20 place-items-center rounded-full",
            completed ? "bg-success-soft text-success" : "bg-accent-soft text-accent",
          )}
          aria-hidden
        >
          {completed ? <Trophy className="size-9" /> : <RotateCcw className="size-8" />}
        </span>
        <h1
          id="summary-title"
          className="mt-6 text-[2rem] leading-tight font-semibold tracking-[-0.02em]"
        >
          {t(completed ? "lesson.complete" : "lesson.practised")}
        </h1>
        {completed && lesson.canDo ? (
          <p className="mx-auto mt-3 max-w-md text-balance">
            <span className="block text-sm font-medium text-muted">
              {t("lesson.youCanNow")}
            </span>
            <span className="mt-0.5 block text-[1.3rem] leading-snug font-semibold text-primary-text" lang="en">
              {lesson.canDo}
            </span>
          </p>
        ) : (
          !completed && (
            <p className="mx-auto mt-3 max-w-md text-muted">{t("lesson.completeRule")}</p>
          )
        )}
      </div>
      {completed && summary.finishedLevel && (
        <LevelFinished level={summary.finishedLevel} movedUp={!!summary.movedUp} />
      )}
      <ul className="grid grid-cols-3 gap-2 text-center sm:gap-3">
        <Stat icon={Clock} value={t("common.minutes", { n: summary.minutes })} />
        <Stat
          icon={Target}
          value={`${summary.firstTry}/${summary.total}`}
          label={t("lesson.rightFirstTime")}
        />
        <Stat
          icon={Check}
          value={`+${summary.added}`}
          label={t("lesson.wordsAdded")}
        />
      </ul>
      {summary.missed > 0 && summary.fixed === summary.missed && (
        <p className="-mt-4 text-center text-sm text-muted">{t("lesson.allFixed")}</p>
      )}
      {plan && (
        <div className="card flex items-center gap-4 p-5">
          <ProgressRing
            value={plan.steps.length ? plan.done / plan.steps.length : 1}
            size={58}
            stroke={6}
            label={t("today.stepsDone", { done: plan.done, total: plan.steps.length })}
          >
            {plan.done}
            {"/"}
            {plan.steps.length}
          </ProgressRing>
          <div className="min-w-0 flex-1">
            <p className="text-sm text-muted">{t("today.plan")}</p>
            <p className="font-semibold">
              {nextStep ? labels.title(nextStep) : t("today.allDone")}
            </p>
          </div>
        </div>
      )}
      <div className="flex flex-col items-stretch gap-2 sm:flex-row sm:justify-center">
        {!completed ? (
          <Button size="lg" icon={RotateCcw} onClick={onRestart}>
            {t("lesson.retry")}
          </Button>
        ) : nextStep ? (
          <ButtonLink to={nextStep.to} size="lg" iconEnd={ArrowRight}>
            <span>
              <Interpolate text={t("today.nextLine")} values={{ title: labels.short(nextStep) }} />
            </span>
          </ButtonLink>
        ) : road ? (
          <ButtonLink to={stopPath(road)} size="lg" iconEnd={ArrowRight}>
            {t("today.keepGoing")}
          </ButtonLink>
        ) : null}
        {completed ? (
          <Button variant="secondary" size="lg" icon={RotateCcw} onClick={onRestart}>
            {t("lesson.retry")}
          </Button>
        ) : (
          <ButtonLink to="/learn" variant="secondary" size="lg">
            {t("nav.learn")}
          </ButtonLink>
        )}
      </div>
      <div>
        <h2 className="mb-3 text-[1.2rem] font-semibold tracking-[-0.01em]">
          {t("lesson.review")}
        </h2>
        <ul className="space-y-2">
          {lesson.review.map((point) => (
            <li key={point} className="flex gap-2">
              <Check className="mt-1 size-4 shrink-0 text-success" aria-hidden />
              <RichText text={point} />
            </li>
          ))}
        </ul>
        {lesson.grammarTopic && (
          <ButtonLink
            to={`/grammar/${lesson.grammarTopic}`}
            variant="soft"
            size="sm"
            icon={Library}
            className="mt-4"
          >
            {t("lesson.grammarMore")}
          </ButtonLink>
        )}
      </div>
      {summary.words.length > 0 && (
        <div>
          <h2 className="mb-3 text-[1.2rem] font-semibold tracking-[-0.01em]">
            {t("lesson.words")}
          </h2>
          <ul className="flex flex-wrap gap-2">
            {summary.words.map((word) => {
              const native = translation(word);
              return (
                <li
                  key={word.id}
                  className="rounded-full bg-surface-2 px-3.5 py-1.5 text-sm"
                  title={word.definition}
                >
                  <span className="font-medium" lang="en">
                    {word.word}
                  </span>
                  {native && (
                    <span className="text-muted" lang={prefs.nativeLanguage}>
                      {" · "}
                      {native}
                    </span>
                  )}
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </section>
  );
}

function Stat({
  icon: Icon,
  value,
  label,
}: {
  icon: typeof Clock;
  value: string;
  label?: string;
}) {
  return (
    <li className="rounded-2xl bg-surface-2 px-2 py-4">
      <Icon className="mx-auto size-5 text-primary-text" aria-hidden />
      <p className="mt-1.5 text-[1.25rem] font-semibold tabular-nums">{value}</p>
      {label && <p className="text-xs leading-snug text-muted">{label}</p>}
    </li>
  );
}
