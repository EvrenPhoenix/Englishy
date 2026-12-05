import { useRef, useState } from "react";
import { Link, useNavigate } from "react-router";
import {
  ArrowRight,
  Clock,
  Compass,
  Info,
  Layers,
  SkipForward,
} from "lucide-react";
import { BRAND } from "../../../shared/brand";
import { LEVELS, LEVEL_LABELS, type Level } from "../../../shared/constants";
import type { WritingFeedback } from "../../../shared/schemas";
import { placement } from "../data/placement";
import type { PlacementStage } from "../data/types";
import { Brand } from "../components/Brand";
import { Button, SelectField } from "../components/ui";
import { ProgressBar } from "../components/ProgressIndicators";
import { ExerciseView } from "../components/ExerciseView";
import { usePreferences } from "../components/PreferencesProvider";
import { usePageMeta } from "../lib/use-page-meta";
import { useActiveTime } from "../lib/use-active-time";
import { useAiProfile } from "../lib/use-ai-profile";
import { logActivity } from "../lib/activity";
import { aiErrorMessage, postJson } from "../lib/ai";

interface PlacementAnswer {
  stage: number;
  questionId: string;
  skill: string;
  correct: boolean;
}

const skillNames: Record<string, string> = {
  vocabulary: "Vocabulary",
  grammar: "Grammar",
  reading: "Reading",
  construction: "Sentence building",
};
const PASS_RATE = 0.6;

function stageScore(answers: PlacementAnswer[], stage: number) {
  const rows = answers.filter((answer) => answer.stage === stage);
  return {
    correct: rows.filter((answer) => answer.correct).length,
    total: rows.length,
  };
}
/** A stage is passed with 60% of its questions answered correctly. */
function passedStage(
  answers: PlacementAnswer[],
  stage: number,
  stages: PlacementStage[],
) {
  const { correct, total } = stageScore(answers, stage);
  const asked = Math.min(total, stages[stage].questions.length);
  return asked > 0 && correct / asked >= PASS_RATE;
}
function nextStage(
  answers: PlacementAnswer[],
  stage: number,
  stages: PlacementStage[],
) {
  return passedStage(answers, stage, stages) && stage + 1 < stages.length
    ? stage + 1
    : null;
}
/** The highest level whose stage, and every stage before it, was passed. */
function estimatedLevel(
  answers: PlacementAnswer[],
  reached: number,
  stages: PlacementStage[],
) {
  let level: Level = "pre-a1";
  for (let i = 0; i < reached && passedStage(answers, i, stages); i++)
    level = stages[i].level;
  return level;
}
function skillBreakdown(answers: PlacementAnswer[]) {
  const totals = new Map<string, { correct: number; total: number }>();
  for (const answer of answers) {
    const entry = totals.get(answer.skill) ?? { correct: 0, total: 0 };
    entry.total++;
    if (answer.correct) entry.correct++;
    totals.set(answer.skill, entry);
  }
  return [...totals.entries()].map(([skill, entry]) => ({ skill, ...entry }));
}

