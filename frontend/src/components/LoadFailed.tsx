import { CloudOff, RotateCcw } from "lucide-react";
import { useTranslate } from "../i18n/provider";
import { Button } from "./ui";

/** Part of the course could not download (offline before it was ever opened): say so, with a button to try again. */
export function LoadFailed({ retry, className }: { retry: () => void; className?: string }) {
  const t = useTranslate();
  return (
    <div className={className} role="status">
      <p className="flex items-start gap-2 text-muted">
        <CloudOff className="mt-0.5 size-5 shrink-0" aria-hidden />
        {t("lesson.loadFailed")}
      </p>
      <Button className="mt-4" icon={RotateCcw} onClick={retry}>
        {t("common.retry")}
      </Button>
    </div>
  );
}
