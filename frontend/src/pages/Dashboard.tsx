import * as React from "react";
import { useNavigate, Link } from "react-router";
import { ArrowRight, ArrowUp, Check, ChevronRight, Flame } from "lucide-react";
import { LIMITS } from "../../../shared/constants";
import { useTranslate } from "../i18n/provider";
import { usePageMeta } from "../lib/use-page-meta";
import { currentStreak, dailyTotals } from "../lib/progress-stats";
import { lessonsForUnit, stopPath, unitNumber, unitStatus } from "../lib/course";
import { useTodayPlan } from "../lib/use-today-plan";
import { usePlanLabels } from "../lib/plan-labels";
import type { TodayPlan } from "../lib/today-plan";
import type { readProgressRecords } from "../lib/database";
import { usePreferences } from "../components/PreferencesProvider";
import { classes, ButtonLink } from "../components/ui";
import { ProgressBar, ProgressRing } from "../components/ProgressIndicators";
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
 * Home is "Today": one plan for the day with up to three steps in order (review the words that are due, the next
 * stop on the road, then a short task that uses it) and one button that always leads to the next step. Under it,
 * where the learner is on the road, and a box to ask the tutor anything.
 */
export function Dashboard() {
  const translate = useTranslate();
  usePageMeta({
    title: translate("nav.home"),
    noindex: true,
  });
  const today = useTodayPlan();
  const hour = new Date().getHours();
  const greeting = translate(
    hour < 12
      ? "dashboard.morning"
      : hour < 18
        ? "dashboard.afternoon"
        : "dashboard.evening",
  );
  const isNewLearner = today ? today.records.activities.length === 0 : false;
  return (
    <div className="mx-auto max-w-2xl">
      {today ? (
        <DashboardOverview
          records={today.records}
          plan={today.plan}
          title={isNewLearner ? translate("dashboard.welcome") : greeting}
        />
      ) : (
        <div className="space-y-4">
          <Skeleton className="h-12 w-2/3" />
          <Skeleton className="h-72" />
        </div>
      )}
    </div>
  );
}
function DashboardOverview({
  records,
  plan,
  title,
}: {
  records: Awaited<ReturnType<typeof readProgressRecords>>;
  plan: TodayPlan;
  title: string;
}) {
  const t = useTranslate();
  const labels = usePlanLabels();
  const { prefs } = usePreferences();
  const minutes = dailyTotals(records.activities, 1)[0].minutes;
  const goal = prefs.dailyGoalMinutes;
  const streak = currentStreak(records.activities);
  // The time today's plan still needs: steps already done don't count.
  const total = plan.steps.filter((step) => !step.done).reduce((sum, step) => sum + step.minutes, 0);
  const { road } = plan;
  const done = new Set(
    records.lessons
      .filter((row) => row.status === "completed")
      .map((row) => row.lessonId),
  );
  const unit = road?.unit;
  const status = unit && unitStatus(unit.id, done);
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
      <section className="rounded-[1.5rem] bg-primary-soft p-5 sm:p-7" aria-labelledby="today-plan">
        <div className="flex items-center gap-4">
          <ProgressRing
            value={plan.steps.length ? plan.done / plan.steps.length : 1}
            size={60}
            stroke={6}
            label={t("today.stepsDone", { done: plan.done, total: plan.steps.length })}
          >
            {plan.done}
            {"/"}
            {plan.steps.length}
          </ProgressRing>
          <div className="min-w-0">
            <h2 id="today-plan" className="text-[1.35rem] leading-snug font-semibold tracking-[-0.01em]">
              {t("today.plan")}
            </h2>
            <p className="text-sm text-primary-text/80">
              {plan.next ? t("today.about", { n: total }) : t("today.allDone")}
            </p>
          </div>
        </div>
        <ol className="mt-5 space-y-2">
          {plan.steps.map((step, index) => {
            const isNext = step === plan.next;
            return (
              <li key={step.kind}>
                <Link
                  to={step.to}
                  className={classes(
                    "group flex items-center gap-3.5 rounded-2xl bg-surface px-4 py-3.5 transition-shadow hover:shadow-card",
                    isNext && "ring-2 ring-primary/35",
                  )}
                >
                  <span
                    aria-hidden
                    className={classes(
                      "grid size-8 shrink-0 place-items-center rounded-full text-sm font-semibold tabular-nums",
                      step.done
                        ? "bg-success-soft text-success"
                        : isNext
                          ? "bg-primary text-on-primary"
                          : "bg-surface-2 text-muted",
                    )}
                  >
                    {step.done ? <Check className="size-4.5" strokeWidth={2.6} /> : index + 1}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className={classes("block leading-snug font-medium", step.done && "text-muted")}>
                      {labels.title(step)}
                    </span>
                    <span className="block text-sm text-muted">{labels.detail(step)}</span>
                  </span>
                  <ChevronRight
                    aria-hidden
                    className="size-4.5 shrink-0 text-muted transition-transform group-hover:translate-x-0.5 rtl:-scale-x-100 rtl:group-hover:-translate-x-0.5"
                  />
                </Link>
              </li>
            );
          })}
        </ol>
        {plan.next ? (
          <ButtonLink to={plan.next.to} size="lg" iconEnd={ArrowRight} className="mt-6 w-full sm:w-auto">
            {t("common.continue")}
          </ButtonLink>
        ) : (
          road && (
            <ButtonLink to={stopPath(road)} size="lg" variant="secondary" iconEnd={ArrowRight} className="mt-6 w-full sm:w-auto">
              {t("today.keepGoing")}
            </ButtonLink>
          )
        )}
      </section>
      {unit && status && road && (
        <Link
          to={`/learn#${unit.id}`}
          className="group mt-4 flex items-center gap-4 rounded-[1.25rem] px-5 py-4 ring-1 ring-border hover:bg-surface-2/60"
        >
          <span className="min-w-0 flex-1">
            <span className="block font-medium">
              {t("learn.unit", { n: unitNumber(unit) })}
              {" · "}
              <span lang="en">{unit.title}</span>
            </span>
            <span className="block text-sm text-muted">
              {road.kind === "lesson"
                ? t("learn.lessonOf", { n: road.lesson.number, total: lessonsForUnit(unit.id).length })
                : t(road.kind === "story" ? "learn.storyNext" : "learn.checkpointNext")}
            </span>
            <ProgressBar
              value={status.completed / status.lessons}
              label={`${status.completed} / ${status.lessons}`}
              className="mt-2.5 h-1.5 w-full max-w-60"
            />
          </span>
          <ChevronRight aria-hidden className="size-4.5 shrink-0 text-muted rtl:-scale-x-100" />
        </Link>
      )}
      {!road && <p className="mt-4 px-1 text-muted">{t("home.allDone")}</p>}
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
          className="h-10 min-w-0 flex-1 bg-transparent text-ellipsis text-text outline-none placeholder:text-muted placeholder:text-ellipsis"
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