export function PlacementPage() {
  usePageMeta({ title: "Placement check", noindex: true });
  const navigate = useNavigate();
  const { update } = usePreferences();
  const activeTime = useActiveTime();
  const stages = placement;
  const [view, setView] = useState<"intro" | "test" | "result">("intro");
  const [stage, setStage] = useState(0);
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<PlacementAnswer[]>([]);
  const [reached, setReached] = useState(0);
  const [chosen, setChosen] = useState<Level | null>(null);
  const logged = useRef(false);
  const question = stages[stage]?.questions[index];
  const totalQuestions = stages.reduce((sum, s) => sum + s.questions.length, 0);
  const answeredCount = answers.length;

  const showResult = (stagesReached: number, final: PlacementAnswer[]) => {
    setReached(stagesReached);
    setView("result");
    if (!logged.current) {
      logged.current = true;
      void logActivity({
        type: "placement",
        title: "Placement check",
        durationSec: Math.min(activeTime.take(), 3600),
        xp: 0,
        correct: final.filter((answer) => answer.correct).length,
        total: final.length,
      });
    }
  };
  const record = (outcome: { correct: boolean }) => {
    if (!question) return;
    setAnswers((current) => [
      ...current.filter((answer) => answer.questionId !== question.id),
      {
        stage,
        questionId: question.id,
        skill: question.skill,
        correct: outcome.correct,
      },
    ]);
  };
  const advance = (current = answers) => {
    if (index + 1 < stages[stage].questions.length) return setIndex(index + 1);
    const next = nextStage(current, stage, stages);
    if (next === null) return showResult(stage + 1, current);
    setStage(next);
    setIndex(0);
  };
  const suggested = estimatedLevel(answers, reached, stages);
  const level = chosen ?? suggested;
  const skills = skillBreakdown(answers);

  return (
    <div className="min-h-dvh bg-bg">
      <header className="sticky top-0 z-30 bg-bg">
        <div className="mx-auto flex h-16 max-w-2xl items-center gap-4 px-5 sm:px-8">
          {view === "test" ? (
            <>
              <ProgressBar
                value={answeredCount / totalQuestions}
                label={`${answeredCount} of up to ${totalQuestions} questions answered`}
                className="h-2 flex-1"
              />
              <Button
                variant="ghost"
                className="-me-3 shrink-0"
                onClick={() => showResult(stage, answers)}
              >
                See my result
              </Button>
            </>
          ) : (
            <Link
              to="/"
              className="rounded-lg"
              aria-label={`${BRAND.name} home`}
            >
              <Brand />
            </Link>
          )}
        </div>
      </header>
      <main
        id="main"
        className="mx-auto max-w-2xl px-5 pt-6 pb-20 sm:px-8 sm:pt-10"
      >
        {view === "intro" && (
          <div className="animate-fade-up">
            <p className="inline-flex items-center gap-1.5 text-sm font-medium text-primary-text">
              <Compass className="size-4" aria-hidden />
              Placement check
            </p>
            <h1 className="mt-2 text-[2rem] leading-tight font-semibold tracking-[-0.02em] text-balance sm:text-[2.5rem]">
              Find your starting level
            </h1>
            <p className="mt-4 text-[1.125rem] leading-[1.7] text-muted">
              Short questions that get harder step by step. It stops on its own
              when they become too difficult, so you never struggle for long.
            </p>
            <ul className="mt-8 space-y-4 text-[1.0625rem]">
              {(
                [
                  [Clock, "It takes 3 to 10 minutes."],
                  [
                    Layers,
                    "Vocabulary, grammar, reading and sentence building.",
                  ],
                  [
                    SkipForward,
                    "Not sure? Skip. It simply counts as not answered.",
                  ],
                ] as const
              ).map(([Icon, text]) => (
                <li key={text} className="flex items-center gap-4">
                  <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-surface-2 text-primary-text">
                    <Icon className="size-5" aria-hidden />
                  </span>
                  {text}
                </li>
              ))}
            </ul>
            <p className="tint mt-8 flex gap-3 p-4 text-[0.95rem] text-muted">
              <Info
                className="mt-0.5 size-5 shrink-0 text-primary-text"
                aria-hidden
              />
              This is an informal learning recommendation, not an official or
              accredited language qualification. You can change your level at
              any time.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button
                size="lg"
                iconEnd={ArrowRight}
                onClick={() => setView("test")}
              >
                Start
              </Button>
              <Button
                size="lg"
                variant="ghost"
                onClick={() => navigate("/home")}
              >
                Skip for now
              </Button>
            </div>
          </div>
        )}
        {view === "test" && question && (
          <section aria-label="Placement question">
            <p className="mb-2 text-sm font-medium text-primary-text">
              {"Stage "}
              {stage + 1}
              {" of "}
              {stages.length}
              {" · "}
              {LEVEL_LABELS[stages[stage].level].code}
            </p>
            <ExerciseView
              key={question.id}
              exercise={question}
              isLast={false}
              onAnswered={record}
              onContinue={() => advance()}
              onSkip={() => {
                const next = [
                  ...answers.filter(
                    (answer) => answer.questionId !== question.id,
                  ),
                  {
                    stage,
                    questionId: question.id,
                    skill: question.skill,
                    correct: false,
                  },
                ];
                setAnswers(next);
                advance(next);
              }}
            />
          </section>
        )}
        {view === "result" && (
          <div className="space-y-12">
            <div className="animate-fade-up pt-2 text-center">
              <p className="text-sm font-medium text-muted">
                Suggested starting level
              </p>
              <h1 className="mt-3 text-[3.5rem] leading-none font-semibold tracking-[-0.03em] text-primary-text">
                {LEVEL_LABELS[suggested].code}
              </h1>
              <p className="mt-2 text-[1.25rem] font-medium">
                {LEVEL_LABELS[suggested].name}
              </p>
              <p className="mx-auto mt-4 max-w-md text-[0.95rem] text-muted">
                {"Based on "}
                {answers.length}
                {
                  " answers. This is an informal estimate to help you choose where to start, not a certificate."
                }
              </p>
            </div>
            <section aria-labelledby="placement-path">
              <h2 id="placement-path" className={heading}>
                Where to start
              </h2>
              <p className="mt-3 text-[1.0625rem] leading-[1.75]">
                {suggested === "pre-a1"
                  ? "Start with the Pre-A1 course: letters, sounds and first phrases."
                  : suggested === "a1"
                    ? "Start with A1 Unit 4. You can always review Pre-A1 lessons."
                    : "The structured course currently covers Pre-A1 and A1, so use A1 lessons as quick review and focus on conversation practice, writing feedback and the grammar library at your level."}
              </p>
              <div className="mt-5">
                <SelectField
                  label="Your level (you can change it)"
                  value={level}
                  onChange={(value) => setChosen(value)}
                  options={LEVELS.map((value) => ({
                    value,
                    label: `${LEVEL_LABELS[value].code} · ${LEVEL_LABELS[value].name}${value === suggested ? " (suggested)" : ""}`,
                  }))}
                />
              </div>
              <Button
                size="lg"
                className="mt-4"
                iconEnd={ArrowRight}
                onClick={async () => {
                  await update((prefs) => ({
                    level,
                    onboarding: {
                      ...prefs.onboarding,
                      placementTaken: true,
                      completed: true,
                    },
                  }));
                  navigate(LEVELS.indexOf(level) <= 1 ? "/learn" : "/home");
                }}
              >
                {"Use "}
                {LEVEL_LABELS[level].code}
                {" and continue"}
              </Button>
            </section>
            {skills.length > 0 && (
              <section aria-labelledby="placement-skills">
                <h2 id="placement-skills" className={heading}>
                  Your skills
                </h2>
                <ul className="card mt-4 space-y-4 p-5 sm:p-6">
                  {skills.map((row) => (
                    <li key={row.skill}>
                      <div className="mb-1.5 flex justify-between text-[0.95rem]">
                        <span>{skillNames[row.skill]}</span>
                        <span className="text-muted tabular-nums">
                          {row.correct}
                          {"/"}
                          {row.total}
                        </span>
                      </div>
                      <ProgressBar
                        value={row.correct / row.total}
                        label={`${skillNames[row.skill]}: ${row.correct} of ${row.total} correct`}
                      />
                    </li>
                  ))}
                </ul>
                <p className="mt-3 text-[0.95rem] text-muted">
                  {(() => {
                    const weak = skills
                      .filter((row) => row.correct / row.total < PASS_RATE)
                      .map((row) => skillNames[row.skill].toLowerCase());
                    return weak.length
                      ? `Areas to work on: ${weak.join(", ")}.`
                      : "Your skills look balanced across the questions you answered.";
                  })()}
                </p>
              </section>
            )}
            <WritingSample />
          </div>
        )}
      </main>
    </div>
  );
}

