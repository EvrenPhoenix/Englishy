// "Your own key": a learner can add their own OpenRouter key. Every AI feature then tries it first, from the browser,
// with NVIDIA's free Nemotron models (lib/own-key-runner.ts runs the Worker's own AI route code with it). If the key's
// request fails for any reason, the same request goes to Englishy's AI straight away (lib/ai.ts). Without a key,
// nothing changes. (NVIDIA's own API refuses calls from web pages, so a build.nvidia.com key can't be used here.)
//
// The key stays on this device: in localStorage when the learner chooses to remember it, otherwise in sessionStorage
// until the tab is closed. Backups (IndexedDB only) never include it, and "Delete all my data" removes it with every
// other `ln-` entry.

import { useSyncExternalStore } from "react";
import { AiError } from "./ai-error";
import { storageKeys } from "./storage-keys";

export const OPENROUTER = "https://openrouter.ai/api/v1";
export const KEYS_PAGE = "https://openrouter.ai/settings/keys";

/** NVIDIA's free models on OpenRouter. The others are fallbacks for the chosen one. */
export const ownKeyModels = [
  {
    id: "nvidia/nemotron-3.5-super-vl:free",
    name: "Nemotron 3.5 Super",
    note: "The same model as Englishy's own AI.",
  },
  {
    id: "nvidia/nemotron-3-ultra-550b-a55b:free",
    name: "Nemotron 3 Ultra",
    note: "NVIDIA's largest model. Slower.",
  },
  {
    id: "nvidia/nemotron-3.5-lightning:free",
    name: "Nemotron 3.5 Lightning",
    note: "The fastest. Shorter answers.",
  },
] as const;
export type OwnKeyModel = (typeof ownKeyModels)[number]["id"];
export const defaultModel: OwnKeyModel = ownKeyModels[0].id;
export const modelName = (id: string) =>
  ownKeyModels.find((m) => m.id === id)?.name ??
  id.replace(/^nvidia\//, "").replace(/:free$/, "");
/** The chosen model first, then the other free NVIDIA models: OpenRouter tries them in order. */
export const modelsInOrder = (model: string) => [
  model,
  ...ownKeyModels.map((m) => m.id).filter((id) => id !== model),
];

// ---- Storage ---------------------------------------------------------------------

/** Runs `use` on a storage area, ignoring browsers that block storage. */
function withStorage<T>(area: () => Storage, use: (store: Storage) => T): T | null {
  try {
    return use(area());
  } catch {
    return null;
  }
}
const device = () => localStorage;
const tab = () => sessionStorage;

export function readKey(): { key: string; remembered: boolean } | null {
  const remembered = withStorage(device, (s) => s.getItem(storageKeys.ownKey));
  if (remembered) return { key: remembered, remembered: true };
  const forTab = withStorage(tab, (s) => s.getItem(storageKeys.ownKey));
  return forTab ? { key: forTab, remembered: false } : null;
}

/** Saves the key in one place only: this device (localStorage) or this tab (sessionStorage). */
export function saveKey(key: string, remember: boolean) {
  forgetKey();
  withStorage(remember ? device : tab, (s) => s.setItem(storageKeys.ownKey, key));
  changed();
}

export function forgetKey() {
  withStorage(device, (s) => s.removeItem(storageKeys.ownKey));
  withStorage(tab, (s) => s.removeItem(storageKeys.ownKey));
  withStorage(device, (s) => s.removeItem(storageKeys.ownKeyPause));
  writeLastUse(null);
}

export function readModel(): OwnKeyModel {
  const saved = withStorage(device, (s) => s.getItem(storageKeys.ownKeyModel));
  return ownKeyModels.find((m) => m.id === saved)?.id ?? defaultModel;
}

export function saveModel(model: OwnKeyModel) {
  withStorage(device, (s) => s.setItem(storageKeys.ownKeyModel, model));
  changed();
}

/** Last four characters, for showing which key is in use without showing the key. */
export const keyHint = (key: string) => "…" + key.slice(-4);

/** A quick look at what was pasted, before asking OpenRouter. */
export function keyProblem(raw: string): string | null {
  const key = raw.trim();
  if (!key) return "Paste your OpenRouter key first.";
  if (/^nvapi-/i.test(key))
    return "That's an NVIDIA key (nvapi-…). NVIDIA only accepts calls from servers, not from web pages, so it can't work here. Create a free OpenRouter key instead: it reaches the same NVIDIA models.";
  if (!/^sk-or-/.test(key))
    return "That doesn't look like an OpenRouter key. OpenRouter keys start with sk-or-.";
  if (!/^[\x21-\x7e]{20,300}$/.test(key))
    return "The key looks incomplete or has extra characters. Copy it again from OpenRouter.";
  return null;
}

// ---- What happened last, and pausing a key that can't work for a while ----------------

export type OwnKeyUse =
  | { via: "own"; model: string; at: number }
  /** `skipped`: the key was paused, so it wasn't asked. */
  | { via: "site"; reason: string; at: number; skipped?: boolean }
  | null;
interface Pause {
  until: number;
  code: string;
  reason: string;
  key: string;
}

let version = 0;
// What answered the last AI request, kept for this tab (sessionStorage) so it survives a reload.
function readLastUse(): OwnKeyUse {
  const raw = withStorage(tab, (s) => s.getItem(storageKeys.ownKeyLastUse));
  try {
    return raw ? (JSON.parse(raw) as OwnKeyUse) : null;
  } catch {
    return null;
  }
}
function writeLastUse(use: OwnKeyUse) {
  withStorage(tab, (s) =>
    use ? s.setItem(storageKeys.ownKeyLastUse, JSON.stringify(use)) : s.removeItem(storageKeys.ownKeyLastUse),
  );
  changed();
}
const listeners = new Set<() => void>();
function changed() {
  version++;
  for (const listener of listeners) listener();
}
function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function readPause(key: string): Pause | null {
  const raw = withStorage(device, (s) => s.getItem(storageKeys.ownKeyPause));
  if (!raw) return null;
  try {
    const pause = JSON.parse(raw) as Pause;
    // A pause belongs to one key and ends on its own.
    if (pause.key !== keyHint(key) || pause.until <= Date.now()) return null;
    return pause;
  } catch {
    return null;
  }
}

export function clearPause() {
  withStorage(device, (s) => s.removeItem(storageKeys.ownKeyPause));
  changed();
}

const nextUtcMidnight = () => {
  const now = new Date();
  return Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() + 1);
};

