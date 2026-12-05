// Runs one of the Worker's AI routes in the browser with the learner's own OpenRouter key: the very same code
// (worker/routes/ai.ts), so prompts, history limits, answer checks and JSON repair match Englishy's own AI exactly.
// Only the provider differs: OpenRouter's free NVIDIA models instead of NVIDIA's API with Englishy's key.
// Loaded only when a learner has added a key (lib/ai.ts imports it on demand).

import { aiRoutes } from "../../../worker/routes/ai";
import { NvidiaClient } from "../../../worker/services/nvidia";
import { ApiError } from "../../../worker/lib/http";
import type { AiConfig } from "../../../worker/env";
import { AiError } from "./ai-error";
import { errorFromOpenRouter, modelsInOrder, OPENROUTER } from "./own-key";

/** The AI routes the runner can answer: /api/ai/<name>. */
export const ownKeyRoute = (url: string) => {
  const name = /^\/api\/ai\/([a-z]+)$/.exec(url)?.[1];
  return name && Object.hasOwn(aiRoutes, name) ? aiRoutes[name] : undefined;
};

/**
 * Answers an AI request with the learner's key and returns the same Response the Worker would send (Englishy's
 * server-sent events or JSON). Throws an AiError when the key's request fails; the caller then asks Englishy's AI.
 */
export async function runWithOwnKey(
  url: string,
  body: unknown,
  key: string,
  model: string,
  signal?: AbortSignal,
): Promise<Response> {
  const route = ownKeyRoute(url);
  if (!route) throw new AiError("not_supported", "This feature can't use your key.");
  const cfg: AiConfig = {
    enabled: true,
    configured: true,
    apiKey: key,
    baseUrl: OPENROUTER,
    models: { default: model, tutor: model, conversation: model, structured: model },
    disableThinking: "off", // OpenRouter's own reasoning switch is set below instead.
    dailyPerClient: 0,
    dailyGlobal: 0,
    maxOutputTokens: 2400,
    timeoutMs: 45_000,
    allowedOrigins: [],
  };
  let failure: AiError | undefined;
  // The Worker's NVIDIA client builds the request; this turns it into OpenRouter's form: the free models in order
  // (OpenRouter moves on to the next when one is busy), reasoning off, no cookies.
  const toOpenRouter = async (input: RequestInfo | URL, init?: RequestInit) => {
    const { model: first, chat_template_kwargs: _unused, ...rest } = JSON.parse(String(init?.body));
    void _unused;
    let response: Response;
    try {
      response = await fetch(input, {
        ...init,
        body: JSON.stringify({ ...rest, models: modelsInOrder(first), reasoning: { enabled: false } }),
        credentials: "omit",
        cache: "no-store",
      });
    } catch (error) {
      if (!signal?.aborted)
        failure = new AiError("network", "This device could not reach OpenRouter.");
      throw error;
    }
    if (!response.ok) failure = await errorFromOpenRouter(response.clone());
    return response;
  };
  // No retries and no waiting: if the key's request fails, Englishy's AI takes over at once.
  const client = new NvidiaClient(cfg, toOpenRouter, async () => {}, 0, 0);
  const request = new Request(new URL(url, location.origin), {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
    signal,
  });
  try {
    return await route({ request, cfg, client, headers: {} });
  } catch (error) {
    if (signal?.aborted) throw new AiError("aborted", "Stopped.");
    if (failure) throw failure;
    if (error instanceof ApiError)
      throw new AiError(
        error.code,
        error.code === "invalid_output"
          ? "Your key's model gave an answer that didn't pass Englishy's checks."
          : error.code === "timeout"
            ? "Your key's model took too long to reply."
            : "Your key's request didn't work.",
      );
    throw new AiError("upstream_unavailable", "Your key's request didn't work.");
  }
}
