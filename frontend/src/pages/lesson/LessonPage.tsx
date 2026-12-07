import type { Lesson, VocabularyWord } from "../../data/types";
import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useParams } from "react-router";
import { CloudOff, Flame, RotateCcw } from "lucide-react";
import { useTranslate } from "../../i18n/provider";
import { usePreferences } from "../../components/PreferencesProvider";
import { Button } from "../../components/ui";
import { ProgressBar } from "../../components/ProgressIndicators";
import {
  ExerciseView,
  expectedAnswer,
  type ExerciseOutcome,
} from "../../components/ExerciseView";
import { usePageMeta } from "../../lib/use-page-meta";
import { useActiveTime } from "../../lib/use-active-time";
import { useUnit } from "../../lib/use-unit";
import { logActivity, recordResults } from "../../lib/activity";
import { findLesson, finishesLevel } from "../../lib/course";
import { addWordsToReview } from "../../lib/vocab";
import {
  PASS_SCORE,
  clearLessonDraft,
  completedIds,
  loadLessonDraft,
  markLessonStarted,
  moveUpAfter,
  recordLessonAttempt,
  saveLessonDraft,
} from "../../lib/lesson-progress";
import { type LessonOutcome } from "../../lib/storage-keys";
import { NotFound } from "../NotFound";
import { FocusBar } from "./FocusBar";
import { TeachCard } from "./TeachCard";
import { LessonComplete, type LessonSummary } from "./LessonComplete";
import { askingOrder, lessonSteps, type Step } from "./lesson-steps";

export function LessonPage() {
  const { lessonId = "" } = useParams();
  const summary = findLesson(lessonId);
  const { content, failed, retry } = useUnit(summary?.unitId);
  const lesson = content?.lessons.find((item) => item.id === lessonId);
  if (!summary) return <NotFound />;
  if (lesson && content)
    return <LessonRun key={lesson.id} lesson={lesson} words={content.words} />;
  return (
    <UnitLoading
      title={summary.title}
      failed={failed || (!!content && !lesson)}
      retry={retry}
    />
  );
}

/** While a unit downloads (usually a moment), or when it could not download. */
export function UnitLoading({
  title,
  failed,
  retry,
}: {
  title: string;
  failed: boolean;
  retry: () => void;
}) {
  const t = useTranslate();
  return (
    <div className="mx-auto max-w-2xl pt-6" role="status">
      <h1 className="text-[1.8rem] leading-tight font-semibold tracking-[-0.02em]">
        {title}
      </h1>
      {failed ? (
        <div className="mt-6">
          <p className="flex items-start gap-2 text-muted">
            <CloudOff className="mt-0.5 size-5 shrink-0" aria-hidden />
            {t("lesson.loadFailed")}
          </p>
          <div className="mt-5 flex flex-wrap gap-2">
            <Button icon={RotateCcw} onClick={retry}>
              {t("common.retry")}
            </Button>
            <Link
              to="/learn"
              className="inline-flex min-h-11 items-center rounded-full px-4 text-[0.95rem] font-medium hover:bg-surface-2"
            >
              {t("nav.learn")}
            </Link>
          </div>
        </div>
      ) : (
        <div className="mt-6 space-y-3" aria-label={t("app.loading")}>
          <div className="h-5 w-full animate-pulse rounded-full bg-surface-2" />
          <div className="h-5 w-5/6 animate-pulse rounded-full bg-surface-2" />
          <div className="h-5 w-2/3 animate-pulse rounded-full bg-surface-2" />
        </div>
      )}
    </div>
  );
}

/** Where a lesson opens: at the start, or (with a saved draft) at the card that teaches the first unanswered question. */
function startingPoint(lesson: Lesson, steps: Step[]) {
  const draft = loadLessonDraft(lesson);
  if (!draft) return { position: 0, outcomes: {} };
  const open = askingOrder(steps).find((exercise) => !draft.outcomes[exercise.id]);
  let position = open
    ? steps.findIndex(
        (step) => step.kind === "question" && step.exercise.id === open.id,
      )
    : steps.length - 1;
  while (position > 0 && steps[position].kind !== "card") position--;
  return { position: Math.max(0, position), outcomes: draft.outcomes };
}

/**
 * A lesson: each card, then its questions straight away, with feedback after every answer. Questions missed or
 * skipped come back at the end ("one more look") until they are answered right or skipped again. The score is the
 * share right first time; the lesson completes when at least 70% are right by the end.
 */
