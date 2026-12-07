import type { Exercise } from "../../data/types";
import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { useTranslate } from "../../i18n/provider";
import { ProgressBar } from "../../components/ProgressIndicators";
import {
  ExerciseView,
  expectedAnswer,
  type ExerciseOutcome,
} from "../../components/ExerciseView";
import type { LessonOutcome } from "../../lib/storage-keys";
import { FocusBar } from "./FocusBar";

/** Questions one after another, each answered once, for a story or a checkpoint. `before` shows above each one;
 * `labelLang` marks a label that is English course content, such as a story's title. */
export function QuestionRun({
  exercises,
  label,
  labelLang,
  before,
  onDone,
}: {
  exercises: Exercise[];
  label: string;
  labelLang?: string;
  before?: ReactNode;
  onDone: (outcomes: Record<string, LessonOutcome>) => void;
}) {
  const t = useTranslate();
  const [index, setIndex] = useState(0);
  const [outcomes, setOutcomes] = useState<Record<string, LessonOutcome>>({});
  const main = useRef<HTMLDivElement>(null);
  const labelId = useId();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
    main.current?.focus({ preventScroll: true });
  }, [index]);
  const exercise = exercises[index];
  const advance = (all: Record<string, LessonOutcome>) => {
    if (index + 1 >= exercises.length) onDone(all);
    else setIndex(index + 1);
  };
  if (!exercise) return null;
  return (
    <>
      <FocusBar>
        <ProgressBar
          value={index / exercises.length}
          label={t("lesson.question", { current: index + 1, total: exercises.length })}
          className="h-2 flex-1"
        />
        <span className="shrink-0 text-sm text-muted tabular-nums">
          {index + 1}
          {"/"}
          {exercises.length}
        </span>
      </FocusBar>
      <div ref={main} tabIndex={-1} className="outline-none">
        {before}
        <section aria-labelledby={labelId} key={exercise.id}>
          <p id={labelId} className="mb-2 text-sm font-medium text-primary-text" lang={labelLang}>
            {label}
          </p>
          <ExerciseView
            exercise={exercise}
            onAnswered={(outcome: ExerciseOutcome) =>
              setOutcomes((all) => ({ ...all, [exercise.id]: outcome }))
            }
            onContinue={() => advance(outcomes)}
            onSkip={() => {
              const all = {
                ...outcomes,
                [exercise.id]: outcomes[exercise.id] ?? {
                  correct: false,
                  skipped: true,
                  expected: expectedAnswer(exercise),
                },
              };
              setOutcomes(all);
              advance(all);
            }}
            isLast={index + 1 === exercises.length}
            allowRetry={false}
          />
        </section>
      </div>
    </>
  );
}
