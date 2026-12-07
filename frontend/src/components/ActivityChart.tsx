import * as React from "react";
import { useIntlLocale, useTranslate } from "../i18n/provider";
import type { DayTotal } from "../lib/progress-stats";
import { classes } from "./ui";

/** Minutes learned per day as bars, with the daily goal as a dashed line. Its text stays full size at any width. */
export function ActivityChart({
  days,
  goal,
}: {
  days: DayTotal[];
  goal: number;
}) {
  const t = useTranslate();
  const locale = useIntlLocale();
  const [activeIndex, setActiveIndex] = React.useState<number | null>(null);
  const [showTable, setShowTable] = React.useState(false);
  const scaleMax =
    Math.ceil(Math.max(goal, ...days.map((day) => day.minutes), 5) / 5) * 5;
  const dayLabel = (day: string) =>
    new Date(`${day}T12:00:00`).toLocaleDateString(locale, {
      weekday: "short",
      day: "numeric",
    });
  const active = activeIndex === null ? null : days[activeIndex];
  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-x-4">
        <p className="flex items-center gap-2 text-sm text-muted">
          <span
            className="w-5 border-t-2 border-dashed border-muted/70"
            aria-hidden
          />
          {t("chart.dailyGoal", { n: goal })}
        </p>
        <button
          type="button"
          className="-me-2 inline-flex min-h-11 items-center rounded-lg px-2 text-sm text-primary-text hover:underline"
          onClick={() => setShowTable(!showTable)}
          aria-pressed={showTable}
        >
          {showTable ? t("chart.showChart") : t("chart.showTable")}
        </button>
      </div>
      {showTable ? (
        <table className="mt-2 w-full text-[0.95rem]">
          <caption className="sr-only">{t("chart.caption")}</caption>
          <thead>
            <tr className="text-sm text-muted">
              <th className="py-1.5 text-start font-medium">{t("chart.day")}</th>
              <th className="py-1.5 text-end font-medium">{t("chart.minutes")}</th>
              <th className="py-1.5 text-end font-medium">
                {t("chart.activities")}
              </th>
            </tr>
          </thead>
          <tbody>
            {days.map((day) => (
              <tr key={day.day} className="border-t border-border">
                <td className="py-2">{dayLabel(day.day)}</td>
                <td className="py-2 text-end tabular-nums">{day.minutes}</td>
                <td className="py-2 text-end tabular-nums">{day.activities}</td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : (
        <div
          className="relative mt-3"
          role="group"
          aria-label={t("chart.summary", {
            n: days.length,
            table: t("chart.showTable"),
          })}
        >
          {/* The day under the pointer or focus, above the bars. */}
          <p
            className="h-6 text-sm text-muted"
            role="status"
            aria-live="polite"
          >
            {active && (
              <>
                <span className="font-medium text-text">
                  {dayLabel(active.day)}
                </span>
                {" · "}
                {t("common.minutes", { n: active.minutes })}
                {" · "}
                {t(
                  active.activities === 1 ? "chart.activity" : "chart.activityMany",
                  { n: active.activities },
                )}
              </>
            )}
          </p>
          <div className="relative mt-2 h-36 border-b border-border-strong">
            {goal <= scaleMax && (
              <div
                className="pointer-events-none absolute inset-x-0 border-t-2 border-dashed border-muted/40"
                style={{ bottom: `${(goal / scaleMax) * 100}%` }}
                aria-hidden
              />
            )}
            <div className="flex h-full items-end gap-1 sm:gap-1.5">
              {days.map((day, index) => (
                <div
                  key={day.day}
                  className={classes(
                    "flex h-full flex-1 items-end justify-center rounded-t-md outline-offset-2",
                    activeIndex === index && "bg-surface-2",
                  )}
                  onMouseEnter={() => setActiveIndex(index)}
                  onMouseLeave={() => setActiveIndex(null)}
                  onFocus={() => setActiveIndex(index)}
                  onBlur={() => setActiveIndex(null)}
                  tabIndex={0}
                  role="img"
                  aria-label={t("chart.dayMinutes", {
                    day: dayLabel(day.day),
                    n: day.minutes,
                  })}
                >
                  <div
                    className={classes(
                      "w-full max-w-7 rounded-t-md",
                      day.minutes > 0 ? "bg-chart-1" : "bg-transparent",
                      activeIndex !== null &&
                        activeIndex !== index &&
                        "opacity-55",
                    )}
                    style={{
                      height: `${Math.min(100, (day.minutes / scaleMax) * 100)}%`,
                    }}
                  />
                </div>
              ))}
            </div>
          </div>
          <div className="mt-1.5 flex gap-1 sm:gap-1.5" aria-hidden>
            {days.map((day) => (
              <span
                key={day.day}
                className="flex-1 text-center text-sm text-muted"
              >
                {new Date(`${day.day}T12:00:00`).toLocaleDateString(locale, {
                  weekday: "narrow",
                })}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
