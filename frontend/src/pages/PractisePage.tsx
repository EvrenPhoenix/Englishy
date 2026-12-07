import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router";
import {
  ArrowLeft,
  ArrowRight,
  BookMarked,
  ChevronRight,
  RotateCcw,
  Shuffle,
  Sparkles,
  Target,
  type LucideIcon,
} from "lucide-react";
import { generatedExerciseSchema } from "../../../shared/schemas";
import { grammar } from "../data/grammar";
import type { Exercise, Lesson } from "../data/types";
import { useTranslate } from "../i18n/provider";
import {
  Section,
  Button,
  ButtonLink,
  Notice,
} from "../components/ui";
import { PracticeSession } from "../components/PracticeSession";
import { LoadFailed } from "../components/LoadFailed";
import { usePageMeta } from "../lib/use-page-meta";
import { useAiProfile } from "../lib/use-ai-profile";
import { useOnline } from "../lib/use-online";
import { useStoredValue } from "../lib/use-stored-value";
import { readProgressRecords } from "../lib/database";
import { learnerDatabase } from "../lib/storage-keys";
import { revisionTopics } from "../lib/progress-stats";
import { courseLessons } from "../lib/course";
import { loadLessons } from "../lib/unit-content";
import { seedFromId, seededShuffle } from "../lib/validate";
import { aiErrorMessage, postJson } from "../lib/ai";

/** Every grammar exercise by id, with the "lesson" its results belong to. */
const grammarExercises = new Map<
  string,
  { exercise: Exercise; lessonId: string }
>();
for (const topic of grammar)
  for (const exercise of topic.exercises)
    grammarExercises.set(exercise.id, {
      exercise,
      lessonId: `grammar:${topic.id}`,
    });

/** Types that suit a quick review: no free writing or reading passages. */
const reviewable = new Set<Exercise["type"]>([
  "mc",
  "blank",
  "order",
  "spot",
  "correct",
  "recall",
  "match",
  "translate",
]);

interface Session {
  title: string;
  exercises: Exercise[];
  type: "review";
  ai?: boolean;
}

const stores = [
  learnerDatabase.stores.results,
  learnerDatabase.stores.lessons,
] as const;

async function read() {
  const { results, lessons: progress } = await readProgressRecords();
  return { results, lessons: progress };
}

