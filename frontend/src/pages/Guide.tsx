import { ArrowLeft, ArrowRight, BookOpen, ChevronRight } from "lucide-react";
import { Link, useParams } from "react-router";
import { BRAND } from "../../../shared/brand";
import { ButtonLink } from "../components/ui";
import { Brand } from "../components/Brand";
import { guides } from "../data/guides";
import type { Guide as GuideArticle } from "../data/types";
import { usePageMeta } from "../lib/use-page-meta";
import { pageMeta } from "../data/page-meta";

function Article({ guide }: { guide: GuideArticle }) {
  return (
    <article className="mt-8">
      <header>
        <p className="text-sm font-medium text-primary-text">Guide</p>
        <h1 className="mt-2 text-[2rem] leading-tight font-semibold tracking-[-0.02em] text-balance sm:text-[2.5rem]">
          {guide.title}
        </h1>
        <p className="mt-4 text-[1.125rem] leading-[1.7] text-muted">
          {guide.intro}
        </p>
      </header>
      {guide.sections.map((section) => (
        <section className="mt-12" key={section.heading}>
          <h2 className="text-[1.3rem] font-semibold tracking-[-0.01em]">
            {section.heading}
          </h2>
          <div className="mt-3 space-y-4 text-[1.0625rem] leading-[1.75]">
            {section.paragraphs?.map((text) => (
              <p key={text}>{text}</p>
            ))}
            {section.list && (
              <ul className="list-disc space-y-2 ps-6 marker:text-primary">
                {section.list.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            )}
          </div>
        </section>
      ))}
      <div className="tint mt-12 flex flex-col items-start gap-4 p-6 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-[1.0625rem]">
          {BRAND.name}
          {" is free, with no account. Try it now."}
        </p>
        <ButtonLink to={guide.cta.to} iconEnd={ArrowRight} className="shrink-0">
          {guide.cta.label}
        </ButtonLink>
      </div>
      <nav aria-labelledby="more-guides" className="mt-14">
        <h2
          id="more-guides"
          className="text-[1.3rem] font-semibold tracking-[-0.01em]"
        >
          More guides
        </h2>
        <ul className="card mt-4 divide-y divide-border overflow-hidden">
          {guides
            .filter((item) => item.slug !== guide.slug)
            .map((item) => (
              <li key={item.slug}>
                <Link
                  className="group flex items-center gap-4 px-5 py-4 hover:bg-surface-2/60"
                  to={`/guides/${item.slug}`}
                >
                  <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-surface-2 text-primary-text">
                    <BookOpen className="size-5" aria-hidden />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block font-medium">{item.title}</span>
                    <span className="line-clamp-1 text-sm text-muted">
                      {item.description}
                    </span>
                  </span>
                  <ChevronRight
                    className="size-5 shrink-0 text-muted group-hover:text-text rtl:-scale-x-100"
                    aria-hidden
                  />
                </Link>
              </li>
            ))}
        </ul>
      </nav>
    </article>
  );
}

export function Guide() {
  const { slug = "" } = useParams(),
    guide = guides.find((item) => item.slug === slug);
  usePageMeta({
    ...(pageMeta(`/guides/${slug}`) ?? { title: "Guide not found" }),
    path: `/guides/${slug}`,
    noindex: !guide,
  });
  return (
    // Guides are written in English only, so they read left to right in every interface language.
    <div className="min-h-dvh bg-bg" lang="en" dir="ltr">
      <header className="sticky top-0 z-30 border-b border-border/70 bg-bg/85 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-2xl items-center justify-between gap-4 px-5 sm:px-8">
          <Link to="/" aria-label={`${BRAND.name} home`} className="rounded-lg">
            <Brand />
          </Link>
          <ButtonLink to="/start" variant="secondary" size="sm">
            Start learning
          </ButtonLink>
        </div>
      </header>
      <main
        id="main"
        className="mx-auto max-w-2xl px-5 pt-8 pb-20 sm:px-8 sm:pt-12"
      >
        <Link
          to="/"
          className="-ms-1 inline-flex min-h-11 items-center gap-1.5 rounded-lg px-1 text-[0.95rem] text-muted hover:text-text"
        >
          <ArrowLeft aria-hidden className="size-4 rtl:-scale-x-100" />
          {BRAND.name}
        </Link>
        {guide ? (
          <Article guide={guide} />
        ) : (
          <div className="mt-8">
            <h1 className="text-[2rem] leading-tight font-semibold tracking-[-0.02em]">
              This guide does not exist
            </h1>
            <p className="mt-3 text-[1.0625rem] text-muted">
              It may have moved. These are the guides we have:
            </p>
            <ul className="mt-6 space-y-1">
              {guides.map((item) => (
                <li key={item.slug}>
                  <Link
                    className="inline-flex min-h-11 items-center text-[1.0625rem] text-primary-text hover:underline"
                    to={`/guides/${item.slug}`}
                  >
                    {item.title}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        )}
      </main>
    </div>
  );
}
