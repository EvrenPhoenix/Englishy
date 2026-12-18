import type { Exercise, Lesson, Unit, VocabularyWord } from "../../data/types";
import { useMemo, useRef, useState } from "react";
import { useParams } from "react-router";
import { ArrowRight, Flag, RotateCcw, Trophy } from "lucide-react";
import { useTranslate } from "../../i18n/provider";
import { Interpolate } from "../../components/Interpolate";
import { usePreferences } from "../../components/PreferencesProvider";
import { Button, ButtonLink } from "../../components/ui";
import { usePageMeta } from "../../lib/use-page-meta";
import { useActiveTime } from "../../lib/use-active-time";
import { useUnit } from "../../lib/use-unit";
import { logActivity, recordResults } from "../../lib/activity";
import { completeLesson, moveUpAfter, recordLessonAttempt } from "../../lib/lesson-progress";
import { readLessonProgress } from "../../lib/database";
import { checkpointKey, findUnit, finishesLevel, lessonAfter, lessonsForUnit, unitNumber } from "../../lib/course";
import { addWordsToReview, tomorrow } from "../../lib/vocab";
import { seedFromId, seededShuffle } from "../../lib/validate";
import type { LessonOutcome } from "../../lib/storage-keys";
import { NotFound } from "../NotFound";
import { Confetti } from "./Confetti";
import { FocusBar } from "./FocusBar";
import { QuestionRun } from "./QuestionRun";
import { UnitLoading } from "./LessonPage";
import { LevelFinished } from "./LessonComplete";

/** A checkpoint passes with at least 80% right. */
export const CHECKPOINT_PASS = 0.8;

/** Question types that test a lesson's point on their own: no free writing or reading passages. */
const testable = new Set<Exercise["type"]>(["mc", "blank", "order", "spot", "correct", "recall", "match", "translate"]);

/**
 * Two questions from each lesson of the unit, chosen afresh each day. Each retry asks the lesson's next two, so the
 * answers shown after a failed attempt are not the next attempt's.
 */
function checkpointQuestions(lessons: Lesson[], unitId: string, attempt: number) {
  const seed = seedFromId(`${unitId}:${new Date().toDateString()}`);
  return lessons.flatMap((lesson, i) => {
    const pool = seededShuffle(
      lesson.exercises.filter((exercise) => testable.has(exercise.type)),
      seed + i,
    );
    const start = pool.length > 2 ? (attempt * 2) % pool.length : 0;
    return [...pool, ...pool].slice(start, start + Math.min(2, pool.length));
  });
}

/**
 * A unit's checkpoint: questions from all its lessons. Passing marks the unit as done, and, taken before the lessons
 * (the unit test that skips ahead), also marks its lessons as completed and adds their words to the review.
 */
export function CheckpointPage() {
  const { unitId = "" } = useParams();
  const unit = findUnit(unitId);
  const { content, failed, retry } = useUnit(unit?.id);
  const t = useTranslate();
  if (!unit) return <NotFound />;
  if (!content) return <UnitLoading title={`${t("learn.checkpoint")} · ${unit.title}`} failed={failed} retry={retry} />;
  return <CheckpointRun key={unit.id} unit={unit} lessons={content.lessons} words={content.words} />;
}

