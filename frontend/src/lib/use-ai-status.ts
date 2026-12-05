import { useEffect, useMemo, useState } from "react";
import { useOwnKey } from "./own-key";

interface AiStatus {
  available: boolean;
  enabled: boolean;
  configured: boolean;
}
let pending: Promise<AiStatus> | undefined;

function loadStatus(refresh = false) {
  if (!pending || refresh) {
    pending = fetch("/api/ai/status", {
      headers: { Accept: "application/json" },
    })
      .then(async (response) =>
        response.ok
          ? ((await response.json()) as AiStatus)
          : { available: false, enabled: false, configured: false },
      )
      .catch(() => {
        pending = undefined;
        return { available: false, enabled: true, configured: true };
      });
  }
  return pending;
}

export function useAiStatus() {
  const [status, setStatus] = useState<AiStatus>();
  useEffect(() => {
    let active = true;
    function refresh(force = false) {
      void loadStatus(force).then((value) => {
        if (active) setStatus(value);
      });
    }
    refresh();
    const online = () => refresh(true);
    window.addEventListener("online", online);
    return () => {
      active = false;
      window.removeEventListener("online", online);
    };
  }, []);
  // A learner's own key that isn't paused makes the AI features available even when Englishy's AI is not.
  const own = useOwnKey();
  const ownKeyWorks = !!own.stored && !own.pause;
  return useMemo(
    () =>
      status && ownKeyWorks && !status.available
        ? { ...status, available: true }
        : status,
    [status, ownKeyWorks],
  );
}