export function PractisePage() {
  const t = useTranslate();
  usePageMeta({ title: t("nav.practise"), noindex: true });
  const records = useStoredValue(stores, read, undefined);
  const [session, setSession] = useState<Session | null>(null);
  // The lessons practice draws on: those started or answered, and the course's first ones. Only their units load.
  const [lessons, setLessons] = useState<Lesson[]>([]);
  // Offline before those units ever downloaded, loading fails until the learner tries again.
  const [lessonsFailed, setLessonsFailed] = useState(false);
  const [lessonsAttempt, setLessonsAttempt] = useState(0);
  useEffect(() => {
    if (!records) return;
    const ids = new Set([
      ...records.lessons.map((row) => row.lessonId),
      ...records.results.map((row) => row.lessonId),
      ...courseLessons.slice(0, 4).map((lesson) => lesson.id),
    ]);
    let active = true;
    loadLessons(ids).then(
      (loaded) => {
        if (!active) return;
        setLessons(loaded);
        setLessonsFailed(false);
      },
      () => active && setLessonsFailed(true),
    );
    return () => {
      active = false;
    };
  }, [records, lessonsAttempt]);
  /** Every exercise practice can show, by id, with the lesson its results belong to. */
  const exerciseIndex = useMemo(() => {
    const index = new Map(grammarExercises);
    for (const lesson of lessons)
      for (const exercise of lesson.exercises)
        index.set(exercise.id, { exercise, lessonId: lesson.id });
    return index;
  }, [lessons]);

  // Questions whose most recent answer was wrong.
  const mistakes = useMemo(() => {
    if (!records) return [];
    const latest = new Map<string, boolean>();
    for (const result of records.results)
      if (!latest.has(result.exerciseId))
        latest.set(result.exerciseId, result.correct);
    return [...latest.entries()]
      .filter(([, correct]) => !correct)
      .map(([id]) => exerciseIndex.get(id)?.exercise)
      .filter(
        (exercise): exercise is Exercise =>
          !!exercise && reviewable.has(exercise.type),
      )
      .slice(0, 10);
  }, [records, exerciseIndex]);
  // Ten questions from started lessons (or the first lessons), reshuffled daily.
  const mixed = useMemo(() => {
    if (!records) return [];
    const started = new Set(records.lessons.map((row) => row.lessonId));
    const fromStarted = lessons
      .filter((lesson) => started.has(lesson.id))
      .flatMap((lesson) =>
        lesson.exercises.filter((e) => reviewable.has(e.type)),
      );
    const first = new Set(courseLessons.slice(0, 4).map((lesson) => lesson.id));
    const pool =
      fromStarted.length >= 5
        ? fromStarted
        : lessons
            .filter((lesson) => first.has(lesson.id))
            .flatMap((lesson) =>
              lesson.exercises.filter((e) => reviewable.has(e.type)),
            );
    return seededShuffle(pool, seedFromId(new Date().toDateString())).slice(
      0,
      10,
    );
  }, [records, lessons]);
  const topics = records ? revisionTopics(records.results) : [];

  if (session)
    return (
      <div className="mx-auto max-w-2xl">
        <button
          type="button"
          onClick={() => setSession(null)}
          className="-ms-2 mb-6 inline-flex h-11 items-center gap-1.5 rounded-full px-2 text-sm text-muted hover:text-text"
        >
          <ArrowLeft className="size-4 rtl:-scale-x-100" aria-hidden />
          {t("nav.practise")}
        </button>
        {session.ai && (
          <div className="mb-6">
            <Notice tone="info" title={t("practise.aiNoticeTitle")}>
              {t("practise.aiNotice")}
            </Notice>
          </div>
        )}
        <PracticeSession
          exercises={session.exercises}
          title={session.title}
          activityType={session.type}
          refId={session.ai ? "ai-practice" : "practice"}
          lessonIdFor={(exercise) =>
            exerciseIndex.get(exercise.id)?.lessonId ?? "ai-practice"
          }
          skill="review"
          onDone={() => {}}
        />
      </div>
    );

  // One big thing to do (a mixed review), then mistakes and flashcards; topics to revise only when there are some.
  return (
    <div>
      <h1 className="sr-only">{t("nav.practise")}</h1>
      <section
        aria-labelledby="practise-mixed"
        className="rounded-[1.5rem] bg-primary-soft p-6 sm:p-7"
      >
        <div className="flex items-start gap-4">
          <span
            className="grid size-13 shrink-0 place-items-center rounded-2xl bg-surface text-primary-text shadow-card"
            aria-hidden
          >
            <Shuffle className="size-6" />
          </span>
          <div className="min-w-0 flex-1">
            <h2
              id="practise-mixed"
              className="text-[1.45rem] leading-snug font-semibold tracking-[-0.01em]"
            >
              {t("practise.mixed")}
            </h2>
            <p className="mt-0.5 text-muted">{t("practise.mixedBody")}</p>
          </div>
        </div>
        {lessonsFailed && !mixed.length ? (
          <LoadFailed className="mt-6" retry={() => setLessonsAttempt((n) => n + 1)} />
        ) : (
          <Button
            size="lg"
            iconEnd={ArrowRight}
            className="mt-6 w-full sm:w-auto"
            disabled={!mixed.length}
            onClick={() =>
              setSession({
                title: t("practise.mixed"),
                exercises: mixed,
                type: "review",
              })
            }
          >
            {t("common.start")}
          </Button>
        )}
      </section>
      <ul className="card mt-5 divide-y divide-border overflow-hidden">
        {mistakes.length > 0 && (
          <ReviewRow
            icon={RotateCcw}
            title={t("practise.mistakes")}
            body={t(
              mistakes.length > 1
                ? "practise.mistakesMany"
                : "practise.mistakesOne",
              { n: mistakes.length },
            )}
            badge={String(mistakes.length)}
            onClick={() =>
              setSession({
                title: t("practise.mistakeReview"),
                exercises: mistakes,
                type: "review",
              })
            }
          />
        )}
        <ReviewRow
          icon={BookMarked}
          title={t("practise.flashcards")}
          body={t("practise.flashcardsBody")}
          to="/vocabulary?review=1"
        />
      </ul>
      {topics.length > 0 && (
        <Section title={t("practise.topics")} id="practise-topics">
          <ul className="card divide-y divide-border overflow-hidden">
            {topics.map((topic) => (
              <li key={topic.lessonId}>
                <Link
                  to={
                    topic.lessonId.startsWith("grammar:")
                      ? `/grammar/${topic.lessonId.slice(8)}`
                      : `/learn/${topic.lessonId}`
                  }
                  className="group flex items-center gap-4 px-5 py-4 hover:bg-surface-2/60"
                >
                  <Target className="size-5 shrink-0 text-accent" aria-hidden />
                  <span className="min-w-0 flex-1">
                    <span className="block font-medium">
                      <span lang="en">{topic.title}</span>
                    </span>
                    <span className="block text-sm text-muted">
                      {t("practise.accuracy", {
                        pct: Math.round(topic.accuracy * 100),
                        n: topic.attempts,
                      })}
                    </span>
                  </span>
                  <ChevronRight
                    className="size-4.5 shrink-0 text-muted rtl:-scale-x-100"
                    aria-hidden
                  />
                </Link>
              </li>
            ))}
          </ul>
        </Section>
      )}
      <CustomPractice onStart={setSession} />
    </div>
  );
}

