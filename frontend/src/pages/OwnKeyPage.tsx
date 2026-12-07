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
import { useIntlLocale, useTranslate } from "../i18n/provider";
import { Interpolate } from "../components/Interpolate";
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
      <div>
        <span className="grid size-12 place-items-center rounded-2xl bg-primary-soft text-primary-text">
          <KeyRound className="size-6" aria-hidden />
        </span>
        <h1 className="mt-4 text-[1.85rem] leading-tight font-semibold tracking-[-0.02em] text-balance sm:text-[2.3rem]">
          {t("nav.ownkey")}
        </h1>
        <p className="mt-2.5 text-[1.0625rem] leading-relaxed text-muted">
          {t("ownKey.intro")}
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
              ? t("ownKey.pasteAgain", { message: err.message })
              : err.message
            : t("ownKey.wentWrong"),
        );
    } finally {
      setChecking(false);
    }
  };

  // OpenRouter's own labels (Keys, Create) stay as its English site shows them.
  const steps: ReactNode[] = [
    <Interpolate
      text={t("ownKey.step1")}
      values={{
        link: (
          <a href="https://openrouter.ai" target="_blank" rel="noopener noreferrer" className={link}>
            openrouter.ai
          </a>
        ),
      }}
    />,
    <Interpolate
      text={t("ownKey.step2")}
      values={{
        keys: (
          <a
            href={KEYS_PAGE}
            target="_blank"
            rel="noopener noreferrer"
            className={`inline-flex items-center gap-1 ${link}`}
            lang="en"
          >
            Keys
            <ExternalLink className="size-3.5" aria-hidden />
          </a>
        ),
        create: <strong lang="en">Create</strong>,
      }}
    />,
    <Interpolate
      text={t("ownKey.step3")}
      values={{
        prefix: <code className="rounded bg-surface-2 px-1">sk-or-</code>,
      }}
    />,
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
          {t("ownKey.label")}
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
            aria-label={show ? t("ownKey.hide") : t("ownKey.show")}
            title={show ? t("ownKey.hide") : t("ownKey.show")}
            onClick={() => setShow(!show)}
          />
        </div>
        <SwitchRow
          checked={remember}
          onChange={setRemember}
          label={t("ownKey.remember")}
          description={remember ? t("ownKey.rememberOn") : t("ownKey.rememberOff")}
        />
        {error && (
          <div id="own-key-error" className="mb-4">
            <Notice tone="danger">{error}</Notice>
          </div>
        )}
        {!online && (
          <div className="mb-4">
            <Notice tone="warning">{t("ownKey.offline")}</Notice>
          </div>
        )}
        <div className="flex flex-wrap items-center gap-2">
          <Button
            type="submit"
            icon={checking ? undefined : ShieldCheck}
            disabled={checking || !online}
          >
            {checking ? t("common.checking") : t("ownKey.checkSave")}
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

type Translate = ReturnType<typeof useTranslate>;
const ago = (at: number, t: Translate, locale: string) => {
  const minutes = Math.round((Date.now() - at) / 60_000);
  return minutes < 1
    ? t("ownKey.justNow")
    : new Intl.RelativeTimeFormat(locale, { numeric: "always" }).format(-minutes, "minute");
};
const until = (time: number, t: Translate, locale: string) =>
  time >= Number.MAX_SAFE_INTEGER
    ? t("ownKey.untilCheck")
    : t("ownKey.until", {
        time: new Date(time).toLocaleTimeString(locale, { hour: "numeric", minute: "2-digit" }),
      });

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
  const t = useTranslate();
  const locale = useIntlLocale();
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
        if (!quiet) setCheckError(err instanceof AiError ? err.message : t("ownKey.checkFailed"));
      } finally {
        if (!quiet) setChecking(false);
      }
    },
    [apiKey, onInfo, t],
  );
  useEffect(() => {
    if (!info) void check(true);
    // Once when the page opens.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const pause = own.pause;
  const last = own.lastUse;
  const note = ownKeyModels.find((m) => m.id === own.model)?.note;
  return (
    <section
      aria-label={t("ownKey.badge")}
      className="mt-8 rounded-3xl border border-border bg-surface p-4 shadow-card sm:p-5"
    >
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
        <span className="inline-flex items-center gap-1.5 font-medium">
          <KeyRound className="size-4 text-primary-text" aria-hidden />
          <Interpolate
            text={t("ownKey.keyLabel")}
            values={{ hint: <span className="font-mono">{keyHint(apiKey)}</span> }}
          />
        </span>
        <span className="text-sm text-muted">
          {remembered ? t("ownKey.savedDevice") : t("ownKey.tabOnly")}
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
              <p className="font-medium">
                {t("ownKey.paused", { until: until(pause.until, t, locale) })}
              </p>
              <p className="mt-0.5 text-muted">
                {t("ownKey.pausedBody", { reason: pause.reason })}
              </p>
            </>
          ) : (
            <>
              <p className="font-medium">{t("ownKey.inUse")}</p>
              <p className="mt-0.5 text-muted">{t("ownKey.inUseBody")}</p>
            </>
          )}
        </div>
      </div>

      <dl className="mt-4 space-y-2 text-sm">
        <div className="flex flex-wrap gap-x-2">
          <dt className="text-muted">{t("ownKey.freeToday")}</dt>
          <dd className="font-medium">
            {info?.free
              ? t("ownKey.left", { n: info.free.remaining, limit: info.free.limit })
              : online
                ? t("ownKey.checkingLower")
                : t("ownKey.unknownOffline")}
          </dd>
        </div>
        <div className="flex flex-wrap gap-x-2">
          <dt className="text-muted">{t("ownKey.lastRequest")}</dt>
          <dd className="font-medium">
            {!last
              ? t("ownKey.noneYet")
              : last.via === "own"
                ? t("ownKey.answeredOwn", {
                    model: modelName(last.model),
                    ago: ago(last.at, t, locale),
                  })
                : last.skipped
                  ? t("ownKey.answeredSkipped", { ago: ago(last.at, t, locale) })
                  : t("ownKey.answeredFallback", {
                      ago: ago(last.at, t, locale),
                      reason: last.reason,
                    })}
          </dd>
        </div>
      </dl>

      <SelectField<OwnKeyModel>
        label={t("ownKey.model")}
        description={note && t(note)}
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
          {t("ownKey.tryTutor")}
        </ButtonLink>
        <Button
          variant="secondary"
          icon={RefreshCw}
          onClick={() => void check()}
          disabled={checking || !online}
        >
          {checking ? t("common.checking") : t("ownKey.checkKey")}
        </Button>
        <Button variant="ghost" onClick={onChangeKey}>
          {t("ownKey.changeKey")}
        </Button>
        <Button variant="dangerGhost" icon={Trash} onClick={() => setConfirmRemove(true)}>
          {t("common.remove")}
        </Button>
      </div>

      <Dialog
        open={confirmRemove}
        onClose={() => setConfirmRemove(false)}
        title={t("ownKey.removeTitle")}
        footer={
          <>
            <Button variant="secondary" onClick={() => setConfirmRemove(false)}>
              {t("common.cancel")}
            </Button>
            <Button
              variant="danger"
              onClick={() => {
                setConfirmRemove(false);
                forgetKey();
              }}
            >
              {t("common.remove")}
            </Button>
          </>
        }
      >
        {t("ownKey.removeBody")}
      </Dialog>
    </section>
  );
}

function Notes() {
  const t = useTranslate();
  return (
    <>
      <ul className="mt-8 space-y-3 text-sm text-muted">
        <li className="flex gap-2.5">
          <Sparkles className="mt-0.5 size-4 shrink-0" aria-hidden />
          <span>{t("ownKey.freeLimits")}</span>
        </li>
        <li className="flex gap-2.5">
          <ShieldCheck className="mt-0.5 size-4 shrink-0" aria-hidden />
          <span>
            {t("ownKey.privacyNote", {
              path: `${t("nav.settings")} › ${t("settings.clear")}`,
            })}
          </span>
        </li>
      </ul>
      <details className="group card mt-6 overflow-hidden">
        <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 px-5 py-3.5 font-medium hover:bg-surface-2/60 [&::-webkit-details-marker]:hidden">
          {t("ownKey.whyNotNvidia")}
          <ChevronDown
            className="size-5 shrink-0 text-muted transition-transform group-open:rotate-180"
            aria-hidden
          />
        </summary>
        <p className="px-5 pb-5 leading-relaxed text-muted">{t("ownKey.whyNotNvidiaBody")}</p>
      </details>
    </>
  );
}

