import { useCallback, useMemo, useState } from "react";
import { Link } from "react-router";
import {
  ArrowLeft,
  BookMarked,
  ChevronRight,
  RotateCcw,
  Shuffle,
  Sparkles,
  Target,
  type LucideIcon,
} from "lucide-react";
import { generatedExerciseSchema } from "../../../shared/schemas";
import { lessons } from "../data/lessons";
import { grammar } from "../data/grammar";
import type { Exercise } from "../data/types";
import { useTranslate } from "../i18n/provider";
import {
  PageHeader,
  Section,
  Button,
  ButtonLink,
  Notice,
  classes,
} from "../components/ui";
import { PracticeSession } from "../components/PracticeSession";
import { usePageMeta } from "../lib/use-page-meta";
import { useAiProfile } from "../lib/use-ai-profile";
import { useOnline } from "../lib/use-online";
import { useStoredValue } from "../lib/use-stored-value";
import { readProgressRecords } from "../lib/database";
import { learnerDatabase } from "../lib/storage-keys";
import { revisionTopics } from "../lib/progress-stats";
import { seedFromId, seededShuffle } from "../lib/validate";
import { aiErrorMessage, postJson } from "../lib/ai";

/** Every course and grammar exercise by id, with the lesson its results belong to. */
const exerciseIndex = new Map<
  string,
  { exercise: Exercise; lessonId: string }
>();
for (const lesson of lessons)
  for (const exercise of lesson.exercises)
    exerciseIndex.set(exercise.id, { exercise, lessonId: lesson.id });
for (const topic of grammar)
  for (const exercise of topic.exercises)
    exerciseIndex.set(exercise.id, {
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

export function PractisePage() {
  const t = useTranslate();
  usePageMeta({ title: t("nav.practise"), noindex: true });
  const read = useCallback(async () => {
    const { results, lessons: progress } = await readProgressRecords();
    return { results, lessons: progress };
  }, []);
  const records = useStoredValue(stores, read, undefined);
  const [session, setSession] = useState<Session | null>(null);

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
  }, [records]);
  // Ten questions from started lessons (or the first lessons), reshuffled daily.
  const mixed = useMemo(() => {
    if (!records) return [];
    const started = new Set(records.lessons.map((row) => row.lessonId));
    const fromStarted = lessons
      .filter((lesson) => started.has(lesson.id))
      .flatMap((lesson) =>
        lesson.exercises.filter((e) => reviewable.has(e.type)),
      );
    const pool =
      fromStarted.length >= 5
        ? fromStarted
        : lessons
            .slice(0, 4)
            .flatMap((lesson) =>
              lesson.exercises.filter((e) => reviewable.has(e.type)),
            );
    return seededShuffle(pool, seedFromId(new Date().toDateString())).slice(
      0,
      10,
    );
  }, [records]);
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
            <Notice tone="info" title="AI-generated questions">
              These questions were written by AI and checked automatically for
              format. They may occasionally contain mistakes.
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

  return (
    <div>
      <PageHeader
        title={t("nav.practise")}
        subtitle="Short, focused practice built from what you have actually studied."
      />
      <ul className="card divide-y divide-border overflow-hidden">
        <ReviewRow
          icon={RotateCcw}
          title="Review your mistakes"
          body={
            mistakes.length
              ? `${mistakes.length} question${mistakes.length > 1 ? "s" : ""} you answered incorrectly last time.`
              : "No open mistakes. When you get something wrong, it will appear here."
          }
          badge={mistakes.length ? String(mistakes.length) : undefined}
          onClick={
            mistakes.length
              ? () =>
                  setSession({
                    title: "Mistake review",
                    exercises: mistakes,
                    type: "review",
                  })
              : undefined
          }
        />
        <ReviewRow
          icon={Shuffle}
          title="Mixed review"
          body="Ten questions from lessons you have started (or the first lessons if you are new)."
          onClick={
            mixed.length
              ? () =>
                  setSession({
                    title: "Mixed review",
                    exercises: mixed,
                    type: "review",
                  })
              : undefined
          }
        />
        <ReviewRow
          icon={BookMarked}
          title="Flashcards"
          body="Review saved words with spaced repetition."
          to="/vocabulary?review=1"
        />
      </ul>
      <CustomPractice onStart={setSession} />
      <Section title="Topics to revise" id="practise-topics">
        {topics.length ? (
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
                  <Target
                    className="size-5 shrink-0 text-accent"
                    aria-hidden
                  />
                  <span className="min-w-0 flex-1">
                    <span className="block font-medium">{topic.title}</span>
                    <span className="block text-sm text-muted">
                      {Math.round(topic.accuracy * 100)}
                      {"% of "}
                      {topic.attempts}
                      {" recent answers"}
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
        ) : (
          <p className="tint px-5 py-4 text-muted">
            When a topic has several recent mistakes (under 70% correct), we
            will suggest it here.
          </p>
        )}
      </Section>
    </div>
  );
}

