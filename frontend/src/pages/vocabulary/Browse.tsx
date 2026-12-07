import { useDeferredValue, useEffect, useMemo, useState } from "react";
import { BookmarkCheck, BookmarkPlus, Search } from "lucide-react";
import type { VocabularyWord } from "../../data/types";
import { loadWordBank } from "../../data/word-bank";
import { vocabularyTopics } from "../../data/vocabulary-topics";
import { usePreferences } from "../../components/PreferencesProvider";
import { useTranslate } from "../../i18n/provider";
import { classes, Button } from "../../components/ui";
import { contentIcon } from "../../components/content-icons";
import { LoadFailed } from "../../components/LoadFailed";
import { saveWord, wordFromBank } from "../../lib/vocab";

export function Browse({ saved }: { saved: Set<string> }) {
  const { prefs } = usePreferences();
  const t = useTranslate();
  const [topic, setTopic] = useState(vocabularyTopics[0].id);
  const [query, setQuery] = useState("");
  const search = useDeferredValue(query.toLowerCase().trim());
  const [vocabulary, setVocabulary] = useState<VocabularyWord[]>([]);
  // The word bank downloads with the page; offline before it ever did, it fails until the learner tries again.
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    let active = true;
    loadWordBank().then(
      (bank) => active && setVocabulary(bank),
      () => active && setFailed(true),
    );
    return () => {
      active = false;
    };
  }, [attempt]);
  const shown = useMemo(
    () =>
      vocabulary.filter((entry) =>
        search
          ? [entry.word, entry.definition, ...Object.values(entry.translations)]
              .join(" ")
              .toLowerCase()
              .includes(search)
          : entry.topic === topic,
      ),
    [vocabulary, topic, search],
  );
  const language =
    prefs.nativeLanguage !== "en" && prefs.nativeLanguage !== "other"
      ? prefs.nativeLanguage
      : null;
  if (failed)
    return (
      <LoadFailed
        retry={() => {
          setFailed(false);
          setAttempt((n) => n + 1);
        }}
      />
    );
  return (
    <div>
      <label className="relative mb-4 block">
        <span className="sr-only">{t("vocab.searchAll")}</span>
        <Search
          className="pointer-events-none absolute start-3 top-1/2 size-4.5 -translate-y-1/2 text-muted"
          aria-hidden
        />
        <input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          type="search"
          placeholder={t("vocab.searchPlaceholder", { n: vocabulary.length })}
          className="field h-11 w-full ps-10 pe-3"
        />
      </label>
      {!search && (
        <div
          className="-mx-1 mb-6 flex gap-2 overflow-x-auto px-1 py-1 sm:flex-wrap sm:overflow-visible"
          role="group"
          aria-label={t("vocab.topics")}
        >
          {vocabularyTopics.map((item) => {
            const Icon = contentIcon(item.icon);
            return (
              <button
                key={item.id}
                type="button"
                aria-pressed={topic === item.id}
                onClick={() => setTopic(item.id)}
                className={classes(
                  "flex h-10 shrink-0 items-center gap-2 rounded-full px-4 text-[0.95rem] transition-colors",
                  topic === item.id
                    ? "bg-primary-soft font-medium text-primary-text"
                    : "bg-surface text-text/85 ring-1 ring-border hover:ring-border-strong",
                )}
              >
                <Icon className="size-4" aria-hidden />{" "}
                <span lang="en">{item.title}</span>
              </button>
            );
          })}
        </div>
      )}
      <ul className="grid gap-3 sm:grid-cols-2">
        {shown.map((entry) => {
          const isSaved = saved.has(`bank:${entry.id}`);
          const translation = language
            ? entry.translations[language as keyof typeof entry.translations]
            : undefined;
          return (
            <li key={entry.id} className="card flex flex-col p-5">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="text-lg font-semibold" lang="en">
                    {entry.word}
                  </p>
                  <p className="text-sm text-muted">
                    <span lang="en">{entry.pos}</span>
                    {" · "}
                    <span title={t("vocab.ipa")}>{entry.ipa}</span>
                  </p>
                </div>
                <Button
                  className="-me-2 -mt-1.5 shrink-0"
                  size="sm"
                  variant="ghost"
                  icon={isSaved ? BookmarkCheck : BookmarkPlus}
                  disabled={isSaved}
                  onClick={() =>
                    void saveWord(wordFromBank(entry, prefs.nativeLanguage))
                  }
                >
                  {isSaved ? t("settings.saved") : t("common.save")}
                </Button>
              </div>
              <p className="mt-2.5" lang="en">
                {entry.definition}
              </p>
              {language && translation && (
                <p className="mt-1 text-muted" lang={language}>
                  {translation}
                </p>
              )}
              <p className="mt-auto pt-3 text-sm text-muted italic" lang="en">
                {"“"}
                {entry.examples[0]}
                {"”"}
              </p>
            </li>
          );
        })}
      </ul>
      <p className="mt-8 text-sm text-muted">{t("vocab.ipaNote")}</p>
    </div>
  );
}