/** One quick review in the list: a whole-row button or link. */
function ReviewRow({
  icon: Icon,
  title,
  body,
  badge,
  onClick,
  to,
}: {
  icon: LucideIcon;
  title: string;
  body: string;
  badge?: string;
  onClick?: () => void;
  to?: string;
}) {
  const inner = (
    <>
      <span
        className="relative grid size-11 shrink-0 place-items-center rounded-xl bg-surface-2 text-primary-text"
        aria-hidden
      >
        <Icon className="size-5" />
        {badge && (
          <span className="absolute -end-1.5 -top-1.5 grid min-w-5 place-items-center rounded-full bg-primary px-1 text-[0.68rem] font-semibold text-on-primary">
            {badge}
          </span>
        )}
      </span>
      <span className="min-w-0 flex-1">
        <span className="block font-medium">{title}</span>
        <span className="block text-sm text-muted">{body}</span>
      </span>
      <ChevronRight
        className="size-4.5 shrink-0 text-muted transition-transform group-hover:translate-x-0.5 rtl:-scale-x-100 rtl:group-hover:-translate-x-0.5"
        aria-hidden
      />
    </>
  );
  const row =
    "group flex w-full items-center gap-4 px-5 py-4 text-start hover:bg-surface-2/60";
  return (
    <li>
      {to ? (
        <Link to={to} className={row}>
          {inner}
        </Link>
      ) : (
        <button type="button" onClick={onClick} className={row}>
          {inner}
        </button>
      )}
    </li>
  );
}

/** Five AI-written multiple-choice questions on a topic the learner types. */
function CustomPractice({ onStart }: { onStart: (session: Session) => void }) {
  const t = useTranslate();
  const profile = useAiProfile();
  const online = useOnline();
  const [topic, setTopic] = useState("");
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const create = async () => {
    setCreating(true);
    setError(null);
    try {
      const raw = await postJson("/api/ai/exercises", {
        profile,
        topic: topic.trim(),
        count: 5,
      });
      const parsed = generatedExerciseSchema.safeParse(raw);
      if (!parsed.success) throw Error("invalid");
      const stamp = Date.now();
      const exercises: Exercise[] = parsed.data.exercises
        .filter((q) => q.answerIndex < q.options.length)
        .map((q, i) => ({
          id: `ai:${stamp}:${i}`,
          type: "mc",
          prompt: q.question,
          options: q.options,
          answer: q.answerIndex,
          explanation: q.explanation,
        }));
      if (!exercises.length) throw Error("empty");
      onStart({
        title: t("practise.aiTitle", { topic: topic.trim() }),
        exercises,
        type: "review",
        ai: true,
      });
    } catch (err) {
      setError(
        err instanceof Error &&
          (err.message === "invalid" || err.message === "empty")
          ? t("practise.aiInvalid")
          : aiErrorMessage(err),
      );
    } finally {
      setCreating(false);
    }
  };
  return (
    <Section
      title={t("practise.custom")}
      id="practise-custom"
      action={
        !online && (
          <span className="text-sm text-muted">{t("common.needsInternet")}</span>
        )
      }
    >
      <div className="card p-5 sm:p-6">
        <p className="text-muted">{t("practise.customBody")}</p>
        <form
          className="mt-4 flex flex-col gap-2 sm:flex-row"
          onSubmit={(event) => {
            event.preventDefault();
            if (topic.trim().length >= 2) void create();
          }}
        >
          <label className="flex-1">
            <span className="sr-only">{t("practise.topicLabel")}</span>
            <input
              value={topic}
              onChange={(event) => setTopic(event.target.value)}
              maxLength={120}
              placeholder={t("practise.topicPlaceholder")}
              className="field h-11 w-full px-3.5"
            />
          </label>
          <Button
            type="submit"
            icon={Sparkles}
            disabled={creating || topic.trim().length < 2 || !online}
          >
            {creating ? t("practise.creating") : t("practise.create")}
          </Button>
        </form>
        {error && <p className="mt-3 text-sm text-danger">{error}</p>}
        {!online && (
          <div className="mt-3">
            <ButtonLink to="/learn" variant="ghost" size="sm">
              {t("practise.lessonsInstead")}
            </ButtonLink>
          </div>
        )}
      </div>
    </Section>
  );
}
