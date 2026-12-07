import { useEffect, useMemo, useRef, useState } from "react";
import { Check, Copy, RotateCcw, Sparkles, X } from "lucide-react";
import {
  LIMITS,
  WRITING_MODES,
  type WritingMode,
} from "../../../shared/constants";
import {
  writingFeedbackSchema,
  type FeedbackCategory,
  type WritingFeedback,
} from "../../../shared/schemas";
import { writingModes } from "../data/catalogues";
import { useTranslate, type MessageKey } from "../i18n/provider";
import {
  Badge,
  classes,
  Button,
  Notice,
  SwitchRow,
} from "../components/ui";
import { usePageMeta } from "../lib/use-page-meta";
import { sitePages } from "../data/page-meta";
import { useAiProfile } from "../lib/use-ai-profile";
import { useAiStatus } from "../lib/use-ai-status";
import { useOnline } from "../lib/use-online";
import { useActiveTime } from "../lib/use-active-time";
import { logActivity } from "../lib/activity";
import { aiErrorMessage, postJson } from "../lib/ai";
import { storageKeys } from "../lib/storage-keys";
import {
  applyAccepted,
  countWords,
  segmentText,
} from "../lib/writing-feedback";

const highlight: Record<FeedbackCategory, string> = {
  grammar: "bg-danger-soft decoration-danger",
  spelling: "bg-danger-soft decoration-danger",
  punctuation: "bg-warning-soft decoration-warning",
  phrasing: "bg-indigo-soft decoration-indigo",
  vocabulary: "bg-indigo-soft decoration-indigo",
  tone: "bg-accent-soft decoration-accent",
  clarity: "bg-accent-soft decoration-accent",
  structure: "bg-accent-soft decoration-accent",
  style: "bg-surface-3 decoration-border-strong",
};

// The writing modes' names and hints, in the learner's language.
const modeText: Record<WritingMode, [MessageKey, MessageKey]> = {
  everyday: ["writing.mode.everyday", "writing.mode.everyday.hint"],
  email: ["writing.mode.email", "writing.mode.email.hint"],
  academic: ["writing.mode.academic", "writing.mode.academic.hint"],
  business: ["writing.mode.business", "writing.mode.business.hint"],
  creative: ["writing.mode.creative", "writing.mode.creative.hint"],
  exam: ["writing.mode.exam", "writing.mode.exam.hint"],
  grammar: ["writing.mode.grammar", "writing.mode.grammar.hint"],
};

function readDraft() {
  try {
    return localStorage.getItem(storageKeys.writingDraft) ?? "";
  } catch {
    return "";
  }
}

