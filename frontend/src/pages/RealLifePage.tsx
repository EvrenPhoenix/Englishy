import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
  type RefObject,
} from "react";
import type { z } from "zod";
import { Link } from "react-router";
import {
  BookOpenText,
  Check,
  Copy,
  History,
  MailOpen,
  Plus,
  Reply,
  Sparkles,
  Trash,
  TriangleAlert,
  X,
} from "lucide-react";
import { LIMITS, type ReplyTone } from "../../../shared/constants";
import {
  replyResultSchema,
  understandResultSchema,
  type RealLifeWord,
  type ReplyResult,
  type UnderstandResult,
} from "../../../shared/schemas";
import { useIntlLocale, useTranslate } from "../i18n/provider";
import { usePreferences } from "../components/PreferencesProvider";
import { Interpolate } from "../components/Interpolate";
import {
  Badge,
  Button,
  Notice,
  PageHeader,
  Segmented,
  classes,
} from "../components/ui";
import { aiErrorMessage, postJson } from "../lib/ai";
import { newId } from "../lib/activity";
import { useAiProfile } from "../lib/use-ai-profile";
import { useAiStatus } from "../lib/use-ai-status";
import { useOnline } from "../lib/use-online";
import { usePageMeta } from "../lib/use-page-meta";
import { sitePages } from "../data/page-meta";
import { useStoredValue } from "../lib/use-stored-value";
import { learnerDatabase } from "../lib/storage-keys";
import { readVocab } from "../lib/vocab";
import {
  explanationText,
  fixAsWord,
  forgetAllEntries,
  forgetEntry,
  realLifeExamples,
  rememberEntry,
  saveRealLifeWord,
  toneOptions,
  useRealLifeHistory,
  type RealLifeEntry,
} from "../lib/real-life";

type Mode = "understand" | "reply";

const textareaClass = "field mt-2 w-full p-4 text-[1.02rem] leading-relaxed";

