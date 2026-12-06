import { Compass } from "lucide-react";
import { Link } from "react-router";
import { ButtonLink } from "../components/ui";
import { useTranslate } from "../i18n/provider";
import { usePageMeta } from "../lib/use-page-meta";

export function NotFound() {
  const t = useTranslate();
  usePageMeta({ title: t("notFound.title"), noindex: true });
  return (
    <div className="mx-auto max-w-md py-8 text-center sm:py-16">
      <span
        aria-hidden="true"
        className="mx-auto grid size-14 place-items-center rounded-2xl bg-surface-2 text-primary-text"
      >
        <Compass className="size-7" />
      </span>
      <h1 className="mt-6 text-[1.85rem] leading-tight font-semibold tracking-[-0.02em] text-balance sm:text-[2.25rem]">
        {t("notFound.title")}
      </h1>
      <p className="mt-3 text-[1.0625rem] text-muted">{t("notFound.body")}</p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <ButtonLink to="/home" size="lg">
          {t("nav.home")}
        </ButtonLink>
        <ButtonLink to="/learn" size="lg" variant="secondary">
          {t("nav.learn")}
        </ButtonLink>
      </div>
      <Link
        to="/help"
        className="mt-5 inline-flex min-h-11 items-center rounded-lg px-2 text-[0.95rem] text-primary-text hover:underline"
      >
        {t("nav.help")}
      </Link>
    </div>
  );
}