/** How long to skip a key after a failure. Failures tied to one message don't pause it. */
function pauseFor(error: AiError): number | null {
  switch (error.code) {
    case "invalid_key":
      return Number.MAX_SAFE_INTEGER; // until the learner changes the key or checks it again
    case "daily_limit":
      return nextUtcMidnight() - Date.now();
    case "rate_limited":
      return (error.retryAfter ? Math.min(error.retryAfter, 300) : 60) * 1000;
    case "no_credits":
    case "privacy_settings":
    case "model_unavailable":
      return 15 * 60_000;
    case "network":
      return 2 * 60_000;
    case "upstream_unavailable":
      return 30_000;
    default:
      return null;
  }
}

/** The key and model to use now, or null when there is no key or it is paused. */
export function ownKeyReady(): { key: string; model: OwnKeyModel } | null {
  const stored = readKey();
  if (!stored || readPause(stored.key)) return null;
  return { key: stored.key, model: readModel() };
}

export function recordOwnKeySuccess(model: string) {
  writeLastUse({ via: "own", model, at: Date.now() });
}

/** Englishy's AI answered without asking the key, because the key is paused. */
export function recordOwnKeySkipped() {
  const stored = readKey();
  const pause = stored && readPause(stored.key);
  if (pause) writeLastUse({ via: "site", reason: pause.reason, at: Date.now(), skipped: true });
}

/** The key's request failed and Englishy's AI is taking over. */
export function recordOwnKeyFailure(error: AiError) {
  const stored = readKey();
  const wait = pauseFor(error);
  if (stored && wait !== null)
    withStorage(device, (s) =>
      s.setItem(
        storageKeys.ownKeyPause,
        JSON.stringify({
          until: Math.min(Date.now() + wait, Number.MAX_SAFE_INTEGER),
          code: error.code,
          reason: error.message,
          key: keyHint(stored.key),
        } satisfies Pause),
      ),
    );
  writeLastUse({ via: "site", reason: error.message, at: Date.now() });
}

