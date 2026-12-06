import { useSearchParams } from "react-router";
import { useTranslate } from "../../i18n/provider";
import { PageHeader, classes } from "../../components/ui";
import { usePageMeta } from "../../lib/use-page-meta";
import { useStoredValue } from "../../lib/use-stored-value";
import { learnerDatabase } from "../../lib/storage-keys";
import { isDue, readVocab } from "../../lib/vocab";
import { Notebook } from "./Notebook";
import { Browse } from "./Browse";
import { ReviewChooser } from "./Review";

type Tab = "notebook" | "review" | "browse";

export function VocabularyPage() {
  const t = useTranslate();
  usePageMeta({
    title: "English vocabulary",
    description:
      "Learn essential English words by topic with meanings, pronunciation, examples and spaced repetition review.",
    path: "/vocabulary",
  });
  const [params, setParams] = useSearchParams();
  const tab: Tab = params.get("review")
    ? "review"
    : params.get("tab") === "browse"
      ? "browse"
      : "notebook";
  const words = useStoredValue(
    learnerDatabase.stores.vocab,
    readVocab,
    undefined,
  );
  const due = (words ?? []).filter((word) => isDue(word.srs));
  const go = (next: Tab) =>
    setParams(
      next === "review"
        ? { review: "1" }
        : next === "browse"
          ? { tab: "browse" }
          : {},
      { replace: true },
    );
  return (
    <div>
      <PageHeader
        title={t("nav.vocabulary")}
        subtitle="Save words, review them with spaced repetition and track your mastery. Works offline."
      />
      <div
        role="tablist"
        aria-label="Vocabulary sections"
        className="relative mb-8 grid w-full grid-cols-3 gap-0.5 rounded-full bg-surface-2 p-1 sm:inline-flex sm:w-auto"
      >
        {(
          [
            ["notebook", `My words${words ? ` (${words.length})` : ""}`],
            ["review", `Review${due.length ? ` (${due.length})` : ""}`],
            ["browse", "Topics"],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={tab === id}
            onClick={() => go(id)}
            className={classes(
              "h-10 min-w-0 truncate rounded-full px-2 text-[0.9rem] font-medium whitespace-nowrap transition-colors sm:px-4 sm:text-[0.95rem]",
              tab === id
                ? "bg-raised text-text shadow-[0_1px_3px_#1a1c1b1f]"
                : "text-muted hover:text-text",
            )}
          >
            {label}
          </button>
        ))}
      </div>
      {tab === "notebook" && (
        <Notebook
          words={words}
          onBrowse={() => go("browse")}
          onReview={() => go("review")}
        />
      )}
      {tab === "browse" && (
        <Browse saved={new Set((words ?? []).map((word) => word.id))} />
      )}
      {tab === "review" && (
        <ReviewChooser words={words ?? []} onBrowse={() => go("browse")} />
      )}
    </div>
  );
}
