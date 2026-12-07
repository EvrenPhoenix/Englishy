import { useDeferredValue, useState } from "react";
import { BookMarked, Plus, Search, Trash } from "lucide-react";
import { LEVEL_LABELS } from "../../../../shared/constants";
import { usePreferences } from "../../components/PreferencesProvider";
import { useIntlLocale, useTranslate } from "../../i18n/provider";
import { EmptyState, Button, Dialog, classes } from "../../components/ui";
import {
  isDue,
  removeWord,
  wordStage,
  type SavedWord,
  type WordStage,
} from "../../lib/vocab";
import { AddWordDialog } from "./AddWordDialog";
import { stageColours, WordStageBar } from "../../components/WordStages";

export function Notebook({
  words,
  onBrowse,
}: {
  words: SavedWord[] | undefined;
  onBrowse: () => void;
}) {
  const [query, setQuery] = useState("");
  const search = useDeferredValue(query.toLowerCase().trim());
  const [adding, setAdding] = useState(false);
  const [removing, setRemoving] = useState<SavedWord | null>(null);
  const { prefs } = usePreferences();
  const t = useTranslate();
  const locale = useIntlLocale();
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
          <WordStageBar counts={counts} />
        </div>
      )}
      {words.length === 0 ? (
        <EmptyState
          icon={BookMarked}
          title={t("vocab.emptyTitle")}
          action={
            <div className="flex flex-wrap justify-center gap-2">
              <Button onClick={onBrowse}>{t("vocab.browseTopics")}</Button>
              <Button
                icon={Plus}
                variant="secondary"
                onClick={() => setAdding(true)}
              >
                {t("vocab.addWord")}
              </Button>
            </div>
          }
        >
          {t("vocab.emptyBody")}
        </EmptyState>
      ) : (
        // The search keeps room for its hint; on a narrow phone "Add word" moves under it.
        <div className="flex flex-wrap gap-2">
          <label className="relative min-w-0 flex-[1_1_11rem]">
            <span className="sr-only">{t("vocab.searchMine")}</span>
            <Search
              className="pointer-events-none absolute start-3 top-1/2 size-4.5 -translate-y-1/2 text-muted"
              aria-hidden
            />
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              type="search"
              placeholder={t("common.search")}
              className="field h-11 w-full ps-10 pe-3"
            />
          </label>
          <Button
            icon={Plus}
            variant="secondary"
            onClick={() => setAdding(true)}
          >
            {t("vocab.addWord")}
          </Button>
        </div>
      )}
      {words.length > 0 && (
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
                        title={t("vocab.ipa")}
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
                      aria-label={t("vocab.removeWord", { word: word.word })}
                      onClick={() => setRemoving(word)}
                    />
                  </div>
                </div>
                {/* A word the learner added has their own meaning, in any language: only bank words are marked English. */}
                <p className="mt-2.5" lang={word.custom ? undefined : "en"}>
                  {word.definition}
                </p>
                {word.translation && (
                  <p
                    className="mt-1 text-sm text-muted"
                    lang={prefs.nativeLanguage}
                  >
                    {word.translation}
                  </p>
                )}
                {word.examples[0] && (
                  <p className="mt-2 text-sm italic" lang="en">
                    {"“"}
                    {word.examples[0]}
                    {"”"}
                  </p>
                )}
                {(word.collocations?.length ||
                  word.synonyms?.length ||
                  word.antonyms?.length) && (
                  <p className="mt-2 text-sm text-muted">
                    {[
                      word.collocations?.length &&
                        t("vocab.oftenWith", {
                          words: word.collocations.join(", "),
                        }),
                      word.synonyms?.length &&
                        t("vocab.similar", {
                          words: word.synonyms.join(", "),
                        }),
                      word.antonyms?.length &&
                        t("vocab.opposite", {
                          words: word.antonyms.join(", "),
                        }),
                    ]
                      .filter(Boolean)
                      .join(" ")}
                  </p>
                )}
                <p className="mt-auto flex flex-wrap items-center gap-x-2 gap-y-1 pt-4 text-sm text-muted">
                  <span className="inline-flex items-center gap-1.5 text-text">
                    <span
                      className={classes(
                        "size-2 rounded-full",
                        stageColours[stage],
                      )}
                      aria-hidden
                    />
                    {t(`wordStage.${stage}` as const)}
                  </span>
                  {/* A word saved without a level (an older or hand-made record) still shows, without one. */}
                  {LEVEL_LABELS[word.level] && (
                    <>
                      <span aria-hidden>·</span>
                      <span>{LEVEL_LABELS[word.level].code}</span>
                    </>
                  )}
                  {word.custom && (
                    <>
                      <span aria-hidden>·</span>
                      <span>{t("vocab.myWord")}</span>
                    </>
                  )}
                  <span aria-hidden>·</span>
                  <span
                    className={
                      isDue(word.srs) ? "font-medium text-primary-text" : ""
                    }
                  >
                    {isDue(word.srs)
                      ? t("vocab.dueNow")
                      : t("vocab.nextReview", {
                          date: new Date(word.srs.due).toLocaleDateString(locale),
                        })}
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
        title={t("vocab.removeTitle", { word: removing?.word ?? "" })}
        footer={
          <>
            <Button variant="secondary" onClick={() => setRemoving(null)}>
              {t("common.cancel")}
            </Button>
            <Button
              variant="danger"
              onClick={() => {
                if (removing) void removeWord(removing.id);
                setRemoving(null);
              }}
            >
              {t("common.remove")}
            </Button>
          </>
        }
      >
        {t("vocab.removeBody")}
      </Dialog>
    </div>
  );
}
