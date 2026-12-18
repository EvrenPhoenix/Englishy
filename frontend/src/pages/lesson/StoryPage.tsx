import type { Story } from "../../data/types";
import { useRef, useState } from "react";
import { useParams } from "react-router";
import { ArrowRight, BookOpen, Check } from "lucide-react";
import { useTranslate } from "../../i18n/provider";
import { Button, ButtonLink } from "../../components/ui";
import { usePageMeta } from "../../lib/use-page-meta";
import { useActiveTime } from "../../lib/use-active-time";
import { useUnit } from "../../lib/use-unit";
import { logActivity } from "../../lib/activity";
import { recordLessonAttempt } from "../../lib/lesson-progress";
import { findUnit, storyKey, storyTitle, unitNumber } from "../../lib/course";
import type { LessonOutcome } from "../../lib/storage-keys";
import { NotFound } from "../NotFound";
import { FocusBar } from "./FocusBar";
import { QuestionRun } from "./QuestionRun";
import { UnitLoading } from "./LessonPage";

/** A unit's story: read it, answer a few questions, and the story is done. */
export function StoryPage() {
  const { unitId = "" } = useParams();
  const unit = findUnit(unitId);
  const title = storyTitle(unitId);
  const { content, failed, retry } = useUnit(unit && title ? unit.id : undefined);
  if (!unit || !title) return <NotFound />;
  if (!content?.story) return <UnitLoading title={title} failed={failed || !!content} retry={retry} />;
  return <StoryRun key={unit.id} story={content.story} unitNumber={unitNumber(unit)} />;
}

/** A line of dialogue: one or two capitalised words ("Leo", "Mr Clarke"), a colon, then what they say. */
const DIALOGUE = /^([A-Z][\w'.-]*(?: [A-Z][\w'.-]*)?):\s+(.*)$/;

/**
 * Story text. On a phone each line of dialogue reads "Name: words" across the full width, like a textbook; where
 * there is more room, speakers' names sit in a column as wide as the longest one, so every line lines up. It is
 * English text, so it reads left to right, name first, in every interface language.
 */
export function StoryText({ story }: { story: Story }) {
  return (
    <div className="@container" lang="en" dir="ltr">
      <div className="flex flex-col gap-4 text-[1.0625rem] leading-[1.8] @min-[28rem]:grid @min-[28rem]:grid-cols-[max-content_minmax(0,1fr)] @min-[28rem]:gap-x-3">
        {story.text.map((paragraph, i) => {
          const line = DIALOGUE.exec(paragraph);
          return line ? (
            <p key={i} className="col-span-2 @min-[28rem]:grid @min-[28rem]:grid-cols-subgrid">
              <span className="font-semibold text-primary-text">
                {line[1]}
                <span className="@min-[28rem]:sr-only">:</span>
              </span>{" "}
              <span>{line[2]}</span>
            </p>
          ) : (
            <p key={i} className="col-span-2">
              {paragraph}
            </p>
          );
        })}
      </div>
    </div>
  );
}

function StoryRun({ story, unitNumber }: { story: Story; unitNumber: number }) {
  const t = useTranslate();
  const activeTime = useActiveTime();
  const [phase, setPhase] = useState<"read" | "questions" | "done">("read");
  const [score, setScore] = useState({ correct: 0, total: 0 });
  const saved = useRef(false);
  usePageMeta({ title: story.title, noindex: true });
  const finish = async (outcomes: Record<string, LessonOutcome>) => {
    const total = story.questions.length;
    const correct = story.questions.filter((q) => outcomes[q.id]?.correct).length;
    setScore({ correct, total });
    setPhase("done");
    window.scrollTo({ top: 0, behavior: "instant" });
    if (saved.current) return;
    saved.current = true;
    // Reading the story through and answering its questions completes it, whatever the score.
    await recordLessonAttempt(storyKey(story.unitId), total ? correct / total : 1, true);
    await logActivity({
      type: "lesson",
      title: `${t("story.label")}: ${story.title}`,
      refId: storyKey(story.unitId),
      durationSec: Math.min(activeTime.take(), 3600),
      xp: correct * 2 + 10,
      correct,
      total,
    });
  };
  if (phase === "questions")
    return (
      <div className="mx-auto max-w-2xl">
        <QuestionRun
          exercises={story.questions}
          label={story.title}
          labelLang="en"
          before={
            <details className="mb-6 rounded-2xl bg-surface-2 px-4 py-3">
              <summary className="cursor-pointer text-sm font-medium text-primary-text">{t("story.readAgain")}</summary>
              <div className="mt-3">
                <StoryText story={story} />
              </div>
            </details>
          }
          onDone={finish}
        />
      </div>
    );
  return (
    <div className="mx-auto max-w-2xl">
      <FocusBar>
        <span className="min-w-0 truncate text-sm text-muted">
          {t("learn.unit", { n: unitNumber })}
          {" · "}
          {t("story.label")}
        </span>
      </FocusBar>
      {phase === "read" ? (
        <article className="animate-fade-up">
          <p className="flex items-center gap-2 text-sm font-medium text-primary-text">
            <BookOpen className="size-4" aria-hidden />
            {t("story.label")}
          </p>
          <h1
            className="mt-2 text-[1.9rem] leading-tight font-semibold tracking-[-0.02em] text-balance sm:text-[2.3rem]"
            lang="en"
          >
            {story.title}
          </h1>
          <p className="mt-2 text-muted">{t("story.intro")}</p>
          <div className="card mt-6 p-5 sm:p-7">
            <StoryText story={story} />
          </div>
          <div className="sticky bottom-0 z-10 -mx-5 mt-8 flex justify-center bg-gradient-to-t from-bg via-bg/90 to-transparent px-5 pt-6 pb-5 sm:-mx-8">
            <Button
              size="lg"
              iconEnd={ArrowRight}
              className="min-w-48 shadow-raised"
              onClick={() => setPhase("questions")}
            >
              {t("story.start")}
            </Button>
          </div>
        </article>
      ) : (
        <section className="animate-fade-up pt-4 text-center" aria-labelledby="story-done">
          <span
            className="mx-auto grid size-20 place-items-center rounded-full bg-success-soft text-success"
            aria-hidden
          >
            <Check className="size-9" strokeWidth={2.6} />
          </span>
          <h1 id="story-done" className="mt-6 text-[2rem] font-semibold tracking-[-0.02em]">
            {t("story.done")}
          </h1>
          <p className="mt-2 text-lg text-muted">{t("lesson.score", { correct: score.correct, total: score.total })}</p>
          <div className="mt-8 flex flex-col items-stretch gap-2 sm:flex-row sm:justify-center">
            <ButtonLink to={`/learn/${story.unitId}/checkpoint`} size="lg" iconEnd={ArrowRight}>
              {t("today.nextLine", { title: t("learn.checkpoint") })}
            </ButtonLink>
            <ButtonLink to={`/learn#${story.unitId}`} variant="secondary" size="lg">
              {t("nav.learn")}
            </ButtonLink>
          </div>
        </section>
      )}
    </div>
  );
}
