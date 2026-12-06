import * as React from "react";
import { useNavigate, Link } from "react-router";
import {
  ArrowRight,
  ArrowUp,
  BookBookmark,
  Check,
  ChevronRight,
  Dumbbell,
  Flame,
  MailOpen,
  MessageCircle,
  Trophy,
  type LucideIcon,
} from "lucide-react";
import { LEVELS, LIMITS } from "../../../shared/constants";
import { scenarios } from "../data/scenarios";
import { useTranslate } from "../i18n/provider";
import { usePageMeta } from "../lib/use-page-meta";
import { nextLesson } from "../lib/course";
import {
  courseProgress,
  currentStreak,
  dailyTotals,
  revisionTopics,
} from "../lib/progress-stats";
import { progressStores, readProgressRecords } from "../lib/database";
import { useStoredValue } from "../lib/use-stored-value";
import { usePreferences } from "../components/PreferencesProvider";
import { classes, ButtonLink } from "../components/ui";
import { contentIcon } from "../components/content-icons";
import { ProgressBar } from "../components/ProgressIndicators";
function Skeleton({ className }: { className: string }) {
  return (
    <div
      aria-hidden
      className={classes("animate-pulse rounded-2xl bg-surface-2", className)}
    />
  );
}
function tutorLink(message: string) {
  return `/tutor?new=${Date.now().toString(36)}&q=${encodeURIComponent(message.slice(0, LIMITS.messageChars))}&send=1`;
}
/**
 * Home answers one question: what next? One lesson to start, a short list of other things worth doing today (words
 * to review only when some are due), and a box to ask the tutor anything.
 */