export function RealLifePage() {
  const t = useTranslate();
  usePageMeta({ ...sitePages["/reallife"], path: "/reallife" });
  const { prefs } = usePreferences();
  const profile = useAiProfile();
  const online = useOnline();
  const status = useAiStatus();
  const history = useRealLifeHistory();
  const [mode, setMode] = useState<Mode>("understand");

  // Understand
  const [text, setText] = useState("");
  const [understood, setUnderstood] = useState<{
    id: string;
    text: string;
    result: UnderstandResult;
  } | null>(null);
  // Reply
  const [intent, setIntent] = useState("");
  const [received, setReceived] = useState("");
  const [showReceived, setShowReceived] = useState(false);
  const [tone, setTone] = useState<ReplyTone>("polite");
  const [replied, setReplied] = useState<{
    id: string;
    result: ReplyResult;
  } | null>(null);

  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const request = useRef<AbortController | null>(null);
  const resultRef = useRef<HTMLElement | null>(null);
  const intentRef = useRef<HTMLTextAreaElement | null>(null);
  useEffect(() => () => request.current?.abort(), []);

  const aiOff = !online || status?.available === false;
  const switchMode = (next: Mode) => {
    request.current?.abort();
    setError(null);
    setMode(next);
  };
  const showResult = () =>
    requestAnimationFrame(() =>
      resultRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }),
    );

  const run = async <T,>(url: string, body: unknown, schema: z.ZodType<T>) => {
    setBusy(true);
    setError(null);
    request.current = new AbortController();
    try {
      const parsed = schema.safeParse(
        await postJson(url, body, request.current.signal),
      );
      if (!parsed.success) throw Error("invalid");
      return parsed.data;
    } catch (err) {
      if (!request.current.signal.aborted)
        setError(
          err instanceof Error && err.message === "invalid"
            ? t("realLife.invalid")
            : aiErrorMessage(err),
        );
      return null;
    } finally {
      setBusy(false);
    }
  };

  const explain = async () => {
    const asked = text.trim();
    const result = await run(
      "/api/ai/understand",
      { profile, text: asked },
      understandResultSchema,
    );
    if (!result) return;
    const entry = { id: newId(), text: asked, result };
    setUnderstood(entry);
    if (prefs.saveConversations)
      rememberEntry({
        ...entry,
        mode: "understand",
        at: new Date().toISOString(),
      });
    showResult();
  };

  const writeReply = async () => {
    const said = intent.trim();
    const answering = received.trim();
    const result = await run(
      "/api/ai/reply",
      { profile, intent: said, received: answering || undefined, tone },
      replyResultSchema,
    );
    if (!result) return;
    const entry = { id: newId(), result };
    setReplied(entry);
    if (prefs.saveConversations)
      rememberEntry({
        ...entry,
        mode: "reply",
        intent: said,
        received: answering,
        tone,
        at: new Date().toISOString(),
      });
    showResult();
  };

  const replyTo = (message: string) => {
    setReceived(message);
    setShowReceived(true);
    setReplied(null);
    switchMode("reply");
    requestAnimationFrame(() => {
      intentRef.current?.focus();
      intentRef.current?.scrollIntoView({
        behavior: "smooth",
        block: "center",
      });
    });
  };

  const open = (entry: RealLifeEntry) => {
    setError(null);
    if (entry.mode === "understand") {
      setText(entry.text);
      setUnderstood({ id: entry.id, text: entry.text, result: entry.result });
      setMode("understand");
    } else {
      setIntent(entry.intent);
      setReceived(entry.received);
      setShowReceived(!!entry.received);
      setTone(entry.tone);
      setReplied({ id: entry.id, result: entry.result });
      setMode("reply");
    }
    showResult();
  };

  const tooLong = (value: string) => value.length > LIMITS.realLifeChars;
  const counter = (value: string) => (
    <span className={tooLong(value) ? "font-semibold text-danger" : undefined}>
      {value.length}/{LIMITS.realLifeChars}
    </span>
  );

  return (
    <div className="space-y-6">
      <PageHeader title={t("nav.reallife")} subtitle={t("home.realLifeBody")} />
      <Segmented
        label={t("realLife.need")}
        value={mode}
        onChange={switchMode}
        options={[
          {
            value: "understand",
            label: t("realLife.understand"),
            icon: BookOpenText,
          },
          { value: "reply", label: t("realLife.reply"), icon: Reply },
        ]}
        className="w-full sm:w-auto"
      />

      {mode === "understand" ? (
        <div className="space-y-5">
          <label className="block">
            <span className="font-medium">{t("realLife.received")}</span>
            <span className="mt-0.5 block text-sm text-muted">
              {t("realLife.receivedHelp")}
            </span>
            <textarea
              value={text}
              onChange={(event) => setText(event.target.value)}
              rows={7}
              lang="en"
              placeholder={t("realLife.textPlaceholder", {
                example:
                  "Please confirm your availability for Thursday's shift by EOD.",
              })}
              className={textareaClass}
            />
          </label>
          <div className="flex flex-wrap items-center gap-2 text-sm">
            <span className="text-muted">{t("realLife.tryExample")}</span>
            {realLifeExamples.map((example) => (
              <button
                key={example.label}
                type="button"
                onClick={() => setText(example.text)}
                className="inline-flex h-9 items-center rounded-full bg-surface px-3.5 ring-1 ring-border hover:ring-border-strong"
              >
                {t(example.label)}
              </button>
            ))}
          </div>
          <FormFooter counter={counter(text)} />
          <FormNotices aiOff={aiOff} online={online} error={error} />
          <div className="flex flex-wrap gap-2">
            <Button
              icon={Sparkles}
              disabled={
                busy || text.trim().length < 3 || tooLong(text) || aiOff
              }
              onClick={() => void explain()}
            >
              {busy ? t("realLife.reading") : t("realLife.explain")}
            </Button>
            {busy && (
              <Button variant="ghost" onClick={() => request.current?.abort()}>
                {t("common.cancel")}
              </Button>
            )}
            {text && !busy && (
              <Button variant="ghost" onClick={() => setText("")}>
                {t("common.clear")}
              </Button>
            )}
          </div>
        </div>
      ) : (
        <div className="space-y-5">
          {showReceived ? (
            <label className="block">
              <span className="flex items-center justify-between gap-2">
                <span className="font-medium">{t("realLife.answering")}</span>
                <Button
                  size="sm"
                  variant="ghost"
                  icon={X}
                  onClick={() => {
                    setReceived("");
                    setShowReceived(false);
                  }}
                >
                  {t("common.remove")}
                </Button>
              </span>
              <textarea
                value={received}
                onChange={(event) => setReceived(event.target.value)}
                rows={4}
                lang="en"
                className={classes(textareaClass, "text-[0.95rem]")}
              />
            </label>
          ) : (
            <Button
              size="sm"
              variant="secondary"
              icon={Plus}
              onClick={() => setShowReceived(true)}
            >
              {t("realLife.addAnswering")}
            </Button>
          )}
          <label className="block">
            <span className="font-medium">{t("realLife.say")}</span>
            <span className="mt-0.5 block text-sm text-muted">
              {t("realLife.sayHelp")}
            </span>
            <textarea
              ref={intentRef}
              value={intent}
              onChange={(event) => setIntent(event.target.value)}
              rows={5}
              placeholder={t("realLife.sayPlaceholder")}
              className={textareaClass}
            />
          </label>
          <div>
            <span className="block font-medium">{t("realLife.tone")}</span>
            <Segmented
              label={t("realLife.tone")}
              value={tone}
              onChange={setTone}
              options={toneOptions.map((option) => ({
                value: option.value,
                label: t(option.label),
              }))}
              className="mt-2 flex w-full sm:inline-flex sm:w-auto"
            />
            <p className="mt-1.5 text-sm text-muted">
              {t(toneOptions.find((o) => o.value === tone)!.hint)}
            </p>
          </div>
          <FormFooter counter={counter(intent)} />
          <FormNotices aiOff={aiOff} online={online} error={error} />
          <div className="flex flex-wrap gap-2">
            <Button
              icon={Sparkles}
              disabled={
                busy ||
                intent.trim().length < 2 ||
                tooLong(intent) ||
                tooLong(received) ||
                aiOff
              }
              onClick={() => void writeReply()}
            >
              {busy
                ? t("realLife.writing")
                : replied
                  ? t("realLife.again")
                  : t("realLife.write")}
            </Button>
            {busy && (
              <Button variant="ghost" onClick={() => request.current?.abort()}>
                {t("common.cancel")}
              </Button>
            )}
            {intent && !busy && (
              <Button variant="ghost" onClick={() => setIntent("")}>
                {t("common.clear")}
              </Button>
            )}
          </div>
        </div>
      )}

      {mode === "understand" && understood && (
        <UnderstandCard
          key={understood.id}
          result={understood.result}
          sectionRef={resultRef}
          onReply={() => replyTo(understood.text)}
        />
      )}
      {mode === "reply" && replied && (
        <ReplyCard
          key={replied.id}
          result={replied.result}
          sectionRef={resultRef}
        />
      )}

      <Recent
        entries={history}
        keeping={prefs.saveConversations}
        onOpen={open}
      />
    </div>
  );
}