/** One quick review in the list: a whole-row button or link, quietly greyed when there is nothing to review. */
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
        className={classes(
          "relative grid size-11 shrink-0 place-items-center rounded-xl bg-surface-2",
          onClick || to ? "text-primary-text" : "text-muted",
        )}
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
      {(onClick || to) && (
        <ChevronRight
          className="size-4.5 shrink-0 text-muted transition-transform group-hover:translate-x-0.5 rtl:-scale-x-100 rtl:group-hover:-translate-x-0.5"
          aria-hidden
        />
      )}
    </>
  );
  const row = "group flex w-full items-center gap-4 px-5 py-4 text-start";
  return (
    <li>
      {to ? (
        <Link to={to} className={classes(row, "hover:bg-surface-2/60")}>
          {inner}
        </Link>
      ) : onClick ? (
        <button
          type="button"
          onClick={onClick}
          className={classes(row, "hover:bg-surface-2/60")}
        >
          {inner}
        </button>
      ) : (
        <div className={row}>{inner}</div>
      )}
    </li>
  );
}

/** Five AI-written multiple-choice questions on a topic the learner types. */
function CustomPractice({ onStart }: { onStart: (session: Session) => void }) {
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
        title: `AI practice: ${topic.trim()}`,
        exercises,
        type: "review",
        ai: true,
      });
    } catch (err) {
      setError(
        err instanceof Error &&
          (err.message === "invalid" || err.message === "empty")
          ? "The AI returned questions we could not check. Please try again."
          : aiErrorMessage(err),
      );
    } finally {
      setCreating(false);
    }
  };
  return (
    <Section
      title="Make your own with AI"
      id="practise-custom"
      action={
        !online && (
          <span className="text-sm text-muted">Needs internet</span>
        )
      }
    >
      <div className="card p-5 sm:p-6">
        <p className="text-muted">
          Type a topic, for example "past simple irregular verbs" or "words for
          the kitchen", and get five multiple-choice questions at your level.
        </p>
        <form
          className="mt-4 flex flex-col gap-2 sm:flex-row"
          onSubmit={(event) => {
            event.preventDefault();
            if (topic.trim().length >= 2) void create();
          }}
        >
          <label className="flex-1">
            <span className="sr-only">Practice topic</span>
            <input
              value={topic}
              onChange={(event) => setTopic(event.target.value)}
              maxLength={120}
              placeholder="Topic"
              className="field h-11 w-full px-3.5"
            />
          </label>
          <Button
            type="submit"
            icon={Sparkles}
            disabled={creating || topic.trim().length < 2 || !online}
          >
            {creating ? "Creating questions…" : "Create questions"}
          </Button>
        </form>
        {error && <p className="mt-3 text-sm text-danger">{error}</p>}
        {!online && (
          <div className="mt-3">
            <ButtonLink to="/learn" variant="ghost" size="sm">
              Continue with lessons instead
            </ButtonLink>
          </div>
        )}
      </div>
    </Section>
  );
}
