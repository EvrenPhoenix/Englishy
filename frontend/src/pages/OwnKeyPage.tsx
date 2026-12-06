import { useCallback, useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import {
  ChevronDown,
  ExternalLink,
  Eye,
  EyeOff,
  KeyRound,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Trash,
} from "lucide-react";
import { useTranslate } from "../i18n/provider";
import { Button, ButtonLink, Dialog, Notice, SelectField, SwitchRow } from "../components/ui";
import { usePageMeta } from "../lib/use-page-meta";
import { useOnline } from "../lib/use-online";
import { AiError } from "../lib/ai-error";
import {
  checkKey,
  clearPause,
  forgetKey,
  KEYS_PAGE,
  keyHint,
  keyProblem,
  modelName,
  ownKeyModels,
  saveKey,
  saveModel,
  useOwnKey,
  type KeyInfo,
  type OwnKeyModel,
} from "../lib/own-key";

const link =
  "font-medium text-primary-text underline underline-offset-2 hover:no-underline";

export function OwnKeyPage() {
  const t = useTranslate();
  usePageMeta({ title: t("nav.ownkey"), noindex: true });
  const own = useOwnKey();
  const [info, setInfo] = useState<KeyInfo | null>(null);
  const [changing, setChanging] = useState(false);
  return (
    <div className="mx-auto max-w-2xl">
      <div className="animate-fade-up">
        <span className="grid size-12 place-items-center rounded-2xl bg-primary-soft text-primary-text">
          <KeyRound className="size-6" aria-hidden />
        </span>
        <h1 className="mt-4 text-2xl font-semibold tracking-tight text-balance sm:text-3xl">
          {t("nav.ownkey")}
        </h1>
        <p className="mt-2 text-muted">
          Englishy's AI works for everyone, with no key. If you add your own free OpenRouter key,
          Englishy uses it first for the AI Tutor, conversations, writing feedback, explanations
          and practice questions, straight from your device. If your key fails, Englishy's AI takes
          over at once, so nothing stops working.
        </p>
      </div>
      {own.stored && !changing ? (
        <KeyStatus
          apiKey={own.stored.key}
          remembered={own.stored.remembered}
          info={info}
          onInfo={setInfo}
          onChangeKey={() => setChanging(true)}
        />
      ) : (
        <KeySetup
          canCancel={!!own.stored}
          onCancel={() => setChanging(false)}
          onSaved={(checked) => {
            setInfo(checked);
            setChanging(false);
          }}
        />
      )}
      <Notes />
    </div>
  );
}

// ---- Adding a key ---------------------------------------------------------------

function KeySetup({
  canCancel,
  onCancel,
  onSaved,
}: {
  canCancel: boolean;
  onCancel: () => void;
  onSaved: (info: KeyInfo) => void;
}) {
  const t = useTranslate();
  const online = useOnline();
  const [value, setValue] = useState("");
  const [show, setShow] = useState(false);
  const [remember, setRemember] = useState(true);
  const [checking, setChecking] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const controller = useRef<AbortController | null>(null);
  useEffect(() => () => controller.current?.abort(), []);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (checking) return;
    const key = value.trim();
    const problem = keyProblem(key);
    if (problem) return setError(problem);
    setError(null);
    setChecking(true);
    controller.current = new AbortController();
    try {
      const checked = await checkKey(key, controller.current.signal);
      saveKey(key, remember);
      onSaved(checked);
    } catch (err) {
      if (!controller.current?.signal.aborted)
        setError(
          err instanceof AiError
            ? err.code === "invalid_key"
              ? err.message + " Paste it again, or create a new one."
              : err.message
            : "Something went wrong. Please try again.",
        );
    } finally {
      setChecking(false);
    }
  };

  const steps: ReactNode[] = [
    <>
      Create a free account at{" "}
      <a href="https://openrouter.ai" target="_blank" rel="noopener noreferrer" className={link}>
        openrouter.ai
      </a>
      . No card is needed for free models.
    </>,
    <>
      Open{" "}
      <a
        href={KEYS_PAGE}
        target="_blank"
        rel="noopener noreferrer"
        className={`inline-flex items-center gap-1 ${link}`}
      >
        Keys
        <ExternalLink className="size-3.5" aria-hidden />
      </a>{" "}
      and choose <strong>Create</strong>. Any name is fine.
    </>,
    <>
      Copy the key (it starts with <code className="rounded bg-surface-2 px-1">sk-or-</code>) and
      paste it below.
    </>,
  ];

  return (
    <>
      <ol className="mt-8 space-y-3">
        {steps.map((step, i) => (
          <li key={i} className="flex gap-3">
            <span
              aria-hidden
              className="grid size-7 shrink-0 place-items-center rounded-full bg-surface-2 text-sm font-semibold"
            >
              {i + 1}
            </span>
            <span className="pt-0.5">{step}</span>
          </li>
        ))}
      </ol>
      <form
        onSubmit={submit}
        className="mt-8 rounded-3xl border border-border bg-surface p-4 shadow-card sm:p-5"
        noValidate
      >
        <label htmlFor="own-key" className="block font-medium">
          Your OpenRouter key
        </label>
        <div className="mt-2.5 flex items-center gap-2">
          <input
            id="own-key"
            type={show ? "text" : "password"}
            value={value}
            onChange={(event) => {
              setValue(event.target.value);
              setError(null);
            }}
            placeholder="sk-or-v1-…"
            autoComplete="off"
            autoCapitalize="off"
            autoCorrect="off"
            spellCheck={false}
            aria-invalid={!!error}
            aria-describedby={error ? "own-key-error" : undefined}
            className="h-12 min-w-0 flex-1 rounded-xl border border-border bg-surface px-3.5 font-mono text-[0.95rem] hover:border-border-strong"
          />
          <Button
            variant="ghost"
            icon={show ? EyeOff : Eye}
            aria-label={show ? "Hide key" : "Show key"}
            title={show ? "Hide key" : "Show key"}
            onClick={() => setShow(!show)}
          />
        </div>
        <SwitchRow
          checked={remember}
          onChange={setRemember}
          label="Remember on this device"
          description={
            remember
              ? "Kept in this browser until you remove it."
              : "Forgotten when you close this tab."
          }
        />
        {error && (
          <div id="own-key-error" className="mb-4">
            <Notice tone="danger">{error}</Notice>
          </div>
        )}
        {!online && (
          <div className="mb-4">
            <Notice tone="warning">
              You are offline. Checking a key needs an internet connection.
            </Notice>
          </div>
        )}
        <div className="flex flex-wrap items-center gap-2">
          <Button
            type="submit"
            icon={checking ? undefined : ShieldCheck}
            disabled={checking || !online}
          >
            {checking ? "Checking…" : "Check and save"}
          </Button>
          {canCancel && (
            <Button variant="ghost" onClick={onCancel}>
              {t("common.cancel")}
            </Button>
          )}
        </div>
      </form>
    </>
  );
}