function FormFooter({ counter }: { counter: ReactNode }) {
  const t = useTranslate();
  return (
    <div className="flex flex-wrap items-center justify-between gap-2 text-sm text-muted">
      <span>{counter}</span>
      <span>{t("realLife.privacy")}</span>
    </div>
  );
}

function FormNotices({
  aiOff,
  online,
  error,
}: {
  aiOff: boolean;
  online: boolean;
  error: string | null;
}) {
  const t = useTranslate();
  return (
    <>
      {aiOff && (
        <Notice tone="warning">
          {t(online ? "error.aiUnavailable" : "error.offlineAi")}
        </Notice>
      )}
      {error && <Notice tone="danger">{error}</Notice>}
    </>
  );
}

/** Text written in the learner's explanation language. */
function Explained({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  const { prefs } = usePreferences();
  const { lang, dir } = explanationText(prefs.explanationLanguage);
  return (
    <p
      lang={lang}
      dir={dir}
      className={classes("whitespace-pre-wrap leading-relaxed", className)}
    >
      {children}
    </p>
  );
}

function UnderstandCard({
  result,
  sectionRef,
  onReply,
}: {
  result: UnderstandResult;
  sectionRef: RefObject<HTMLElement | null>;
  onReply: () => void;
}) {
  const t = useTranslate();
  const { prefs } = usePreferences();
  const explained = explanationText(prefs.explanationLanguage);
  const saved = useSavedWords();
  return (
    <section
      ref={sectionRef}
      aria-labelledby="understand-result"
      className="card animate-fade-up scroll-mt-24 space-y-5 p-5 sm:p-6"
    >
      <div className="space-y-2">
        <Badge
          icon={result.warning ? TriangleAlert : MailOpen}
          tone={result.warning ? "danger" : "primary"}
        >
          <span {...explained}>{result.kind}</span>
        </Badge>
        <h2
          id="understand-result"
          className="text-[1.3rem] font-semibold tracking-[-0.01em]"
        >
          {t("realLife.means")}
        </h2>
        <Explained>{result.meaning}</Explained>
      </div>
      {result.warning && (
        <Notice tone="danger">
          <span className="font-medium">{t("realLife.careful")} </span>
          {result.warning}
        </Notice>
      )}
      {result.action && (
        <div className="rounded-2xl bg-warning-soft p-4">
          <p className="font-medium">{t("realLife.todo")}</p>
          <Explained className="mt-1">{result.action}</Explained>
        </div>
      )}
      <div>
        <h3 className="font-semibold">{t("realLife.simple")}</h3>
        <p lang="en" className="mt-1 whitespace-pre-wrap leading-relaxed">
          {result.simple}
        </p>
      </div>
      <Words words={result.words} saved={saved} />
      {/* No reply button for a likely scam: the advice is not to answer it. */}
      {!result.warning && (
        <div className="flex flex-wrap gap-2">
          <Button icon={Reply} onClick={onReply}>
            {t("realLife.reply")}
          </Button>
        </div>
      )}
      <p className="text-sm text-muted">{t("realLife.understandCaution")}</p>
    </section>
  );
}

function ReplyCard({
  result,
  sectionRef,
}: {
  result: ReplyResult;
  sectionRef: RefObject<HTMLElement | null>;
}) {
  const t = useTranslate();
  const { prefs } = usePreferences();
  const [copied, setCopied] = useState(false);
  const saved = useSavedWords();
  const englishOnly =
    prefs.explanationLanguage === "en" || prefs.explanationLanguage === "other";
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(result.reply);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      // Clipboard blocked: the learner can still select the text.
    }
  };
  return (
    <section
      ref={sectionRef}
      aria-labelledby="reply-result"
      className="card animate-fade-up scroll-mt-24 space-y-5 p-5 sm:p-6"
    >
      <div>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2
            id="reply-result"
            className="text-[1.3rem] font-semibold tracking-[-0.01em]"
          >
            {t("realLife.yourReply")}
          </h2>
          <Button
            size="sm"
            variant="secondary"
            icon={copied ? Check : Copy}
            onClick={() => void copy()}
          >
            {copied ? t("chat.copied") : t("chat.copy")}
          </Button>
        </div>
        <p
          lang="en"
          className="tint mt-3 p-5 text-[1.0625rem] whitespace-pre-wrap leading-relaxed"
        >
          {result.reply}
        </p>
      </div>
      <div>
        <h3 className="font-semibold">{t("realLife.says")}</h3>
        <Explained className="mt-1">{result.check}</Explained>
      </div>
      {result.fixes.length > 0 && (
        <div>
          <h3 className="font-semibold">{t("realLife.correctedTitle")}</h3>
          <ul className="mt-2 space-y-2">
            {result.fixes.map((fix) => (
              <li key={fix.original + fix.better} className="tint p-4">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <p lang="en">
                    <span className="line-through decoration-danger/60">
                      {fix.original}
                    </span>
                    {" → "}
                    <strong>{fix.better}</strong>
                  </p>
                  <SaveWord word={fixAsWord(fix, englishOnly)} saved={saved} />
                </div>
                <Explained className="mt-1 text-muted">{fix.why}</Explained>
              </li>
            ))}
          </ul>
        </div>
      )}
      <Words words={result.words} saved={saved} />
      <p className="text-sm text-muted">
        {t("realLife.replyCaution", { says: t("realLife.says") })}
      </p>
    </section>
  );
}

