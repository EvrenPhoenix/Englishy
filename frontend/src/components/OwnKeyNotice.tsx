import { useEffect, useRef, useState } from "react";
import { Link } from "react-router";
import { KeyRound, X } from "lucide-react";
import { useOwnKey, type OwnKeyUse } from "../lib/own-key";
import { Badge } from "./ui";

/** A short note, on any page, when the learner's own key failed and Englishy's AI answered instead. */
export function OwnKeyFallbackNotice() {
  const { lastUse } = useOwnKey();
  const [shown, setShown] = useState<OwnKeyUse>(null);
  const seen = useRef(0);
  useEffect(() => {
    // Once per failure: not again for each request while the key is paused.
    if (lastUse?.via === "site" && !lastUse.skipped && lastUse.at !== seen.current) {
      seen.current = lastUse.at;
      setShown(lastUse);
    }
  }, [lastUse]);
  useEffect(() => {
    if (!shown) return;
    const timer = setTimeout(() => setShown(null), 9000);
    return () => clearTimeout(timer);
  }, [shown]);
  if (shown?.via !== "site") return null;
  return (
    <div className="pointer-events-none fixed inset-x-0 top-20 z-50 flex justify-center px-4 lg:top-5">
      <div
        role="status"
        className="animate-pop pointer-events-auto flex max-w-md items-start gap-3 rounded-2xl border border-border bg-raised p-3.5 text-sm shadow-raised"
      >
        <KeyRound className="mt-0.5 size-4 shrink-0 text-warning" aria-hidden />
        <p className="min-w-0">
          <span className="font-medium">Your key didn't work, so Englishy's AI answered.</span>{" "}
          <span className="text-muted">{shown.reason}</span>{" "}
          <Link
            to="/ownkey"
            className="font-medium text-primary-text underline underline-offset-2"
            onClick={() => setShown(null)}
          >
            Key settings
          </Link>
        </p>
        <button
          type="button"
          aria-label="Close"
          onClick={() => setShown(null)}
          className="-m-1 grid size-7 shrink-0 place-items-center rounded-full text-muted hover:bg-surface-2"
        >
          <X className="size-4" aria-hidden />
        </button>
      </div>
    </div>
  );
}

/** Shows that AI requests go to the learner's own key first (or that it is paused). */
export function OwnKeyBadge() {
  const own = useOwnKey();
  if (!own.stored) return null;
  return (
    <Link
      to="/ownkey"
      className="rounded-full"
      title={own.pause ? "Your key is paused: Englishy's AI is answering" : "Answered with your own key first"}
    >
      <Badge icon={KeyRound} tone={own.pause ? "warning" : "primary"}>
        {own.pause ? "Key paused" : "Your key"}
      </Badge>
    </Link>
  );
}
