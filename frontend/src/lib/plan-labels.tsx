import type { ReactNode } from "react";
import { Interpolate } from "../components/Interpolate";
import { useTranslate, type MessageKey } from "../i18n/provider";
import { stopPlace, type PlanStep } from "./today-plan";

/** How a step of today's plan reads: its title ("Lesson: Telling the time", the lesson's English title marked as
 * English) and the line under it. */
export function usePlanLabels() {
  const t = useTranslate();
  const named = (key: MessageKey, name: string) => (
    <Interpolate text={t(key)} values={{ title: <span lang="en">{name}</span> }} />
  );
  const title = (step: PlanStep): ReactNode => {
    if (step.kind === "review")
      return step.count
        ? t("today.reviewWords", { n: step.count })
        : t("today.reviewed");
    if (step.kind === "use")
      return step.practice === "role-play"
        ? named("today.useIt", step.title)
        : t("today.mixedReview");
    const kind = step.stop?.kind ?? "lesson";
    return named(`today.${kind}`, step.title);
  };
  const detail = (step: PlanStep) => {
    const parts = [t("common.minutes", { n: step.minutes })];
    if (step.kind === "learn" && step.stop) {
      const place = stopPlace(step.stop);
      parts.push(
        place.lesson
          ? t("today.where", { unit: place.unit, lesson: place.lesson })
          : t("today.whereUnit", { unit: place.unit }),
      );
    }
    if (step.kind === "use")
      parts.push(
        t(step.practice === "role-play" ? "today.rolePlay" : "today.quickQuestions"),
      );
    if (step.done) parts.push(t("today.done"));
    return parts.join(" · ");
  };
  return { title, short: title, detail };
}