const { stores } = learnerDatabase;

/** The words already in Vocabulary, in lower case, so a word is offered only once. */
function useSavedWords() {
  const saved = useStoredValue(stores.vocab, readVocab, []);
  return useMemo(
    () => new Set(saved.map((word) => word.word.trim().toLowerCase())),
    [saved],
  );
}

function SaveWord({ word, saved }: { word: RealLifeWord; saved: Set<string> }) {
  const t = useTranslate();
  const { prefs } = usePreferences();
  const [saving, setSaving] = useState(false);
  const isSaved = saved.has(word.english.trim().toLowerCase());
  return (
    <Button
      size="sm"
      variant={isSaved ? "soft" : "secondary"}
      icon={isSaved ? Check : Plus}
      disabled={isSaved || saving}
      aria-label={t(isSaved ? "realLife.wordSaved" : "realLife.saveWord", {
        word: word.english,
      })}
      onClick={async () => {
        setSaving(true);
        try {
          await saveRealLifeWord(word, prefs.level);
        } finally {
          setSaving(false);
        }
      }}
    >
      {isSaved ? t("settings.saved") : t("common.save")}
    </Button>
  );
}

function Words({
  words,
  saved,
}: {
  words: RealLifeWord[];
  saved: Set<string>;
}) {
  const t = useTranslate();
  if (!words.length) return null;
  return (
    <div>
      <h3 className="font-semibold">{t("realLife.words")}</h3>
      <ul className="mt-2 grid gap-2 sm:grid-cols-2">
        {words.map((word) => (
          <li key={word.english} className="tint p-4">
            <div className="flex items-start justify-between gap-2">
              <p lang="en" className="pt-1 font-semibold">
                {word.english}
              </p>
              <SaveWord word={word} saved={saved} />
            </div>
            {word.translation && (
              <Explained className="mt-1">{word.translation}</Explained>
            )}
            <p lang="en" className="mt-1 text-sm text-muted">
              {word.definition}
            </p>
            {word.example && (
              <p lang="en" className="mt-1 text-sm italic">
                “{word.example}”
              </p>
            )}
          </li>
        ))}
      </ul>
      <p className="mt-2 text-sm text-muted">
        <Interpolate
          text={t("realLife.comeBack")}
          values={{
            link: (
              <Link
                to="/vocabulary?review=1"
                className="font-medium text-primary-text underline underline-offset-2"
              >
                {t("realLife.vocabReview")}
              </Link>
            ),
          }}
        />
      </p>
    </div>
  );
}

