import type { ReactNode } from "react";
import { useNavigate } from "react-router";
import { X } from "lucide-react";
import { useTranslate } from "../../i18n/provider";

/** Focus mode's top bar: no navigation, only a way back to the road and how far along you are. */
export function FocusBar({ children }: { children?: ReactNode }) {
  const t = useTranslate();
  const navigate = useNavigate();
  return (
    <div className="sticky top-0 z-20 -mx-5 -mt-7 mb-8 flex h-16 items-center gap-3 bg-bg px-5 sm:-mx-8 sm:px-8 lg:-mt-12">
      <button
        type="button"
        onClick={() => navigate("/learn")}
        className="grid size-10 shrink-0 place-items-center rounded-full text-muted hover:bg-surface-2 hover:text-text"
        aria-label={t("lesson.close")}
        title={t("lesson.close")}
      >
        <X className="size-5" aria-hidden />
      </button>
      {children}
    </div>
  );
}