export interface OwnKeyState {
  stored: { key: string; remembered: boolean } | null;
  model: OwnKeyModel;
  pause: Pause | null;
  lastUse: OwnKeyUse;
}
let snapshot: { version: number; state: OwnKeyState } | null = null;
function getState(): OwnKeyState {
  if (snapshot?.version !== version) {
    const stored = readKey();
    snapshot = {
      version,
      state: {
        stored,
        model: readModel(),
        pause: stored ? readPause(stored.key) : null,
        lastUse: readLastUse(),
      },
    };
  }
  return snapshot.state;
}
/** The key, its model, whether it is paused, and what answered the last AI request. */
export function useOwnKey() {
  return useSyncExternalStore(subscribe, getState, getState);
}

// ---- Errors ----------------------------------------------------------------------

/** A learner-friendly error for an OpenRouter error status and message. */
export function openRouterError(status: number, message = "", retryAfter?: number) {
  const text = message.toLowerCase();
  switch (status) {
    case 401:
      return new AiError(
        "invalid_key",
        "OpenRouter did not accept your key. It may be mistyped, disabled or deleted.",
      );
    case 402:
      return new AiError(
        "no_credits",
        "OpenRouter paused your key because the account balance is below zero.",
      );
    case 403:
      return new AiError("refused", "OpenRouter's safety check refused this message.");
    case 404:
      if (text.includes("data policy") || text.includes("privacy"))
        return new AiError(
          "privacy_settings",
          "Your OpenRouter privacy settings don't allow the providers that run these free models.",
        );
      return new AiError(
        "model_unavailable",
        "These free models aren't available on OpenRouter right now.",
      );
    case 408:
      return new AiError("timeout", "Your key's model took too long to reply.");
    case 429:
      if (text.includes("per-day") || text.includes("per day"))
        return new AiError(
          "daily_limit",
          "Your key has used today's free messages. They come back at midnight UTC.",
        );
      if (text.includes("per-min") || text.includes("per min"))
        return new AiError(
          "rate_limited",
          "Your key reached the free limit of 20 messages a minute.",
          retryAfter,
        );
      return new AiError(
        "upstream_unavailable",
        "The free NVIDIA models are busy right now.",
        retryAfter,
      );
    case 400:
      return new AiError("invalid_request", "OpenRouter could not use this request.");
    default:
      return new AiError(
        "upstream_unavailable",
        "The free NVIDIA models are busy or unavailable right now.",
        retryAfter,
      );
  }
}

export async function errorFromOpenRouter(response: Response) {
  let message = "";
  try {
    const body = await response.json();
    message = String(body?.error?.message ?? "");
  } catch {
    // Not JSON.
  }
  const retry = Number(response.headers.get("Retry-After"));
  return openRouterError(
    response.status,
    message,
    Number.isFinite(retry) && retry > 0 ? retry : undefined,
  );
}

// ---- Key check -------------------------------------------------------------------

export interface KeyInfo {
  /** Free-model requests today (UTC), when OpenRouter reports them. */
  free: { used: number; limit: number; remaining: number } | null;
}

/** Asks OpenRouter about the key. Doesn't use up a free message. */
export async function checkKey(key: string, signal?: AbortSignal): Promise<KeyInfo> {
  if (typeof navigator !== "undefined" && !navigator.onLine)
    throw new AiError("offline", "You are offline. Checking a key needs an internet connection.");
  let response: Response;
  try {
    response = await fetch(`${OPENROUTER}/key`, {
      headers: { Authorization: `Bearer ${key}`, Accept: "application/json" },
      credentials: "omit",
      cache: "no-store",
      signal,
    });
  } catch {
    throw new AiError(
      "network",
      "Could not reach OpenRouter. Check your connection (or any ad or content blocker for openrouter.ai) and try again.",
    );
  }
  if (!response.ok) throw await errorFromOpenRouter(response);
  const data = (await response.json())?.data ?? {};
  const free = data.free_model_daily_requests;
  const number = (value: unknown) =>
    typeof value === "number" && Number.isFinite(value) ? value : null;
  const limit = number(free?.limit);
  if (limit === null) return { free: null };
  const used = number(free.used) ?? 0;
  return {
    free: { used, limit, remaining: Math.max(0, number(free.remaining) ?? limit - used) },
  };
}
