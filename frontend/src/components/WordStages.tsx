import { useTranslate } from "../i18n/provider";
import type { WordStage } from "../lib/vocab";
import { classes } from "./ui";

export const wordStages = ["new", "learning", "reviewing", "mastered"] as const;
/** One quiet colour per stage, from grey (new) to teal (mastered). */
export const stageColours: Record<WordStage, string> = {
  new: "bg-border-strong",
  learning: "bg-accent/70",
  reviewing: "bg-indigo/70",
  mastered: "bg-primary",
};

/** How many saved words are at each stage: one stacked bar and a legend with the numbers. */
export function WordStageBar({
  counts,
}: {
  counts: Record<WordStage, number>;
}) {
  const t = useTranslate();
  const total = wordStages.reduce((sum, stage) => sum + counts[stage], 0);
  return (
    <div>
      <div
        className="flex h-2.5 overflow-hidden rounded-full bg-surface-3"
        aria-hidden
      >
        {wordStages.map((stage) =>
          counts[stage] ? (
            <span
              key={stage}
              className={stageColours[stage]}
              style={{ width: `${(counts[stage] / total) * 100}%` }}
            />
          ) : null,
        )}
      </div>
      <ul className="mt-4 grid grid-cols-2 gap-x-6 gap-y-3 sm:grid-cols-4">
        {wordStages.map((stage) => (
          <li key={stage} className="flex items-center gap-2.5">
            <span
              className={classes(
                "size-2.5 shrink-0 rounded-full",
                stageColours[stage],
              )}
              aria-hidden
            />
            <span>
              <span className="text-[1.35rem] leading-none font-semibold">
                {counts[stage]}
              </span>{" "}
              <span className="text-sm text-muted">
                {t(`wordStages.${stage}` as const)}
              </span>
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