export function WritingPage() {
  const t = useTranslate();
  usePageMeta({ ...sitePages["/writing"], path: "/writing" });
  const profile = useAiProfile();
  const online = useOnline();
  const status = useAiStatus();
  const activeTime = useActiveTime();
  const [mode, setMode] = useState<WritingMode>("everyday");
  const [task, setTask] = useState("");
  const [text, setText] = useState(readDraft);
  const [wantImproved, setWantImproved] = useState(false);
  const [checking, setChecking] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [review, setReview] = useState<{
    text: string;
    data: WritingFeedback;
  } | null>(null);
  const [accepted, setAccepted] = useState<Set<number>>(new Set());
  const [focused, setFocused] = useState<number | null>(null);
  const [showOptional, setShowOptional] = useState(true);
  const [copied, setCopied] = useState<"corrected" | "improved" | null>(null);
  const request = useRef<AbortController | null>(null);

  // The draft survives reloads on this device.
  useEffect(() => {
    try {
      localStorage.setItem(storageKeys.writingDraft, text);
    } catch {
      // Storage blocked: the draft lives only in memory.
    }
  }, [text]);
  useEffect(() => () => request.current?.abort(), []);

  const words = countWords(text);
  const tooLong = text.length > LIMITS.writingChars;
  const check = async () => {
    setChecking(true);
    setError(null);
    request.current = new AbortController();
    try {
      const raw = await postJson(
        "/api/ai/writing",
        {
          profile,
          mode,
          text,
          includeImproved: wantImproved,
          prompt: task.trim() || undefined,
        },
        request.current.signal,
      );
      const parsed = writingFeedbackSchema.safeParse(raw);
      if (!parsed.success) throw Error("invalid");
      setReview({ text, data: parsed.data });
      // Real errors start accepted; optional suggestions are opt-in.
      setAccepted(
        new Set(
          parsed.data.issues
            .map((issue, i) => (issue.optional ? -1 : i))
            .filter((i) => i >= 0),
        ),
      );
      setFocused(null);
      await logActivity({
        type: "writing",
        title: `Writing: ${writingModes[mode].label}`,
        durationSec: Math.min(activeTime.take(), 3600),
        xp: 10,
      });
    } catch (err) {
      setError(
        err instanceof Error && err.message === "invalid"
          ? t("writing.invalid")
          : aiErrorMessage(err),
      );
    } finally {
      setChecking(false);
    }
  };

  const issues = useMemo(() => review?.data.issues ?? [], [review]);
  const visible = useMemo(
    () =>
      new Set(
        issues
          .map((issue, i) => (showOptional || !issue.optional ? i : -1))
          .filter((i) => i >= 0),
      ),
    [issues, showOptional],
  );
  const corrected = review ? applyAccepted(review.text, issues, accepted) : "";
  const segments = review ? segmentText(review.text, issues) : [];
  const copy = async (which: "corrected" | "improved", value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(which);
      setTimeout(() => setCopied(null), 1500);
    } catch {
      // Clipboard blocked: nothing to show.
    }
  };
  const toggle = (index: number) => {
    const next = new Set(accepted);
    if (next.has(index)) next.delete(index);
    else next.add(index);
    setAccepted(next);
  };
  const errorCount = issues.filter((issue) => !issue.optional).length;

  return (
    <div className="space-y-5">
      <h1 className="sr-only">{t("nav.writing")}</h1>
      {review ? (
        <>
          <div className="card p-5 sm:p-6">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h2 className="text-lg font-semibold">
                  {t("writing.feedback")}
                </h2>
                <p className="mt-1">{review.data.summary}</p>
              </div>
              <div className="flex gap-2">
                <Badge tone={errorCount ? "danger" : "success"}>
                  {t(errorCount === 1 ? "writing.errorsOne" : "writing.errorsMany", {
                    n: errorCount,
                  })}
                </Badge>
                <Badge tone="indigo">
                  {t("writing.optionalCount", { n: issues.length - errorCount })}
                </Badge>
              </div>
            </div>
            {review.data.strengths.length > 0 && (
              <ul className="mt-3 space-y-1 text-sm">
                {review.data.strengths.map((strength) => (
                  <li key={strength} className="flex gap-2">
                    <Check
                      className="mt-0.5 size-4 shrink-0 text-success"
                      aria-hidden
                    />
                    {strength}
                  </li>
                ))}
              </ul>
            )}
            <p className="mt-3 text-sm text-muted">{t("writing.aiCaution")}</p>
          </div>
          <div className="grid gap-5 lg:grid-cols-5">
            <div className="card p-5 lg:col-span-3">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <h2 className="font-semibold">{t("writing.yourText")}</h2>
                <label className="flex items-center gap-2 text-sm">
                  <input
                    type="checkbox"
                    checked={showOptional}
                    onChange={(event) => setShowOptional(event.target.checked)}
                    className="size-4 accent-[var(--primary)]"
                  />
                  {t("writing.showOptional")}
                </label>
              </div>
              <p className="whitespace-pre-wrap leading-loose" lang="en">
                {segments.map((segment, i) =>
                  segment.issue === undefined || !visible.has(segment.issue) ? (
                    <span key={i}>{segment.text}</span>
                  ) : (
                    <button
                      key={i}
                      type="button"
                      onClick={() => setFocused(segment.issue!)}
                      aria-label={t(
                        issues[segment.issue].optional
                          ? "writing.suggestionAt"
                          : "writing.errorAt",
                        { text: segment.text },
                      )}
                      className={classes(
                        "rounded px-0.5 underline decoration-2 underline-offset-4",
                        highlight[issues[segment.issue].category],
                        issues[segment.issue].optional && "decoration-dotted",
                        focused === segment.issue && "ring-2 ring-primary",
                        accepted.has(segment.issue) && "opacity-70",
                      )}
                    >
                      {segment.text}
                    </button>
                  ),
                )}
              </p>
              <p className="mt-4 text-sm text-muted">{t("writing.legend")}</p>
            </div>
            <div className="space-y-3 lg:col-span-2">
              {issues.length === 0 && (
                <Notice tone="success">{t("writing.noMistakes")}</Notice>
              )}
              <ul className="space-y-2">
                {issues.map((issue, i) =>
                  visible.has(i) ? (
                    <li
                      key={i}
                      className={classes(
                        "card p-3 text-sm",
                        focused === i && "ring-2 ring-primary",
                      )}
                    >
                      <div className="flex flex-wrap items-center gap-1.5">
                        <Badge tone={issue.optional ? "indigo" : "danger"}>
                          {issue.optional
                            ? t("common.optional")
                            : t("writing.error")}
                        </Badge>
                        <Badge className="capitalize">
                          {t(`feedback.${issue.category}`)}
                        </Badge>
                      </div>
                      <p className="mt-2">
                        <span
                          className="line-through decoration-danger/60"
                          lang="en"
                        >
                          {issue.original}
                        </span>
                        {" → "}
                        {issue.suggestion ? (
                          <strong lang="en">{issue.suggestion}</strong>
                        ) : (
                          <strong>{t("writing.removeIt")}</strong>
                        )}
                      </p>
                      <p className="mt-1 text-muted">{issue.explanation}</p>
                      <div className="mt-2 flex gap-2">
                        <Button
                          size="sm"
                          variant={accepted.has(i) ? "soft" : "secondary"}
                          icon={accepted.has(i) ? Check : undefined}
                          onClick={() => toggle(i)}
                          aria-pressed={accepted.has(i)}
                        >
                          {accepted.has(i)
                            ? t("writing.accepted")
                            : t("writing.accept")}
                        </Button>
                        {accepted.has(i) && (
                          <Button
                            size="sm"
                            variant="ghost"
                            icon={X}
                            onClick={() => toggle(i)}
                          >
                            {t("writing.reject")}
                          </Button>
                        )}
                      </div>
                    </li>
                  ) : null,
                )}
              </ul>
            </div>
          </div>
          <div className="card p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-semibold">{t("writing.correctedText")}</h2>
              <Button
                size="sm"
                variant="secondary"
                icon={copied === "corrected" ? Check : Copy}
                onClick={() => void copy("corrected", corrected)}
              >
                {copied === "corrected" ? t("chat.copied") : t("chat.copy")}
              </Button>
            </div>
            <p className="mt-3 whitespace-pre-wrap leading-relaxed" lang="en">
              {corrected}
            </p>
          </div>
          {review.data.improved && (
            <div className="card p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="font-semibold">{t("writing.improved")}</h2>
                <Button
                  size="sm"
                  variant="secondary"
                  icon={copied === "improved" ? Check : Copy}
                  onClick={() => void copy("improved", review.data.improved!)}
                >
                  {copied === "improved" ? t("chat.copied") : t("chat.copy")}
                </Button>
              </div>
              <p className="mt-3 whitespace-pre-wrap leading-relaxed" lang="en">
                {review.data.improved}
              </p>
            </div>
          )}
          <div className="flex flex-wrap gap-2">
            <Button
              icon={RotateCcw}
              onClick={() => {
                setText(corrected);
                setReview(null);
              }}
            >
              {t("writing.editAgain")}
            </Button>
            <Button variant="secondary" onClick={() => setReview(null)}>
              {t("writing.backToOriginal")}
            </Button>
          </div>
        </>
      ) : (
        <div className="space-y-6">
          <fieldset className="min-w-0">
            <legend className="font-medium">{t("writing.type")}</legend>
            <div className="-mx-1 mt-3 flex gap-2 overflow-x-auto px-1 py-1 sm:flex-wrap sm:overflow-visible">
              {WRITING_MODES.map((id) => (
                <button
                  key={id}
                  type="button"
                  aria-pressed={mode === id}
                  aria-describedby={
                    mode === id ? "writing-mode-hint" : undefined
                  }
                  onClick={() => setMode(id)}
                  className={classes(
                    "h-10 shrink-0 rounded-full px-4 text-[0.95rem] whitespace-nowrap transition-colors",
                    mode === id
                      ? "bg-primary-soft font-medium text-primary-text"
                      : "bg-surface text-text/85 ring-1 ring-border hover:ring-border-strong",
                  )}
                >
                  {t(modeText[id][0])}
                </button>
              ))}
            </div>
            <p id="writing-mode-hint" className="mt-2 text-sm text-muted">
              {t(modeText[mode][1])}
            </p>
          </fieldset>
          <label className="block">
            <span className="font-medium">{t("writing.task")}</span>
            <input
              value={task}
              onChange={(event) => setTask(event.target.value)}
              maxLength={300}
              placeholder={t("writing.taskPlaceholder")}
              className="field mt-2 h-11 w-full px-3.5"
            />
          </label>
          <label className="block">
            <span className="font-medium">{t("writing.yourText")}</span>
            <textarea
              value={text}
              onChange={(event) => setText(event.target.value)}
              rows={10}
              lang="en"
              placeholder={t("writing.placeholder")}
              className="field mt-2 min-h-64 w-full p-5 text-[1.0625rem] leading-[1.75]"
            />
          </label>
          <div className="-mt-3 flex flex-wrap items-center justify-between gap-2 text-sm text-muted">
            <span>
              {t(words === 1 ? "writing.wordsOne" : "writing.wordsMany", {
                n: words,
              })}
              {" · "}
              <span className={tooLong ? "font-semibold text-danger" : ""}>
                {t("writing.chars", {
                  n: text.length,
                  max: LIMITS.writingChars,
                })}
              </span>
            </span>
            <span>{t("writing.draftKept")}</span>
          </div>
          <SwitchRow
            label={t("writing.improvedLabel")}
            description={t("writing.improvedHelp")}
            checked={wantImproved}
            onChange={setWantImproved}
          />
          {(status?.available === false || !online) && (
            <Notice tone="warning">
              {t(online ? "error.aiUnavailable" : "error.offlineAi")}
            </Notice>
          )}
          {error && <Notice tone="danger">{error}</Notice>}
          <div className="flex flex-wrap gap-2">
            <Button
              size="lg"
              icon={Sparkles}
              disabled={
                checking ||
                text.trim().length < 3 ||
                tooLong ||
                !online ||
                status?.available === false
              }
              onClick={() => void check()}
            >
              {checking ? t("writing.checking") : t("writing.getFeedback")}
            </Button>
            {checking && (
              <Button variant="ghost" onClick={() => request.current?.abort()}>
                {t("common.cancel")}
              </Button>
            )}
            {text && !checking && (
              <Button variant="ghost" onClick={() => setText("")}>
                {t("common.clear")}
              </Button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