const heading = "text-[1.3rem] font-semibold tracking-[-0.01em]";

/** Optional AI feedback on a short writing sample. It never changes the level. */
function WritingSample() {
  const profile = useAiProfile();
  const [text, setText] = useState("");
  const [feedback, setFeedback] = useState<WritingFeedback | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [checking, setChecking] = useState(false);
  const serious = feedback?.issues.filter((issue) => !issue.optional) ?? [];
  return (
    <section aria-labelledby="placement-writing">
      <h2 id="placement-writing" className={heading}>
        Optional: a writing sample
      </h2>
      <p className="mt-2 text-[0.95rem] text-muted">
        Write 3–5 sentences about yourself and your plans. AI feedback shows
        strengths and mistakes; it does not change your level.
      </p>
      <textarea
        value={text}
        onChange={(event) => setText(event.target.value)}
        rows={4}
        lang="en"
        className="field mt-4 min-h-36 w-full p-4 text-[1.0625rem] leading-[1.75]"
        aria-label="Writing sample"
      />
      <Button
        className="mt-3"
        variant="secondary"
        disabled={checking || text.trim().split(/\s+/).length < 5}
        onClick={async () => {
          setChecking(true);
          setError(null);
          try {
            setFeedback(
              await postJson<WritingFeedback>("/api/ai/writing", {
                profile,
                mode: "exam",
                text,
                includeImproved: false,
                prompt: "Write about yourself and your plans.",
              }),
            );
          } catch (err) {
            setError(aiErrorMessage(err));
          } finally {
            setChecking(false);
          }
        }}
      >
        {checking ? "Checking…" : "Get feedback"}
      </Button>
      {error && <p className="mt-2 text-sm text-danger">{error}</p>}
      {feedback && (
        <div className="tint mt-4 p-5 text-[0.95rem] leading-relaxed">
          <p>{feedback.summary}</p>
          {feedback.strengths.length > 0 && (
            <p className="mt-2 text-success">
              {"Strengths: "}
              {feedback.strengths.join(" · ")}
            </p>
          )}
          {serious.length > 0 && (
            <ul className="mt-2 space-y-1">
              {serious.slice(0, 5).map((issue, i) => (
                <li key={i}>
                  {issue.original}
                  {" → "}
                  <strong>{issue.suggestion}</strong>{" "}
                  <span className="text-muted">
                    {"("}
                    {issue.explanation}
                    {")"}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </section>
  );
}
