import type { Lesson } from "../../data/types";
import { useEffect, useMemo, useRef, useState } from "react";
import { Check, ChevronRight, Sparkles, type LucideIcon } from "lucide-react";
import { LEVEL_LABELS } from "../../../../shared/constants";
import { useTranslate } from "../../i18n/provider";
import { usePreferences } from "../../components/PreferencesProvider";
import { Button } from "../../components/ui";
import { RichText } from "../../components/RichText";
import { useAiProfile } from "../../lib/use-ai-profile";
import { aiErrorMessage, streamText } from "../../lib/ai";
import { LessonWords } from "./LessonWords";

export function LessonIntro({
  lesson,
  Icon,
  onStart,
  showNative,
}: {
  lesson: Lesson;
  Icon: LucideIcon;
  onStart: () => void;
  showNative: boolean;
}) {
  const t = useTranslate();
  const { prefs } = usePreferences();
  const profile = useAiProfile();
  const nativeTip =
    prefs.nativeLanguage !== "en" && prefs.nativeLanguage !== "other"
      ? lesson.nativeTip?.[prefs.nativeLanguage]
      : undefined;
  const [explanation, setExplanation] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [asking, setAsking] = useState(false);
  const request = useRef<AbortController | null>(null);
  useEffect(() => () => request.current?.abort(), []);
  const explain = async () => {
    setAsking(true);
    setError(null);
    request.current = new AbortController();
    try {
      await streamText(
        "/api/ai/explain",
        {
          profile,
          topic: "lesson",
          subject: lesson.title,
          detail: lesson.explanation.join(" ").slice(0, 780),
        },
        (_chunk, sofar) => setExplanation(sofar),
        request.current.signal,
      );
    } catch (err) {
      setError(aiErrorMessage(err));
    } finally {
      setAsking(false);
    }
  };
  const minutes = useMemo(
    () => t("common.minutes", { n: lesson.minutes }),
    [t, lesson.minutes],
  );
  return (
    <article className="animate-fade-up">
      <header>
        <p className="flex flex-wrap items-center gap-x-2 text-sm text-muted">
          <span className="inline-flex items-center gap-1.5 font-medium text-primary-text">
            <Icon className="size-4" aria-hidden />
            {LEVEL_LABELS[lesson.level].code}
          </span>
          <span aria-hidden>·</span>
          <span>{minutes}</span>
          <span aria-hidden>·</span>
          <span>{lesson.skill}</span>
        </p>
        <h1 className="mt-2 text-[2rem] leading-tight font-semibold tracking-[-0.02em] text-balance sm:text-[2.5rem]">
          {lesson.title}
        </h1>
      </header>
      <section className="mt-8" aria-labelledby="lesson-objectives">
        <h2 id="lesson-objectives" className="text-sm font-medium text-muted">
          {t("lesson.objectives")}
        </h2>
        <ul className="mt-3 space-y-2 text-[1.0625rem]">
          {lesson.objectives.map((objective) => (
            <li key={objective} className="flex gap-3">
              <Check className="mt-1.5 size-4 shrink-0 text-primary" aria-hidden />
              {objective}
            </li>
          ))}
        </ul>
      </section>
      {showNative && nativeTip && (
        <div
          className="tint mt-8 p-5"
          lang={prefs.nativeLanguage}
          dir={prefs.nativeLanguage === "ar" ? "rtl" : undefined}
        >
          <p className="mb-1 text-xs font-semibold text-muted" lang="en" dir="ltr">
            {t("common.translation")}
          </p>
          <p className="text-[1.05rem] leading-relaxed">{nativeTip}</p>
        </div>
      )}
      <section className="mt-12" aria-labelledby="lesson-explanation">
        <h2 id="lesson-explanation" className="text-[1.3rem] font-semibold tracking-[-0.01em]">
          {t("lesson.explanation")}
        </h2>
        <div className="mt-4 space-y-4 text-[1.0625rem] leading-[1.75]">
          {lesson.explanation.map((paragraph, i) => (
            <p key={i}>
              <RichText text={paragraph} />
            </p>
          ))}
        </div>
        <div className="mt-5">
          {explanation ? (
            <div className="tint p-5">
              <p className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-muted">
                <Sparkles className="size-3.5" aria-hidden />
                {" AI explanation · may contain mistakes"}
              </p>
              <p className="text-[1rem] leading-relaxed whitespace-pre-wrap">{explanation}</p>
            </div>
          ) : (
            <Button variant="soft" size="sm" icon={Sparkles} onClick={explain} disabled={asking}>
              {asking ? "Asking the tutor…" : t("lesson.explainAi")}
            </Button>
          )}
          {error && <p className="mt-2 text-sm text-danger">{error}</p>}
        </div>
      </section>
      <section className="mt-12" aria-labelledby="lesson-examples">
        <h2 id="lesson-examples" className="text-[1.3rem] font-semibold tracking-[-0.01em]">
          {t("lesson.examples")}
        </h2>
        <ul className="mt-4 space-y-3">
          {lesson.examples.map((example) => (
            <li key={example.en} className="border-s-2 border-primary/40 ps-4">
              <p className="text-[1.0625rem] font-medium" lang="en">
                {example.en}
              </p>
              {example.note && <p className="text-sm text-muted">{example.note}</p>}
            </li>
          ))}
        </ul>
      </section>
      {lesson.vocab && lesson.vocab.length > 0 && (
        <div className="mt-12">
          <LessonWords ids={lesson.vocab} />
        </div>
      )}
      <div className="sticky bottom-0 z-10 -mx-5 mt-10 flex justify-center bg-gradient-to-t from-bg via-bg/90 to-transparent px-5 pt-6 pb-5 sm:-mx-8">
        <Button size="lg" onClick={onStart} iconEnd={ChevronRight} className="px-8 shadow-raised">
          {t("lesson.startPractice")}
          {" · "}
          {lesson.exercises.length}
        </Button>
      </div>
    </article>
  );
}
