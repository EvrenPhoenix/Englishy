// Browser client for the Worker's /api/ai/* routes: JSON requests, streamed
// (server-sent event) replies, and learner-friendly error messages.
// Every AI request needs a Turnstile session (see worker/services/turnstile.ts):
// before the first one, the page runs a quick bot check and the Worker sets a
// session cookie that lasts an hour, so later requests need no new check.

import { ChallengeError, runChallenge, type ChallengeProblem } from "./turnstile";

export class AiError extends Error {
  code: string;
  retryAfter?: number;
  constructor(code: string, message: string, retryAfter?: number) {
    super(message);
    this.code = code;
    this.retryAfter = retryAfter;
  }
}

const messages = {
  offline:
    "You are offline. AI features need an internet connection. Lessons, vocabulary and grammar still work.",
  network:
    "We could not reach the AI service. Check your connection and try again.",
  aborted: "Stopped.",
};
const STREAM_IDLE_MS = 60_000;

const isOffline = () => typeof navigator !== "undefined" && !navigator.onLine;

async function errorFromResponse(response: Response) {
  try {
    const body = await response.json();
    if (body?.error?.code)
      return new AiError(
        body.error.code,
        body.error.message ?? messages.network,
        body.error.retryAfter,
      );
  } catch {
    // Not JSON: fall through to the generic message.
  }
  return new AiError(
    response.status === 429 ? "rate_limited" : "upstream_unavailable",
    "The AI service is temporarily unavailable. Please try again shortly.",
  );
}

function errorFromFailure(error: unknown, signal?: AbortSignal) {
  if (
    signal?.aborted ||
    (error instanceof DOMException && error.name === "AbortError")
  )
    return new AiError("aborted", messages.aborted);
  if (isOffline()) return new AiError("offline", messages.offline);
  return new AiError("network", messages.network);
}

// ---- Turnstile session -------------------------------------------------------

const checkMessages: Record<ChallengeProblem, string> = {
  unavailable:
    "We could not load the quick security check that protects the AI features. Check your connection (or any blocker for challenges.cloudflare.com) and try again.",
  failed: "The quick security check did not go through. Please try again.",
  unsupported:
    "This browser cannot run the security check the AI features need. Please try another browser. Lessons and practice still work.",
  timeout: "The quick security check timed out. Please try again.",
};
/** Start a new session this long before the current one ends. */
const RENEW_BEFORE_MS = 60_000;
/** When this page's session cookie (HttpOnly, so not readable here) ends, in ms; 0 when unknown. */
let sessionEndsAt = 0;
let starting: Promise<void> | undefined;

type SessionStatus = {
  siteKey: string | null;
  action: string;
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
    throw new AiError("verification_unavailable", checkMessages.unavailable);
  let token: string;
  try {
    token = await runChallenge(status.siteKey, status.action, signal);
  } catch (error) {
    if (error instanceof ChallengeError)
      throw new AiError(`verification_${error.problem}`, checkMessages[error.problem]);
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

// ---- Requests ------------------------------------------------------------------

export async function postJson<T>(
  url: string,
  body: unknown,
  signal?: AbortSignal,
) {
  if (isOffline()) throw new AiError("offline", messages.offline);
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
  new AiError("timeout", "The AI took too long to reply. Please try again.");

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
  if (isOffline()) throw new AiError("offline", messages.offline);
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
  const reader = response.body.getReader();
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
            "The AI reply was interrupted. Please try again.",
          );
      }
    }
  } catch (error) {
    throw error instanceof AiError
      ? error
      : idle.signal.aborted && !signal?.aborted
        ? timeoutError()
        : errorFromFailure(error, signal);
  } finally {
    clearTimeout(timer);
  }
  return { text, finishReason };
}

export function aiErrorMessage(error: unknown) {
  if (!(error instanceof AiError)) return messages.network;
  return error.code === "rate_limited" && error.retryAfter
    ? `${error.message} (about ${Math.ceil(error.retryAfter)} seconds)`
    : error.message;
}