function Recent({
  entries,
  keeping,
  onOpen,
}: {
  entries: RealLifeEntry[];
  keeping: boolean;
  onOpen: (entry: RealLifeEntry) => void;
}) {
  const t = useTranslate();
  const locale = useIntlLocale();
  if (!entries.length && keeping) return null;
  return (
    <section aria-labelledby="real-life-recent" className="pt-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2
          id="real-life-recent"
          className="flex items-center gap-2 text-[1.2rem] font-semibold tracking-[-0.01em]"
        >
          <History className="size-4 text-muted" aria-hidden />
          {t("realLife.recent")}
        </h2>
        {entries.length > 0 && (
          <Button
            size="sm"
            variant="ghost"
            icon={Trash}
            onClick={forgetAllEntries}
          >
            {t("realLife.clearAll")}
          </Button>
        )}
      </div>
      {!keeping && (
        <p className="mt-2 text-sm text-muted">
          <Interpolate
            text={t("realLife.notKept", { setting: t("settings.keepChats") })}
            values={{
              link: (
                <Link
                  to="/settings"
                  className="font-medium text-primary-text underline underline-offset-2"
                >
                  {t("nav.settings")}
                </Link>
              ),
            }}
          />
        </p>
      )}
      <ul className="mt-2 space-y-1.5">
        {entries.map((entry) => (
          <li key={entry.id} className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => onOpen(entry)}
              className="flex min-w-0 flex-1 items-center gap-3 rounded-xl px-3 py-2 text-start hover:bg-surface-2"
            >
              {entry.mode === "understand" ? (
                <MailOpen
                  className="size-4 shrink-0 text-primary-text"
                  aria-label={t("realLife.understood")}
                />
              ) : (
                <Reply
                  className="size-4 shrink-0 text-accent"
                  aria-label={t("realLife.replyIcon")}
                />
              )}
              <span className="min-w-0 flex-1 truncate" lang="en">
                {entry.mode === "understand" ? entry.text : entry.result.reply}
              </span>
              <span className="shrink-0 text-sm text-muted">
                {new Date(entry.at).toLocaleDateString(locale, {
                  day: "numeric",
                  month: "short",
                })}
              </span>
            </button>
            <Button
              size="sm"
              variant="ghost"
              icon={X}
              aria-label={t("common.remove")}
              title={t("common.remove")}
              onClick={() => forgetEntry(entry.id)}
            />
          </li>
        ))}
      </ul>
    </section>
  );
}
