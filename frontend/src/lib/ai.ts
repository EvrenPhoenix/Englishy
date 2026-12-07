// Browser client for the Worker's /api/ai/* routes: JSON requests, streamed
// (server-sent event) replies, and learner-friendly error messages.
// Every AI request needs a Turnstile session (see worker/services/turnstile.ts):
// before the first one, the page runs a quick bot check and the Worker sets a
// session cookie that lasts an hour, so later requests need no new check.
// A learner who added their own OpenRouter key (lib/own-key.ts) is answered with it
// first; if that fails, the same request comes here at once (withOwnKey below).

import { translate, type MessageKey } from "../i18n/provider";
import { AiError } from "./ai-error";
import {
  ownKeyReady,
  recordOwnKeyFailure,
  recordOwnKeySkipped,
  recordOwnKeySuccess,
} from "./own-key";
import { ChallengeError, runChallenge, type ChallengeProblem } from "./turnstile";

export { AiError };

// Messages are made in the language the app shows when the error happens.
const messages = {
  offline: () => translate("ai.offline"),
  network: () => translate("ai.network"),
  aborted: () => translate("ai.stopped"),
};
/** The Worker's error codes (worker/lib/http.ts), each with its message in the learner's language. */
const serverMessages: Partial<Record<string, MessageKey>> = {
  ai_disabled: "ai.disabled",
  ai_not_configured: "ai.notConfigured",
  invalid_request: "ai.invalidRequest",
  rate_limited: "ai.rateLimited",
  daily_limit: "ai.dailyLimit",
  upstream_rate_limited: "ai.busy",
  upstream_unavailable: "ai.unavailable",
  invalid_model: "ai.invalidModel",
  timeout: "ai.serverTimeout",
  invalid_output: "ai.invalidOutput",
  forbidden_origin: "ai.forbiddenOrigin",
  payload_too_large: "ai.tooLarge",
  internal: "ai.internal",
  verification_required: "ai.checkRequired",
  verification_failed: "ai.checkFailed",
  verification_unavailable: "ai.verificationUnavailable",
  usage_unavailable: "ai.usageUnavailable",
};
const STREAM_IDLE_MS = 60_000;

const isOffline = () => typeof navigator !== "undefined" && !navigator.onLine;

async function errorFromResponse(response: Response) {
  try {
    const body = await response.json();
    if (body?.error?.code) {
      const key = serverMessages[body.error.code];
      return new AiError(
        body.error.code,
        key ? translate(key) : (body.error.message ?? messages.network()),
        body.error.retryAfter,
      );
    }
  } catch {
    // Not JSON: fall through to the generic message.
  }
  return new AiError(
    response.status === 429 ? "rate_limited" : "upstream_unavailable",
    translate("ai.unavailable"),
  );
}

function errorFromFailure(error: unknown, signal?: AbortSignal) {
  if (
    signal?.aborted ||
    (error instanceof DOMException && error.name === "AbortError")
  )
    return new AiError("aborted", messages.aborted());
  if (isOffline()) return new AiError("offline", messages.offline());
  return new AiError("network", messages.network());
}

// ---- Turnstile session -------------------------------------------------------

const checkMessages: Record<ChallengeProblem, MessageKey> = {
  unavailable: "ai.checkUnavailable",
  failed: "ai.checkFailed",
  unsupported: "ai.checkUnsupported",
  timeout: "ai.checkTimeout",
};
/** Start a new session this long before the current one ends. */
const RENEW_BEFORE_MS = 60_000;
/** When this page's session cookie (HttpOnly, so not readable here) ends, in ms; 0 when unknown. */
let sessionEndsAt = 0;
let starting: Promise<void> | undefined;

type SessionStatus = {
  siteKey: string | null;
  active: boolean;
  expiresAt: number | null;
};

async function startSession(signal?: AbortSignal) {
  const statusResponse = await fetch("/api/ai/session", {
    headers: { Accept: "application/json" },
    signal,
  });
  if (!statusResponse.ok) throw await errorFromResponse(statusResponse);
  const status = (await statusResponse.json()) as SessionStatus;
  if (
    status.active &&
    status.expiresAt &&
    status.expiresAt * 1000 - RENEW_BEFORE_MS > Date.now()
  ) {
    sessionEndsAt = status.expiresAt * 1000;
    return;
  }
  if (!status.siteKey)
    throw new AiError(
      "verification_unavailable",
      translate(checkMessages.unavailable),
    );
  let token: string;
  try {
    token = await runChallenge(status.siteKey, signal);
  } catch (error) {
    if (error instanceof ChallengeError)
      throw new AiError(
        `verification_${error.problem}`,
        translate(checkMessages[error.problem]),
      );
    throw error;
  }
  const response = await fetch("/api/ai/session", {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify({ token }),
    signal,
  });
  if (!response.ok) throw await errorFromResponse(response);
  const { expiresAt } = (await response.json()) as { expiresAt: number };
  sessionEndsAt = expiresAt * 1000;
}