export function Dashboard() {
  const translate = useTranslate();
  usePageMeta({
    title: translate("nav.home"),
    noindex: true,
  });
  const records = useStoredValue(
    progressStores,
    readProgressRecords,
    undefined,
  );
  const hour = new Date().getHours();
  const greeting = translate(
    hour < 12
      ? "dashboard.morning"
      : hour < 18
        ? "dashboard.afternoon"
        : "dashboard.evening",
  );
  const isNewLearner = records ? records.activities.length === 0 : false;
  return (
    <div className="mx-auto max-w-2xl">
      {records ? (
        <DashboardOverview
          data={records}
          title={isNewLearner ? translate("dashboard.welcome") : greeting}
        />
      ) : (
        <div className="space-y-4">
          <Skeleton className="h-12 w-2/3" />
          <Skeleton className="h-56" />
        </div>
      )}
    </div>
  );
}
function DashboardOverview({
  data,
  title,
}: {
  data: Awaited<ReturnType<typeof readProgressRecords>>;
  title: string;
}) {
  const t = useTranslate();
  const { prefs } = usePreferences();
  const { activities, lessons, vocab, results } = data;
  const course = courseProgress(lessons);
  const next = nextLesson(prefs.level, course.completed);
  const minutes = dailyTotals(activities, 1)[0].minutes;
  const goal = prefs.dailyGoalMinutes;
  const due = vocab.filter((word) => new Date(word.srs.due) <= new Date()).length;
  const revision = revisionTopics(results);
  const streak = currentStreak(activities);
  const levelIndex = LEVELS.indexOf(prefs.level);
  const scenario =
    scenarios.filter((scenario) => LEVELS.indexOf(scenario.minLevel) <= Math.max(levelIndex, 1))[
      new Date().getDate() % 3
    ] ?? scenarios[0];
  const NextIcon = next ? contentIcon(next.icon) : Trophy;
  const saved = next ? lessons.find((lesson) => lesson.lessonId === next.id) : undefined;
  return (
    <div>
      <header className="mb-7">
        <h1 className="text-[2rem] leading-tight font-semibold tracking-[-0.02em] sm:text-[2.4rem]">{title}</h1>
        <p className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-[0.98rem] text-muted">
          {prefs.streaksEnabled && streak > 0 && (
            <span className="flex items-center gap-1.5 font-medium text-accent">
              <Flame aria-hidden className="size-4" />
              {t("home.streak", { n: streak })}
            </span>
          )}
          <span className="flex items-center gap-1.5">
            {minutes >= goal && <Check aria-hidden className="size-4 text-success" />}
            {minutes >= goal ? t("dashboard.goalReached") : t("dashboard.goalProgress", { done: minutes, goal })}
          </span>
        </p>
      </header>
      {!prefs.onboarding.completed && (
        <Link
          to="/start"
          className="group mb-5 flex items-center gap-4 rounded-[1.25rem] bg-surface-2 px-5 py-4 hover:bg-surface-3"
        >
          <span className="min-w-0 flex-1">
            <span className="block font-medium">{t("home.setupTitle")}</span>
            <span className="block text-sm text-muted">{t("home.setupBody")}</span>
          </span>
          <span className="shrink-0 text-sm font-medium text-primary-text">{t("home.setupCta")}</span>
          <ChevronRight aria-hidden className="size-4.5 shrink-0 text-primary-text rtl:-scale-x-100" />
        </Link>
      )}
      <section className="rounded-[1.5rem] bg-primary-soft p-6 sm:p-7" aria-labelledby="up-next">
        {next ? (
          <>
            <div className="flex items-start gap-4">
              <span
                className="grid size-13 shrink-0 place-items-center rounded-2xl bg-surface text-primary-text shadow-card"
                aria-hidden
              >
                <NextIcon className="size-6.5" />
              </span>
              <div className="min-w-0 flex-1">
                <p id="up-next" className="text-sm font-medium text-primary-text">
                  {saved ? t("lesson.inProgress") : t("learn.upNext")}
                  {" · "}
                  {t("common.minutes", { n: next.minutes })}
                </p>
                <h2 className="mt-0.5 text-[1.45rem] leading-snug font-semibold tracking-[-0.01em] text-balance">
                  {next.title}
                </h2>
              </div>
            </div>
            <ButtonLink to={`/learn/${next.id}`} size="lg" iconEnd={ArrowRight} className="mt-6 w-full sm:w-auto">
              {t(saved ? "dashboard.continue" : "common.start")}
            </ButtonLink>
          </>
        ) : (
          <div className="flex items-center gap-4">
            <span
              className="grid size-13 shrink-0 place-items-center rounded-2xl bg-surface text-primary-text shadow-card"
              aria-hidden
            >
              <NextIcon className="size-6.5" />
            </span>
            <p id="up-next" className="font-medium">
              {t("home.allDone")}
            </p>
          </div>
        )}
        <div className="mt-6 flex items-center gap-4">
          <ProgressBar
            value={course.completedCount / course.total}
            label={t("home.lessonsDone", { done: course.completedCount, total: course.total })}
            className="h-1.5 flex-1 bg-surface/80"
          />
          <Link to="/learn" className="shrink-0 rounded text-sm text-primary-text/80 hover:text-primary-text">
            {t("home.lessonsDone", { done: course.completedCount, total: course.total })}
          </Link>
        </div>
      </section>
      <section aria-labelledby="keep-going" className="mt-9">
        <h2 id="keep-going" className="mb-3 text-[1.1rem] font-semibold tracking-[-0.01em]">
          {t("dashboard.suggested")}
        </h2>
        <ul className="card divide-y divide-border overflow-hidden">
          {due > 0 && (
            <PracticeRow
              to="/vocabulary?review=1"
              icon={BookBookmark}
              title={t("home.review")}
              body={t("home.reviewDue", { n: due })}
              badge={String(due)}
            />
          )}
          <PracticeRow
            to="/practise"
            icon={Dumbbell}
            title={t("nav.practise")}
            body={revision.length ? `${revision.length} × ${revision[0].title}` : t("home.practiseBody")}
          />
          <PracticeRow to="/reallife" icon={MailOpen} title={t("nav.reallife")} body={t("home.realLifeBody")} />
          <PracticeRow
            to={`/conversation/${scenario.id}`}
            icon={MessageCircle}
            title={t("home.talk")}
            body={t("home.talkBody", { scenario: scenario.title })}
          />
        </ul>
      </section>
      <AskBar />
    </div>
  );
}
/** One line to ask the tutor anything; sending opens the tutor with the question. */
function AskBar() {
  const t = useTranslate();
  const navigate = useNavigate();
  const [message, setMessage] = React.useState("");
  const text = message.trim();
  return (
    <section className="mt-9" aria-labelledby="home-ask">
      <h2 id="home-ask" className="sr-only">
        {t("home.ask")}
      </h2>
      <form
        className="flex items-center gap-2 rounded-full border border-border bg-surface py-1.5 ps-5 pe-1.5 shadow-card transition-[border-color,box-shadow] focus-within:border-primary focus-within:shadow-[0_0_0_1px_var(--primary)]"
        onSubmit={(event) => {
          event.preventDefault();
          if (text) void navigate(tutorLink(text));
        }}
      >
        <label htmlFor="home-ask-input" className="sr-only">
          {t("chat.message")}
        </label>
        <input
          id="home-ask-input"
          data-composer
          value={message}
          onChange={(event) => setMessage(event.target.value)}
          maxLength={LIMITS.messageChars}
          placeholder={t("dashboard.askTutor")}
          lang="en"
          dir="auto"
          enterKeyHint="send"
          className="h-10 min-w-0 flex-1 bg-transparent text-text outline-none placeholder:text-muted"
        />
        <button
          type="submit"
          disabled={!text}
          aria-label={t("chat.send")}
          title={t("chat.send")}
          className={classes(
            "grid size-10 shrink-0 place-items-center rounded-full transition-[background-color,transform] active:scale-95",
            text ? "bg-primary text-on-primary hover:bg-primary-hover" : "bg-surface-3 text-muted",
          )}
        >
          <ArrowUp className="size-5" aria-hidden />
        </button>
      </form>
    </section>
  );
}
function PracticeRow({
  to,
  icon: Icon,
  title,
  body,
  badge,
}: {
  to: string;
  icon: LucideIcon;
  title: string;
  body: string;
  badge?: string;
}) {
  return (
    <li>
      <Link to={to} className="group flex items-center gap-4 px-5 py-4 transition-colors hover:bg-surface-2/60">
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
          <span className="line-clamp-2 text-sm text-muted">{body}</span>
        </span>
        <ChevronRight
          className="size-4.5 shrink-0 text-muted transition-transform group-hover:translate-x-0.5 rtl:-scale-x-100 rtl:group-hover:-translate-x-0.5"
          aria-hidden
        />
      </Link>
    </li>
  );
}
