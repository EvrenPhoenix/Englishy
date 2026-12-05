import { useDeferredValue, useState } from "react";
import { BookMarked, Layers, Plus, Search, Trash } from "lucide-react";
import { LEVEL_LABELS } from "../../../../shared/constants";
import { usePreferences } from "../../components/PreferencesProvider";
import { EmptyState, Button, Dialog, classes } from "../../components/ui";
import {
  isDue,
  removeWord,
  wordStage,
  type SavedWord,
  type WordStage,
} from "../../lib/vocab";
import { AddWordDialog } from "./AddWordDialog";

const stages = ["new", "learning", "reviewing", "mastered"] as const;
/** One quiet colour per stage, from grey (new) to teal (mastered). */
const stageColours: Record<WordStage, string> = {
  new: "bg-border-strong",
  learning: "bg-accent/70",
  reviewing: "bg-indigo/70",
  mastered: "bg-primary",
};

export function Notebook({
  words,
  onBrowse,
  onReview,
}: {
  words: SavedWord[] | undefined;
  onBrowse: () => void;
  onReview: () => void;
}) {
  const [query, setQuery] = useState("");
  const search = useDeferredValue(query.toLowerCase().trim());
  const [adding, setAdding] = useState(false);
  const [removing, setRemoving] = useState<SavedWord | null>(null);
  const { prefs } = usePreferences();
  if (!words) return null;
  const shown = words
    .filter(
      (word) =>
        !search ||
        [word.word, word.definition, word.translation ?? ""]
          .join(" ")
          .toLowerCase()
          .includes(search),
    )
    .sort((a, b) => a.word.localeCompare(b.word));
  const counts = words.reduce(
    (totals, word) => {
      totals[wordStage(word.srs)] += 1;
      return totals;
    },
    { new: 0, learning: 0, reviewing: 0, mastered: 0 } as Record<
      WordStage,
      number
    >,
  );
  return (
    <div className="space-y-5">
      {words.length > 0 && (
        <div className="card p-5 sm:p-6">
          <div
            className="flex h-2.5 overflow-hidden rounded-full bg-surface-3"
            aria-hidden
          >
            {stages.map((stage) =>
              counts[stage] ? (
                <span
                  key={stage}
                  className={stageColours[stage]}
                  style={{ width: `${(counts[stage] / words.length) * 100}%` }}
                />
              ) : null,
            )}
          </div>
          <ul className="mt-4 grid grid-cols-2 gap-x-6 gap-y-3 sm:grid-cols-4">
            {stages.map((stage) => (
              <li key={stage} className="flex items-center gap-2.5">
                <span
                  className={classes("size-2.5 shrink-0 rounded-full", stageColours[stage])}
                  aria-hidden
                />
                <span>
                  <span className="text-[1.35rem] leading-none font-semibold">
                    {counts[stage]}
                  </span>{" "}
                  <span className="text-sm text-muted capitalize">{stage}</span>
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}
      <div className="flex flex-col gap-2 sm:flex-row">
        <label className="relative flex-1">
          <span className="sr-only">Search your words</span>
          <Search
            className="pointer-events-none absolute start-3 top-1/2 size-4.5 -translate-y-1/2 text-muted"
            aria-hidden
          />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            type="search"
            placeholder="Search your words"
            className="field h-11 w-full ps-10 pe-3"
          />
        </label>
        <Button icon={Plus} variant="secondary" onClick={() => setAdding(true)}>
          Add a word
        </Button>
        <Button icon={Layers} onClick={onReview} disabled={!words.length}>
          Review
        </Button>
      </div>
      {words.length === 0 ? (
        <EmptyState
          icon={BookMarked}
          title="Your notebook is empty"
          action={<Button onClick={onBrowse}>Browse topics</Button>}
        >
          Save words from lessons or browse beginner topics. You can also add
          your own words.
        </EmptyState>
      ) : (
        <ul className="grid gap-3 pt-1 md:grid-cols-2">
          {shown.map((word) => {
            const stage = wordStage(word.srs);
            return (
              <li key={word.id} className="card flex flex-col p-5">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-lg font-semibold" lang="en">
                      {word.word}{" "}
                      <span className="text-sm font-normal text-muted">
                        {word.pos}
                      </span>
                    </p>
                    {word.ipa && (
                      <p
                        className="text-sm text-muted"
                        title="Broad British IPA"
                      >
                        {word.ipa}
                      </p>
                    )}
                  </div>
                  <div className="flex shrink-0 items-center gap-1">
                    <Button
                      variant="ghost"
                      size="sm"
                      icon={Trash}
                      aria-label={`Remove ${word.word}`}
                      onClick={() => setRemoving(word)}
                    />
                  </div>
                </div>
                <p className="mt-2.5">{word.definition}</p>
                {word.translation && (
                  <p
                    className="mt-1 text-sm text-muted"
                    lang={prefs.nativeLanguage}
                  >
                    {word.translation}
                  </p>
                )}
                {word.examples[0] && (
                  <p className="mt-2 text-sm italic">
                    {"“"}
                    {word.examples[0]}
                    {"”"}
                  </p>
                )}
                {(word.collocations?.length ||
                  word.synonyms?.length ||
                  word.antonyms?.length) && (
                  <p className="mt-2 text-sm text-muted">
                    {word.collocations?.length
                      ? `Often with: ${word.collocations.join(", ")}. `
                      : ""}
                    {word.synonyms?.length
                      ? `Similar: ${word.synonyms.join(", ")}. `
                      : ""}
                    {word.antonyms?.length
                      ? `Opposite: ${word.antonyms.join(", ")}.`
                      : ""}
                  </p>
                )}
                <p className="mt-auto flex flex-wrap items-center gap-x-2 gap-y-1 pt-4 text-sm text-muted">
                  <span className="inline-flex items-center gap-1.5 text-text capitalize">
                    <span
                      className={classes("size-2 rounded-full", stageColours[stage])}
                      aria-hidden
                    />
                    {stage}
                  </span>
                  <span aria-hidden>·</span>
                  <span>{LEVEL_LABELS[word.level].code}</span>
                  {word.custom && (
                    <>
                      <span aria-hidden>·</span>
                      <span>My word</span>
                    </>
                  )}
                  <span aria-hidden>·</span>
                  <span className={isDue(word.srs) ? "font-medium text-primary-text" : ""}>
                    {isDue(word.srs)
                      ? "Due now"
                      : `Next review ${new Date(word.srs.due).toLocaleDateString()}`}
                  </span>
                </p>
              </li>
            );
          })}
        </ul>
      )}
      <AddWordDialog open={adding} onClose={() => setAdding(false)} />
      <Dialog
        open={!!removing}
        onClose={() => setRemoving(null)}
        title={`Remove "${removing?.word}"?`}
        footer={
          <>
            <Button variant="secondary" onClick={() => setRemoving(null)}>
              Cancel
            </Button>
            <Button
              variant="danger"
              onClick={() => {
                if (removing) void removeWord(removing.id);
                setRemoving(null);
              }}
            >
              Remove
            </Button>
          </>
        }
      >
        Its review history will be deleted. You can save it again later.
      </Dialog>
    </div>
  );
}
