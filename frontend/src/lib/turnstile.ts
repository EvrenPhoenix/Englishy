// Runs one Cloudflare Turnstile challenge (the bot check in front of the AI features) and returns its token.
// Turnstile's script is loaded from challenges.cloudflare.com only when an AI feature is first used. The widget runs
// in Managed mode with appearance "interaction-only": most visitors see nothing at all, and the small panel at the
// bottom of the screen appears only when Turnstile wants the visitor to tick a box.
// The service worker never handles this script (it only serves same-origin files), and the page's CSP allows
// https://challenges.cloudflare.com in script-src and frame-src.

const SCRIPT_URL = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
const CHALLENGE_TIMEOUT_MS = 120_000;
/** Turnstile retries on its own after a failed attempt; give up after this many failures. */
const MAX_FAILURES = 2;

interface TurnstileApi {
  render(container: HTMLElement, options: Record<string, unknown>): string | null | undefined;
  remove(widgetId: string): void;
}

declare global {
  interface Window {
    turnstile?: TurnstileApi;
  }
}

export type ChallengeProblem = "unavailable" | "failed" | "unsupported" | "timeout";

export class ChallengeError extends Error {
  problem: ChallengeProblem;
  constructor(problem: ChallengeProblem) {
    super(problem);
    this.problem = problem;
  }
}

let loading: Promise<TurnstileApi> | undefined;

function loadTurnstile(): Promise<TurnstileApi> {
  if (window.turnstile) return Promise.resolve(window.turnstile);
  loading ??= new Promise<TurnstileApi>((resolve, reject) => {
    const script = document.createElement("script");
    script.src = SCRIPT_URL;
    script.async = true;
    script.onload = () =>
      window.turnstile
        ? resolve(window.turnstile)
        : reject(new ChallengeError("unavailable"));
    script.onerror = () => {
      script.remove();
      reject(new ChallengeError("unavailable"));
    };
    document.head.append(script);
  }).catch((error: unknown) => {
    // Let the next AI request try loading it again.
    loading = undefined;
    throw error;
  });
  return loading;
}

function createPanel() {
  const panel = document.createElement("div");
  // "invisible" (not "hidden"), so the challenge can run while the panel is not shown yet.
  panel.className =
    "invisible fixed inset-x-0 bottom-20 z-50 mx-auto w-fit max-w-[calc(100vw-2rem)] rounded-2xl border border-border bg-surface p-3 text-sm text-text shadow-raised lg:bottom-6";
  panel.setAttribute("role", "dialog");
  panel.setAttribute("aria-label", "Security check");
  panel.setAttribute("aria-hidden", "true");
  const note = document.createElement("p");
  note.className = "mb-2 text-muted";
  note.textContent = "Quick security check before the AI replies:";
  const slot = document.createElement("div");
  panel.append(note, slot);
  document.body.append(panel);
  return {
    slot,
    show() {
      panel.classList.remove("invisible");
      panel.removeAttribute("aria-hidden");
    },
    remove() {
      panel.remove();
    },
  };
}

/**
 * Runs a challenge for `siteKey` with `action` and resolves with the token (single use, valid for 300 seconds, so
 * send it to the Worker straight away). Rejects with a ChallengeError, or an AbortError when `signal` aborts.
 */
export async function runChallenge(
  siteKey: string,
  action: string,
  signal?: AbortSignal,
): Promise<string> {
  if (signal?.aborted) throw new DOMException("Aborted", "AbortError");
  const turnstile = await loadTurnstile();
  return new Promise<string>((resolve, reject) => {
    const ui = createPanel();
    let widgetId: string | undefined;
    let failures = 0;
    let done = false;
    const finish = (error: unknown, token?: string) => {
      if (done) return;
      done = true;
      clearTimeout(timer);
      signal?.removeEventListener("abort", onAbort);
      if (widgetId !== undefined) {
        try {
          turnstile.remove(widgetId);
        } catch {
          // Already gone.
        }
      }
      ui.remove();
      if (error) reject(error);
      else resolve(token as string);
    };
    const onAbort = () => finish(new DOMException("Aborted", "AbortError"));
    const timer = setTimeout(
      () => finish(new ChallengeError("timeout")),
      CHALLENGE_TIMEOUT_MS,
    );
    signal?.addEventListener("abort", onAbort, { once: true });
    if (signal?.aborted) return onAbort();
    try {
      widgetId =
        turnstile.render(ui.slot, {
          sitekey: siteKey,
          action,
          appearance: "interaction-only",
          theme:
            document.documentElement.dataset.theme === "dark" ? "dark" : "light",
          callback: (token: string) => finish(null, token),
          "error-callback": (code: string) => {
            // 110xxx: the widget is misconfigured (sitekey or hostname);
            // 200xxx: its frame could not load. Retrying won't help either.
            const broken = /^(110|200)/.test(String(code));
            if (broken) finish(new ChallengeError("unavailable"));
            else if (++failures >= MAX_FAILURES)
              finish(new ChallengeError("failed"));
            return true;
          },
          "unsupported-callback": () => finish(new ChallengeError("unsupported")),
          "before-interactive-callback": () => ui.show(),
        }) ?? undefined;
      if (widgetId === undefined) finish(new ChallengeError("unavailable"));
    } catch {
      finish(new ChallengeError("unavailable"));
    }
  });
}