// ---- A key in use -------------------------------------------------------------------

const ago = (at: number) => {
  const minutes = Math.round((Date.now() - at) / 60_000);
  return minutes < 1 ? "just now" : minutes === 1 ? "1 minute ago" : `${minutes} minutes ago`;
};
const until = (time: number) =>
  time >= Number.MAX_SAFE_INTEGER
    ? "until you check the key again"
    : `until ${new Date(time).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" })}`;

function KeyStatus({
  apiKey,
  remembered,
  info,
  onInfo,
  onChangeKey,
}: {
  apiKey: string;
  remembered: boolean;
  info: KeyInfo | null;
  onInfo: (info: KeyInfo) => void;
  onChangeKey: () => void;
}) {
  const own = useOwnKey();
  const online = useOnline();
  const [checking, setChecking] = useState(false);
  const [checkError, setCheckError] = useState<string | null>(null);
  const [confirmRemove, setConfirmRemove] = useState(false);
  const [, tick] = useState(0);
  useEffect(() => {
    const timer = setInterval(() => tick((n) => n + 1), 30_000);
    return () => clearInterval(timer);
  }, []);

  const check = useCallback(
    async (quiet = false) => {
      if (!quiet) setChecking(true);
      setCheckError(null);
      try {
        const checked = await checkKey(apiKey);
        onInfo(checked);
        // The key works again (or still has free messages): stop skipping it.
        if (!quiet && (!checked.free || checked.free.remaining > 0)) clearPause();
      } catch (err) {
        if (!quiet) setCheckError(err instanceof AiError ? err.message : "The check didn't work.");
      } finally {
        if (!quiet) setChecking(false);
      }
    },
    [apiKey, onInfo],
  );
  useEffect(() => {
    if (!info) void check(true);
    // Once when the page opens.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const pause = own.pause;
  const last = own.lastUse;
  return (
    <section
      aria-label="Your key"
      className="mt-8 rounded-3xl border border-border bg-surface p-4 shadow-card sm:p-5"
    >
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
        <span className="inline-flex items-center gap-1.5 font-medium">
          <KeyRound className="size-4 text-primary-text" aria-hidden />
          Key <span className="font-mono">{keyHint(apiKey)}</span>
        </span>
        <span className="text-sm text-muted">
          {remembered ? "Saved on this device" : "Kept for this tab only"}
        </span>
      </div>

      <div
        className={`mt-4 flex items-start gap-3 rounded-2xl p-3.5 ${pause ? "bg-warning-soft" : "bg-success-soft"}`}
        role="status"
      >
        <span
          aria-hidden
          className={`mt-1.5 size-2.5 shrink-0 rounded-full ${pause ? "bg-warning" : "bg-success"}`}
        />
        <div className="min-w-0 text-sm">
          {pause ? (
            <>
              <p className="font-medium">Paused {until(pause.until)}</p>
              <p className="mt-0.5 text-muted">
                {pause.reason} Englishy's AI is answering in the meantime.
              </p>
            </>
          ) : (
            <>
              <p className="font-medium">In use</p>
              <p className="mt-0.5 text-muted">
                AI features ask your key first. If it fails, Englishy's AI answers instead.
              </p>
            </>
          )}
        </div>
      </div>

      <dl className="mt-4 space-y-2 text-sm">
        <div className="flex flex-wrap gap-x-2">
          <dt className="text-muted">Free messages today:</dt>
          <dd className="font-medium">
            {info?.free
              ? `${info.free.remaining} of ${info.free.limit} left`
              : online
                ? "checking…"
                : "unknown while offline"}
          </dd>
        </div>
        <div className="flex flex-wrap gap-x-2">
          <dt className="text-muted">Last AI request:</dt>
          <dd className="font-medium">
            {!last
              ? "none yet in this visit"
              : last.via === "own"
                ? `answered with your key (${modelName(last.model)}), ${ago(last.at)}`
                : last.skipped
                  ? `answered by Englishy's AI, ${ago(last.at)}, while your key is paused`
                  : `answered by Englishy's AI, ${ago(last.at)}, because: ${last.reason}`}
          </dd>
        </div>
      </dl>

      <SelectField<OwnKeyModel>
        label="Model"
        description={ownKeyModels.find((m) => m.id === own.model)?.note}
        value={own.model}
        onChange={saveModel}
        options={ownKeyModels.map((m) => ({ value: m.id, label: m.name }))}
      />

      {checkError && (
        <div className="mb-3">
          <Notice tone="danger">{checkError}</Notice>
        </div>
      )}
      <div className="flex flex-wrap items-center gap-2">
        <ButtonLink to="/tutor" icon={Sparkles}>
          Try it in the AI Tutor
        </ButtonLink>
        <Button
          variant="secondary"
          icon={RefreshCw}
          onClick={() => void check()}
          disabled={checking || !online}
        >
          {checking ? "Checking…" : "Check key"}
        </Button>
        <Button variant="ghost" onClick={onChangeKey}>
          Change key
        </Button>
        <Button variant="dangerGhost" icon={Trash} onClick={() => setConfirmRemove(true)}>
          Remove
        </Button>
      </div>

      <Dialog
        open={confirmRemove}
        onClose={() => setConfirmRemove(false)}
        title="Remove your key?"
        footer={
          <>
            <Button variant="secondary" onClick={() => setConfirmRemove(false)}>
              Cancel
            </Button>
            <Button
              variant="danger"
              onClick={() => {
                setConfirmRemove(false);
                forgetKey();
              }}
            >
              Remove
            </Button>
          </>
        }
      >
        Englishy will forget it on this device and use its own AI again. The key still works on
        OpenRouter: delete it there if you no longer need it.
      </Dialog>
    </section>
  );
}

function Notes() {
  return (
    <>
      <ul className="mt-8 space-y-3 text-sm text-muted">
        <li className="flex gap-2.5">
          <Sparkles className="mt-0.5 size-4 shrink-0" aria-hidden />
          <span>
            Free models allow 20 messages a minute and 50 a day per OpenRouter account (1,000 a day
            once you have bought 10 credits). The count resets at midnight UTC. When your key runs
            out, Englishy's AI carries on.
          </span>
        </li>
        <li className="flex gap-2.5">
          <ShieldCheck className="mt-0.5 size-4 shrink-0" aria-hidden />
          <span>
            Your key stays in this browser only and is sent only to OpenRouter. It is not part of
            backups, and Settings › Delete all my data removes it. OpenRouter and the company
            running the model receive your messages under their own privacy terms, so don't share
            personal details.
          </span>
        </li>
      </ul>
      <details className="group card mt-6 overflow-hidden">
        <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 px-5 py-3.5 font-medium hover:bg-surface-2/60 [&::-webkit-details-marker]:hidden">
          Why not my NVIDIA key?
          <ChevronDown
            className="size-5 shrink-0 text-muted transition-transform group-open:rotate-180"
            aria-hidden
          />
        </summary>
        <p className="px-5 pb-5 leading-relaxed text-muted">
          Keys from build.nvidia.com (they start with nvapi-) only work from servers: NVIDIA's API
          refuses requests that come from a web page, so a phone browser can't use them. OpenRouter
          serves the same NVIDIA Nemotron models for free and accepts requests from web pages.
        </p>
      </details>
    </>
  );
}