function LessonRun({
  lesson,
  words,
}: {
  lesson: Lesson;
  words: Map<string, VocabularyWord>;
}) {
  const t = useTranslate();
  const { prefs } = usePreferences();
  const activeTime = useActiveTime();
  const steps = useMemo(() => lessonSteps(lesson), [lesson]);
  const order = useMemo(() => askingOrder(steps), [steps]);
  const [start] = useState(() => startingPoint(lesson, steps));
  const [position, setPosition] = useState(start.position);
  const [outcomes, setOutcomes] =
    useState<Record<string, LessonOutcome>>(start.outcomes);
  // The "one more look" round: questions still to answer right, in order, and those answered right in it.
  const [again, setAgain] = useState<string[] | null>(null);
  const [fixed, setFixed] = useState<string[]>([]);
  const [round, setRound] = useState(0);
  const [lastAnswer, setLastAnswer] = useState<{ key: string; correct: boolean }>();
  const [streak, setStreak] = useState(0);
  const [summary, setSummary] = useState<LessonSummary | null>(null);
  const finished = useRef(false);
  const main = useRef<HTMLDivElement>(null);
  usePageMeta({
    title: lesson.title,
    description: lesson.objectives.join(". "),
    path: `/learn/${lesson.id}`,
  });
  useEffect(() => void markLessonStarted(lesson.id), [lesson.id]);
  // Each new screen starts at the top, and screen readers start reading it.
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
    main.current?.focus({ preventScroll: true });
  }, [position, round, summary]);

  const step = steps[position];
  const againId = again?.[0];
  const exercise = again
    ? order.find((item) => item.id === againId)
    : step?.kind === "question"
      ? step.exercise
      : undefined;
  const answerKey = exercise && `${exercise.id}:${again ? round : "first"}`;

  const save = (all: Record<string, LessonOutcome>) => {
    const open = order.findIndex((item) => !all[item.id]);
    saveLessonDraft(lesson, open < 0 ? order.length - 1 : open, all);
  };

  const finish = async (all: Record<string, LessonOutcome>, fixedIds: string[]) => {
    if (finished.current) return;
    finished.current = true;
    const total = order.length;
    const firstTry = order.filter((item) => all[item.id]?.correct).length;
    const score = total ? firstTry / total : 1;
    const completed = !total || (firstTry + fixedIds.length) / total >= PASS_SCORE;
    const seconds = Math.min(activeTime.take(), 3600);
    const lessonWords = (lesson.vocab ?? [])
      .map((id) => words.get(id))
      .filter((word) => !!word);
    let finishedLevel: LessonSummary["finishedLevel"];
    let movedUp = false;
    let added = 0;
    try {
      const before = await completedIds();
      await recordLessonAttempt(lesson.id, score, completed);
      // The lesson that finishes a level earns its certificate, and Pre-A1's moves the learner up to A1.
      const level = findLesson(lesson.id)?.level;
      if (completed && level && finishesLevel(level, before, new Set([...before, lesson.id]))) {
        finishedLevel = level;
        movedUp = await moveUpAfter(level);
      }
      await recordResults(
        order
          .filter((item) => all[item.id] && !all[item.id].skipped)
          .map((item) => ({
            lessonId: lesson.id,
            exerciseId: item.id,
            skill: lesson.skill,
            correct: all[item.id].correct,
            given: all[item.id].given?.slice(0, 200),
            expected: all[item.id].expected?.slice(0, 200),
          })),
      );
      await logActivity({
        type: "lesson",
        title: lesson.title,
        refId: lesson.id,
        durationSec: seconds,
        xp: firstTry * 2 + (completed ? 10 : 0),
        correct: firstTry,
        total,
      });
      // New words join the learner's review by themselves, first due tomorrow.
      if (completed) added = (await addWordsToReview(lessonWords, prefs.nativeLanguage)).length;
      clearLessonDraft(lesson);
    } catch (error) {
      // Saving can fail (storage full or blocked). The learner still sees how the lesson went instead of a page that
      // is stuck, and the lesson's draft stays to finish it again.
      console.error("Saving the lesson failed:", (error as Error)?.name);
    }
    setSummary({
      completed,
      firstTry,
      total,
      missed: total - firstTry,
      fixed: fixedIds.length,
      minutes: Math.max(1, Math.round(seconds / 60)),
      added,
      words: lessonWords,
      finishedLevel,
      movedUp,
    });
  };

  /** The next screen in the first round: the next card, or the next question not answered yet. */
  const next = (all: Record<string, LessonOutcome>) => {
    let at = position + 1;
    while (
      at < steps.length &&
      steps[at].kind === "question" &&
      all[(steps[at] as Extract<Step, { kind: "question" }>).exercise.id]
    )
      at++;
    if (at < steps.length) return setPosition(at);
    const missed = order.filter((item) => !all[item.id]?.correct).map((item) => item.id);
    if (!missed.length) return void finish(all, []);
    setAgain(missed);
    setRound((n) => n + 1);
  };

  const answered = (outcome: ExerciseOutcome) => {
    if (!exercise || !answerKey) return;
    setLastAnswer({ key: answerKey, correct: outcome.correct });
    if (again) {
      if (outcome.correct) setFixed((ids) => [...ids, exercise.id]);
      return;
    }
    setStreak((n) => (outcome.correct ? n + 1 : 0));
    const all = { ...outcomes, [exercise.id]: outcome };
    setOutcomes(all);
    save(all);
  };

  /** In the "one more look" round, a question answered right leaves; a wrong one goes to the back of the queue. */
  const nextAgain = (keep: boolean, fixedIds = fixed) => {
    if (!again) return;
    const rest = keep ? [...again.slice(1), again[0]] : again.slice(1);
    if (!rest.length) return void finish(outcomes, fixedIds);
    setAgain(rest);
    setRound((n) => n + 1);
  };

  const proceed = () => {
    if (again) nextAgain(lastAnswer?.key === answerKey && !lastAnswer?.correct);
    else next(outcomes);
  };

  const skip = () => {
    if (!exercise) return;
    if (again) return nextAgain(false);
    setStreak(0);
    const all = {
      ...outcomes,
      [exercise.id]: outcomes[exercise.id] ?? {
        correct: false,
        skipped: true,
        expected: expectedAnswer(exercise),
      },
    };
    setOutcomes(all);
    save(all);
    next(all);
  };

  const restart = () => {
    clearLessonDraft(lesson);
    finished.current = false;
    setOutcomes({});
    setAgain(null);
    setFixed([]);
    setStreak(0);
    setLastAnswer(undefined);
    setPosition(0);
    setSummary(null);
  };

  const result = lastAnswer?.key === answerKey ? lastAnswer : undefined;
  const note = !result ? undefined : result.correct ? (
    streak >= 3 && !again ? (
      <p className="animate-pop mt-2 inline-flex items-center gap-1.5 rounded-full bg-accent-soft px-3 py-1 text-sm font-semibold text-accent">
        <Flame className="size-4" aria-hidden />
        {t("lesson.inARow", { n: streak })}
      </p>
    ) : undefined
  ) : (
    <p className="mt-2 text-sm text-text/85">{t("lesson.comesBack")}</p>
  );
  const isLast = again
    ? again.length === 1 && !!result?.correct
    : position === steps.length - 1 &&
      order.every((item) => item.id === exercise?.id || outcomes[item.id]?.correct) &&
      !!result?.correct;

  return (
    <div className="mx-auto max-w-2xl">
      <FocusBar>
        {summary ? (
          <Link
            to="/learn"
            className="min-w-0 truncate rounded text-sm text-muted hover:text-text"
          >
            {t("nav.learn")}
            {" · "}
            <span lang="en">{lesson.title}</span>
          </Link>
        ) : (
          <>
            <ProgressBar
              value={again ? 1 : position / steps.length}
              label={t("lesson.progress")}
              className="h-2 flex-1"
              tone={again ? "accent" : "primary"}
            />
            {again && (
              <span className="shrink-0 text-sm text-muted tabular-nums">
                {t("lesson.toGo", { n: again.length })}
              </span>
            )}
          </>
        )}
      </FocusBar>
      <div ref={main} tabIndex={-1} className="outline-none">
        {summary ? (
          <LessonComplete lesson={lesson} summary={summary} onRestart={restart} />
        ) : exercise ? (
          <section aria-label={t("lesson.practice")} key={answerKey}>
            <p className="mb-2 text-sm font-medium text-primary-text" lang={again ? undefined : "en"}>
              {again ? t("lesson.oneMoreLook") : lesson.title}
            </p>
            <ExerciseView
              exercise={exercise}
              onAnswered={answered}
              onContinue={proceed}
              onSkip={skip}
              isLast={isLast}
              allowRetry={false}
              note={note}
            />
          </section>
        ) : step?.kind === "card" ? (
          <TeachCard
            key={position}
            lesson={lesson}
            card={step.card}
            number={step.number}
            cards={step.cards}
            onNext={() => next(outcomes)}
          />
        ) : null}
      </div>
    </div>
  );
}
