import * as React from "react";
import { useNavigate, Link } from "react-router";
import {
  ArrowRight,
  BookBookmark,
  Check,
  Dumbbell,
  Flame,
  Languages,
  MailOpen,
  MessageCircle,
  PenLine,
  Sparkles,
  Trophy,
  UtensilsCrossed,
  type LucideIcon,
} from "lucide-react";
import { LEVELS, LEVEL_LABELS, LIMITS } from "../../../shared/constants";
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
import { Composer, Suggestion } from "../components/Composer";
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
function tutorLink(message: string, send: boolean) {
  return `/tutor?new=${Date.now().toString(36)}&q=${encodeURIComponent(message.slice(0, LIMITS.messageChars))}${send ? "&send=1" : ""}`;
}
export function Dashboard() {
  const translate = useTranslate();
  const navigate = useNavigate();
  const [message, setMessage] = React.useState("");
  const [focusSignal, focusComposer] = React.useState(0);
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
  const openTutor = (text: string, send = true) =>
    void navigate(tutorLink(text, send));
  const composer = (
    <section className="mt-12" aria-labelledby={"dashboard-tutor"}>
      <div>
        <h2
          id={"dashboard-tutor"}
          className="text-[1.2rem] font-semibold tracking-[-0.01em]"
        >
          {translate("home.ask")}
        </h2>
        <Composer
          size="lg"
          className="mt-4"
          value={message}
          onChange={setMessage}
          onSubmit={() => openTutor(message.trim())}
          label={translate("chat.message")}
          placeholder={translate("home.placeholder")}
          maxLength={LIMITS.messageChars}
          focusSignal={focusSignal}
          inputLang="en"
        />
        <div className="mt-4 flex flex-wrap gap-2">
          <Suggestion
            icon={Languages}
            onClick={() => openTutor(translate("home.chip1"))}
          >
            {translate("home.chip1")}
          </Suggestion>
          <Suggestion
            icon={PenLine}
            onClick={() => {
              (setMessage(translate("home.chip2Prompt")),
                focusComposer((signal) => signal + 1));
            }}
          >
            {translate("home.chip2")}
          </Suggestion>
          <Suggestion
            icon={Sparkles}
            onClick={() => openTutor(translate("home.chip3"))}
          >
            {translate("home.chip3")}
          </Suggestion>
          <Suggestion
            icon={UtensilsCrossed}
            onClick={() => void navigate("/conversation/ordering-food")}
          >
            {translate("home.chip4")}
          </Suggestion>
        </div>
      </div>
    </section>
  );
  return (
    <div className="mx-auto max-w-4xl">
      {records ? (
        <DashboardOverview
          data={records}
          composer={composer}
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
  composer,
  title,
}: {
  data: Awaited<ReturnType<typeof readProgressRecords>>;
  composer: React.ReactNode;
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
  const level = LEVEL_LABELS[prefs.level];
  return (
    <div className="animate-fade-up">
      <header className="mb-8">
        <h1 className="text-[2rem] leading-tight font-semibold tracking-[-0.02em] sm:text-[2.6rem]">{title}</h1>
        <p className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-1.5 text-[0.98rem] text-muted">
          <Link to="/settings" className="rounded hover:text-text">
            {level.code} · {t(`level.${prefs.level}`)}
          </Link>
          <span className="flex items-center gap-1.5">
            {minutes >= goal && <Check aria-hidden className="size-4 text-success" />}
            {minutes >= goal ? t("dashboard.goalReached") : t("dashboard.goalProgress", { done: minutes, goal })}
          </span>
          {prefs.streaksEnabled && streak > 0 && (
            <span className="flex items-center gap-1.5 text-accent">
              <Flame aria-hidden className="size-4" />
              {t("home.streak", { n: streak })}
            </span>
          )}
        </p>
      </header>
      {!prefs.onboarding.completed && (
        <div className="tint mb-6 flex flex-wrap items-center justify-between gap-3 px-5 py-4">
          <div className="min-w-0">
            <p className="font-medium">{t("home.setupTitle")}</p>
            <p className="text-sm text-muted">{t("home.setupBody")}</p>
          </div>
          <ButtonLink to="/start" size="sm" variant="secondary" iconEnd={ArrowRight}>
            {t("home.setupCta")}
          </ButtonLink>
        </div>
      )}
      <section className="card p-6 sm:p-8" aria-labelledby="up-next">
        {next ? (
          <div className="flex flex-col gap-6 sm:flex-row sm:items-center">
            <span
              className="grid size-14 shrink-0 place-items-center rounded-2xl bg-primary-soft text-primary-text"
              aria-hidden
            >
              <NextIcon className="size-7" />
            </span>
            <div className="min-w-0 flex-1">
              <p id="up-next" className="text-sm font-medium text-primary-text">
                {saved ? t("lesson.inProgress") : t("learn.upNext")}
              </p>
              <h2 className="mt-1 text-[1.5rem] leading-snug font-semibold tracking-[-0.01em]">{next.title}</h2>
              <p className="mt-1.5 text-muted">
                {next.objectives.slice(0, 2).join(" · ")}
                <span className="whitespace-nowrap">
                  {" · "}
                  {t("common.minutes", { n: next.minutes })}
                </span>
              </p>
            </div>
            <ButtonLink to={`/learn/${next.id}`} size="lg" iconEnd={ArrowRight} className="self-start sm:self-center">
              {t(saved ? "dashboard.continue" : "common.start")}
            </ButtonLink>
          </div>
        ) : (
          <div className="flex items-center gap-4">
            <span
              className="grid size-14 shrink-0 place-items-center rounded-2xl bg-primary-soft text-primary-text"
              aria-hidden
            >
              <NextIcon className="size-7" />
            </span>
            <p id="up-next" className="font-medium">
              {t("home.allDone")}
            </p>
          </div>
        )}
        <div className="mt-7 flex items-center gap-4">
          <ProgressBar
            value={course.completedCount / course.total}
            label={t("home.lessonsDone", { done: course.completedCount, total: course.total })}
            className="h-1.5 flex-1"
          />
          <Link to="/learn" className="shrink-0 rounded text-sm text-muted hover:text-text">
            {t("home.lessonsDone", { done: course.completedCount, total: course.total })}
          </Link>
        </div>
      </section>
      <section aria-labelledby="keep-going" className="mt-10">
        <h2 id="keep-going" className="mb-4 text-[1.2rem] font-semibold tracking-[-0.01em]">
          {t("dashboard.suggested")}
        </h2>
        <ul className="grid gap-3 sm:grid-cols-2">
          <PracticeCard to="/reallife" icon={MailOpen} title={t("nav.reallife")} body={t("home.realLifeBody")} />
          <PracticeCard
            to="/vocabulary?review=1"
            icon={BookBookmark}
            title={t("home.review")}
            body={due > 0 ? t("home.reviewDue", { n: due }) : t("home.reviewNone")}
            badge={due > 0 ? String(due) : undefined}
          />
          <PracticeCard
            to="/practise"
            icon={Dumbbell}
            title={t("nav.practise")}
            body={revision.length ? `${revision.length} × ${revision[0].title}` : t("home.practiseBody")}
          />
          <PracticeCard
            to={`/conversation/${scenario.id}`}
            icon={MessageCircle}
            title={t("home.talk")}
            body={t("home.talkBody", { scenario: scenario.title })}
          />
        </ul>
      </section>
      {composer}
    </div>
  );
}
function PracticeCard({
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
      <Link to={to} className="card card-hover group flex h-full items-center gap-4 p-4 sm:p-5">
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
          <span className="line-clamp-2 block text-sm text-muted">{body}</span>
        </span>
        <ArrowRight
          className="size-4.5 shrink-0 text-muted transition-transform group-hover:translate-x-0.5 rtl:-scale-x-100 rtl:group-hover:-translate-x-0.5"
          aria-hidden
        />
      </Link>
    </li>
  );
}