function untilAborted<T>(promise: Promise<T>, signal?: AbortSignal) {
  if (!signal) return promise;
  return new Promise<T>((resolve, reject) => {
    const onAbort = () => reject(new DOMException("Aborted", "AbortError"));
    if (signal.aborted) return onAbort();
    signal.addEventListener("abort", onAbort, { once: true });
    promise.then(resolve, reject).finally(() => signal.removeEventListener("abort", onAbort));
  });
}

/** Makes sure this page has a Turnstile session, running one check for all requests that need it at once. */
async function ensureSession(signal?: AbortSignal) {
  for (let attempt = 0; attempt < 2; attempt++) {
    if (sessionEndsAt - RENEW_BEFORE_MS > Date.now()) return;
    starting ??= startSession(signal).finally(() => {
      starting = undefined;
    });
    try {
      return await untilAborted(starting, signal);
    } catch (error) {
      // Another request started the check and was then stopped: run our own.
      const stoppedByOther =
        error instanceof DOMException && error.name === "AbortError" && !signal?.aborted;
      if (!stoppedByOther || attempt > 0) throw error;
    }
  }
}

async function humanCheck(signal?: AbortSignal) {
  try {
    await ensureSession(signal);
  } catch (error) {
    throw error instanceof AiError ? error : errorFromFailure(error, signal);
  }
}

/** True when the Worker no longer accepts this page's session (expired, or the visitor changed network). */
async function needsNewCheck(response: Response) {
  if (response.status !== 403) return false;
  try {
    const body = await response.clone().json();
    return body?.error?.code === "verification_required";
  } catch {
    return false;
  }
}

// ---- The learner's own key ---------------------------------------------------------

const SKIP = Symbol("ask Englishy's AI");

/**
 * When the learner has added their own key (lib/own-key.ts), answer with it first, from this browser. If anything
 * goes wrong (key refused, limit reached, model busy, network, a reply that breaks off or fails the checks), record
 * why and return SKIP: the caller then sends the same request to Englishy's AI at once. Only the learner stopping
 * the request ends it here.
 */
async function withOwnKey<T>(
  url: string,
  body: unknown,
  signal: AbortSignal | undefined,
  read: (response: Response) => Promise<T>,
): Promise<T | typeof SKIP> {
  const ready = ownKeyReady();
  if (!ready) {
    recordOwnKeySkipped(); // only notes something when there is a key and it is paused
    return SKIP;
  }
  try {
    const { ownKeyRoute, runWithOwnKey } = await import("./own-key-runner");
    if (!ownKeyRoute(url)) return SKIP;
    const value = await read(await runWithOwnKey(url, body, ready.key, ready.model, signal));
    recordOwnKeySuccess(ready.model);
    return value;
  } catch (error) {
    if (signal?.aborted) throw new AiError("aborted", messages.aborted());
    recordOwnKeyFailure(
      error instanceof AiError
        ? error
        : new AiError("upstream_unavailable", translate("ownKey.requestFailed")),
    );
    return SKIP;
  }
}

// ---- Requests ------------------------------------------------------------------

export async function postJson<T>(
  url: string,
  body: unknown,
  signal?: AbortSignal,
) {
  if (isOffline()) throw new AiError("offline", messages.offline());
  const own = await withOwnKey(url, body, signal, async (response) => {
    if (!response.ok) throw await errorFromResponse(response);
    return (await response.json()) as T;
  });
  if (own !== SKIP) return own;
  const init: RequestInit = {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
    signal,
  };
  let response: Response;
  await humanCheck(signal);
  try {
    response = await fetch(url, init);
  } catch (error) {
    throw errorFromFailure(error, signal);
  }
  if (await needsNewCheck(response)) {
    sessionEndsAt = 0;
    await humanCheck(signal);
    try {
      response = await fetch(url, init);
    } catch (error) {
      throw errorFromFailure(error, signal);
    }
  }
  if (!response.ok) throw await errorFromResponse(response);
  return (await response.json()) as T;
}

