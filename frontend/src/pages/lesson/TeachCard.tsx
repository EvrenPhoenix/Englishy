import type { Lesson, LessonCard } from "../../data/types";
import { useEffect, useRef, useState } from "react";
import { ChevronRight, Sparkles } from "lucide-react";
import { useTranslate, useUiLang } from "../../i18n/provider";
import { usePreferences } from "../../components/PreferencesProvider";
import { Button } from "../../components/ui";
import { RichText } from "../../components/RichText";
import { useAiProfile } from "../../lib/use-ai-profile";
import { aiErrorMessage, streamText } from "../../lib/ai";

/** One teaching card: a short explanation and examples, then "Got it" leads to the questions about it. */
export function TeachCard({
  lesson,
  card,
  number,
  cards,
  onNext,
}: {
  lesson: Lesson;
  card: LessonCard;
  number: number;
  cards: number;
  onNext: () => void;
}) {
  const t = useTranslate();
  const uiLang = useUiLang();
  const { prefs } = usePreferences();
  const native =
    prefs.nativeLanguage !== "en" && prefs.nativeLanguage !== "other"
      ? prefs.nativeLanguage
      : undefined;
  // Tips in the learner's language: on the first card of beginner lessons, or of every lesson if they asked.
  const showNative =
    prefs.showTranslations === "always" ||
    (prefs.showTranslations === "auto" && lesson.level === "pre-a1");
  const tip =
    number === 1 && showNative && native ? lesson.nativeTip?.[native] : undefined;
  const paragraphs = card.explain.map((i) => lesson.explanation[i]);
  const examples = (card.examples ?? []).map((i) => lesson.examples[i]);
  return (
    <article className="animate-fade-up">
      <p className="flex items-center gap-2.5 text-sm">
        <span className="rounded-full bg-primary-soft px-2.5 py-0.5 text-xs font-semibold text-primary-text">
          {t("lesson.new")}
        </span>
        {cards > 1 && (
          <span className="text-muted tabular-nums">
            {t("lesson.cardOf", { current: number, total: cards })}
          </span>
        )}
      </p>
      <h1
        className="mt-3 text-[1.8rem] leading-tight font-semibold tracking-[-0.02em] text-balance sm:text-[2.2rem]"
        lang="en"
      >
        {lesson.title}
      </h1>
      <div className="mt-5 space-y-4 text-[1.0625rem] leading-[1.75]" lang="en">
        {paragraphs.map((paragraph, i) => (
          <p key={i}>
            <RichText text={paragraph} />
          </p>
        ))}
      </div>
      {examples.length > 0 && (
        <ul className="mt-6 space-y-2.5" lang="en">
          {examples.map((example) => (
            <li key={example.en} className="rounded-2xl bg-surface-2 px-4 py-3">
              <p className="text-[1.0625rem] font-medium" lang="en">
                {example.en}
              </p>
              {example.note && (
                <p className="mt-0.5 text-sm text-muted">{example.note}</p>
              )}
            </li>
          ))}
        </ul>
      )}
      {tip && (
        <div
          className="tint mt-6 p-5"
          lang={native}
          dir={native === "ar" ? "rtl" : undefined}
        >
          <p className="mb-1 text-xs font-semibold text-muted" lang={uiLang}>
            {t("common.translation")}
          </p>
          <p className="text-[1.05rem] leading-relaxed">{tip}</p>
        </div>
      )}
      <Explain subject={lesson.title} paragraphs={paragraphs} />
      <div className="sticky bottom-0 z-10 -mx-5 mt-8 flex justify-center bg-gradient-to-t from-bg via-bg/90 to-transparent px-5 pt-6 pb-5 sm:-mx-8">
        <Button
          size="lg"
          onClick={onNext}
          iconEnd={ChevronRight}
          className="min-w-48 px-8 shadow-raised"
        >
          {t("lesson.gotIt")}
        </Button>
      </div>
    </article>
  );
}

/** "Explain in my language": the AI tutor explains this card again. */
function Explain({
  subject,
  paragraphs,
}: {
  subject: string;
  paragraphs: string[];
}) {
  const t = useTranslate();
  const profile = useAiProfile();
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
          subject,
          detail: paragraphs.join(" ").slice(0, 780),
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
  return (
    <div className="mt-6">
      {explanation ? (
        <div className="tint p-5">
          <p className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-muted">
            <Sparkles className="size-3.5" aria-hidden />
            {t("lesson.aiExplanation")}
          </p>
          <p className="text-[1rem] leading-relaxed whitespace-pre-wrap">
            {explanation}
          </p>
        </div>
      ) : (
        <Button
          variant="ghost"
          size="sm"
          icon={Sparkles}
          onClick={explain}
          disabled={asking}
        >
          {asking ? t("exercise.asking") : t("lesson.explainAi")}
        </Button>
      )}
      {error && <p className="mt-2 text-sm text-danger">{error}</p>}
    </div>
  );
}