function CheckpointRun({
  unit,
  lessons,
  words,
}: {
  unit: Unit;
  lessons: Lesson[];
  words: Map<string, VocabularyWord>;
}) {
  const t = useTranslate();
  const { prefs } = usePreferences();
  const activeTime = useActiveTime();
  const [attempt, setAttempt] = useState(0);
  const [phase, setPhase] = useState<"intro" | "questions" | "done">("intro");
  const [result, setResult] = useState<{
    correct: number;
    total: number;
    passed: boolean;
    finishedLevel?: Unit["level"];
    movedUp?: boolean;
  }>();
  const questions = useMemo(() => checkpointQuestions(lessons, unit.id, attempt), [lessons, unit.id, attempt]);
  const saving = useRef(false);
  const number = unitNumber(unit);
  usePageMeta({ title: `${t("learn.checkpoint")} · ${unit.title}`, noindex: true });
  const lessonOf = new Map(
    lessons.flatMap((lesson) => lesson.exercises.map((exercise) => [exercise.id, lesson] as const)),
  );

  const finish = async (outcomes: Record<string, LessonOutcome>) => {
    if (saving.current) return;
    saving.current = true;
    const total = questions.length;
    const correct = questions.filter((q) => outcomes[q.id]?.correct).length;
    const score = total ? correct / total : 0;
    const passed = score >= CHECKPOINT_PASS;
    let finishedLevel: Unit["level"] | undefined;
    let movedUp = false;
    try {
      await recordResults(
        questions
          .filter((q) => outcomes[q.id] && !outcomes[q.id].skipped)
          .map((q) => ({
            lessonId: lessonOf.get(q.id)?.id ?? unit.id,
            exerciseId: q.id,
            skill: lessonOf.get(q.id)?.skill ?? "review",
            correct: outcomes[q.id].correct,
            given: outcomes[q.id].given?.slice(0, 200),
            expected: outcomes[q.id].expected?.slice(0, 200),
          })),
      );
      if (passed) {
        // The unit test that skips ahead: lessons not done yet count as done, with no score of their own, and their
        // words join the review, spread over a week so they don't all come back on one day.
        const records = await readLessonProgress();
        const completed = new Set(records.filter((row) => row.status === "completed").map((row) => row.lessonId));
        const skipped = lessonsForUnit(unit.id).filter((lesson) => !completed.has(lesson.id));
        for (const lesson of skipped) await completeLesson(lesson.id);
        const skippedIds = new Set(skipped.map((lesson) => lesson.id));
        const entries = lessons
          .filter((lesson) => skippedIds.has(lesson.id))
          .flatMap((lesson) => lesson.vocab ?? [])
          .map((id) => words.get(id))
          .filter((word) => !!word);
        await addWordsToReview(entries, prefs.nativeLanguage, tomorrow(), 6);
        // The checkpoint that completes a level's last lessons earns its certificate, as the last lesson would.
        const after = new Set([...completed, ...skippedIds]);
        if (finishesLevel(unit.level, completed, after)) {
          finishedLevel = unit.level;
          movedUp = await moveUpAfter(unit.level);
        }
      }
      // Recorded after the lessons it completes, so Today shows the checkpoint, not a skipped lesson, as today's step.
      await recordLessonAttempt(checkpointKey(unit.id), score, passed);
      await logActivity({
        type: "lesson",
        title: `${t("learn.checkpoint")}: ${unit.title}`,
        refId: checkpointKey(unit.id),
        durationSec: Math.min(activeTime.take(), 3600),
        xp: correct * 2 + (passed ? 20 : 0),
        correct,
        total,
      });
    } catch (error) {
      // Saving can fail (storage full or blocked). The learner still sees the result instead of a page that is stuck.
      console.error("Saving the checkpoint failed:", (error as Error)?.name);
    }
    setResult({ correct, total, passed, finishedLevel, movedUp });
    setPhase("done");
    window.scrollTo({ top: 0, behavior: "instant" });
    saving.current = false;
  };

  if (phase === "questions")
    return (
      <div className="mx-auto max-w-2xl">
        <QuestionRun
          key={attempt}
          exercises={questions}
          label={`${t("learn.checkpoint")} · ${t("learn.unit", { n: number })}`}
          onDone={finish}
        />
      </div>
    );
  const following = lessonAfter(lessonsForUnit(unit.id).at(-1)?.id ?? "");
  return (
    <div className="mx-auto max-w-2xl">
      <FocusBar>
        <span className="min-w-0 truncate text-sm text-muted">
          {t("learn.unit", { n: number })}
          {" · "}
          {t("learn.checkpoint")}
        </span>
      </FocusBar>
      {phase === "intro" || !result ? (
        <section className="animate-fade-up" aria-labelledby="checkpoint-title">
          <p className="flex items-center gap-2 text-sm font-medium text-primary-text">
            <Flag className="size-4" aria-hidden />
            {t("learn.checkpoint")}
            {" · "}
            {t("learn.unit", { n: number })}
          </p>
          <h1
            id="checkpoint-title"
            className="mt-2 text-[1.9rem] leading-tight font-semibold tracking-[-0.02em] text-balance sm:text-[2.3rem]"
            lang="en"
          >
            {unit.title}
          </h1>
          <p className="mt-3 text-[1.0625rem] text-muted">
            <Interpolate
              text={t("learn.goalLine")}
              values={{
                goal: (
                  <span className="text-text" lang="en">
                    {unit.canDo}
                  </span>
                ),
              }}
            />
          </p>
          <p className="mt-6 text-muted">
            {t("checkpoint.intro", {
              n: questions.length,
              pass: Math.round(CHECKPOINT_PASS * 100),
            })}
          </p>
          <p className="mt-2 text-muted">{t("checkpoint.testOut")}</p>
          <Button
            size="lg"
            iconEnd={ArrowRight}
            className="mt-8 w-full sm:w-auto"
            onClick={() => setPhase("questions")}
            disabled={!questions.length}
          >
            {t("common.start")}
          </Button>
        </section>
      ) : (
        <section className="animate-fade-up pt-2 text-center" aria-labelledby="checkpoint-result">
          {result.passed && <Confetti />}
          <span
            className={`mx-auto grid size-20 place-items-center rounded-full ${result.passed ? "bg-success-soft text-success" : "bg-accent-soft text-accent"}`}
            aria-hidden
          >
            {result.passed ? <Trophy className="size-9" /> : <RotateCcw className="size-8" />}
          </span>
          <h1 id="checkpoint-result" className="mt-6 text-[2rem] font-semibold tracking-[-0.02em]">
            {t(result.passed ? "checkpoint.passed" : "checkpoint.notYet")}
          </h1>
          {result.passed ? (
            <p className="mx-auto mt-3 max-w-md text-balance">
              <span className="block text-sm font-medium text-muted">{t("lesson.youCanNow")}</span>
              <span className="mt-0.5 block text-[1.3rem] leading-snug font-semibold text-primary-text" lang="en">
                {unit.canDo}
              </span>
            </p>
          ) : (
            <p className="mx-auto mt-3 max-w-md text-muted">
              {t("checkpoint.notYetBody", { pass: Math.round(CHECKPOINT_PASS * 100) })}
            </p>
          )}
          <p className="mt-3 text-muted">{t("lesson.score", { correct: result.correct, total: result.total })}</p>
          {result.finishedLevel && (
            <div className="mx-auto mt-6 max-w-md">
              <LevelFinished level={result.finishedLevel} movedUp={!!result.movedUp} />
            </div>
          )}
          <div className="mt-8 flex flex-col items-stretch gap-2 sm:flex-row sm:justify-center">
            {result.passed && following ? (
              <ButtonLink to={`/learn/${following.id}`} size="lg" iconEnd={ArrowRight}>
                <span>
                  <Interpolate
                    text={t("today.nextLine")}
                    values={{ title: <span lang="en">{following.title}</span> }}
                  />
                </span>
              </ButtonLink>
            ) : !result.passed ? (
              <Button
                size="lg"
                icon={RotateCcw}
                onClick={() => {
                  setAttempt((n) => n + 1);
                  setPhase("questions");
                }}
              >
                {t("common.retry")}
              </Button>
            ) : null}
            <ButtonLink to={`/learn#${unit.id}`} variant="secondary" size="lg">
              {t("nav.learn")}
            </ButtonLink>
          </div>
        </section>
      )}
    </div>
  );
}