const timeoutError = () =>
  new AiError("timeout", translate("ai.timeout"));

/**
 * Reads Englishy's server-sent events (event: delta / done / error), from the Worker or from the own-key runner,
 * which sends the same events. `keepAlive` runs whenever data arrives.
 */
async function readEvents(
  body: ReadableStream<Uint8Array>,
  onDelta: (chunk: string, text: string) => void,
  keepAlive: () => void = () => {},
) {
  const reader = body.getReader();
  const decoder = new TextDecoder();
  let buffer = "",
    text = "",
    finishReason = "stop";
  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      keepAlive();
      buffer += decoder.decode(value, { stream: true });
      let end: number;
      while ((end = buffer.indexOf("\n\n")) !== -1) {
        const block = buffer.slice(0, end);
        buffer = buffer.slice(end + 2);
        const event = /^event: (.+)$/m.exec(block)?.[1];
        const data = /^data: (.+)$/m.exec(block)?.[1];
        if (!event || !data) continue;
        const payload = JSON.parse(data);
        if (event === "delta" && payload.text) {
          text += payload.text;
          onDelta(payload.text, text);
        } else if (event === "done")
          finishReason = payload.finishReason ?? "stop";
        else if (event === "error")
          throw new AiError(
            payload.code ?? "upstream_unavailable",
            translate("ai.interrupted"),
          );
      }
    }
  } catch (error) {
    void reader.cancel().catch(() => {});
    throw error;
  }
  return { text, finishReason };
}

/**
 * POST and read a streamed reply. `onDelta` receives each new chunk and the text so
 * far. The request is abandoned after 60 seconds without new data.
 */
export async function streamText(
  url: string,
  body: unknown,
  onDelta: (chunk: string, text: string) => void,
  signal?: AbortSignal,
) {
  if (isOffline()) throw new AiError("offline", messages.offline());
  let shown = false;
  const own = await withOwnKey(url, body, signal, async (response) => {
    if (!response.ok || !response.body) throw await errorFromResponse(response);
    const result = await readEvents(response.body, (chunk, sofar) => {
      shown = true;
      onDelta(chunk, sofar);
    });
    if (result.finishReason === "error")
      throw new AiError("upstream_unavailable", translate("ownKey.brokeOff"));
    if (!result.text.trim())
      throw new AiError("invalid_output", translate("ownKey.emptyReply"));
    return result;
  });
  if (own !== SKIP) return own;
  // Clear what the key had shown: Englishy's AI writes the reply from the start.
  if (shown) onDelta("", "");
  // The bot check runs before the idle timer starts, so its time is not counted.
  await humanCheck(signal);
  const idle = new AbortController();
  const combined = signal
    ? AbortSignal.any([signal, idle.signal])
    : idle.signal;
  let timer = setTimeout(() => idle.abort(), STREAM_IDLE_MS);
  const keepAlive = () => {
    clearTimeout(timer);
    timer = setTimeout(() => idle.abort(), STREAM_IDLE_MS);
  };
  const init: RequestInit = {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "text/event-stream",
    },
    body: JSON.stringify(body),
    signal: combined,
  };
  let response: Response;
  try {
    response = await fetch(url, init);
    if (await needsNewCheck(response)) {
      clearTimeout(timer);
      sessionEndsAt = 0;
      await humanCheck(signal);
      keepAlive();
      response = await fetch(url, init);
    }
  } catch (error) {
    clearTimeout(timer);
    throw error instanceof AiError
      ? error
      : idle.signal.aborted && !signal?.aborted
        ? timeoutError()
        : errorFromFailure(error, signal);
  }
  if (!response.ok || !response.body) {
    clearTimeout(timer);
    throw await errorFromResponse(response);
  }
  try {
    return await readEvents(response.body, onDelta, keepAlive);
  } catch (error) {
    throw error instanceof AiError
      ? error
      : idle.signal.aborted && !signal?.aborted
        ? timeoutError()
        : errorFromFailure(error, signal);
  } finally {
    clearTimeout(timer);
  }
}

export function aiErrorMessage(error: unknown) {
  if (!(error instanceof AiError)) return messages.network();
  return error.code === "rate_limited" && error.retryAfter
    ? translate("ai.retryAfter", {
        message: error.message,
        n: Math.ceil(error.retryAfter),
      })
    : error.message;
}
