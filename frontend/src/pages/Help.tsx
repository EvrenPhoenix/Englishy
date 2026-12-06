import {
  Fragment,
  useDeferredValue,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { ChevronDown, Search } from "lucide-react";
import { Link, useLocation } from "react-router";
import { BRAND } from "../../../shared/brand";
import { faq, helpArticles } from "../data/catalogues";
import { classes } from "../components/ui";
import { useTranslate } from "../i18n/provider";
import { useAiStatus } from "../lib/use-ai-status";
import { usePageMeta } from "../lib/use-page-meta";

const sectionLinks = [
  ["faq", "Common questions"],
  ["start", "Getting started"],
  ["ai", "AI features"],
  ["offline", "Offline use"],
  ["privacy", "Privacy"],
  ["accessibility", "Accessibility"],
  ["about", "About"],
] as const;

type Status = "loading" | "online" | "offline";
type Content =
  | string
  | readonly Content[]
  | { statusText: Record<Status, string> }
  | { tag: "link"; to: string; children: Content }
  | { tag: "p" | "ul" | "li" | "kbd" | "strong"; children: Content };

function isList(node: Content): node is readonly Content[] {
  return Array.isArray(node);
}
/** The words of an article, for search. */
function plainText(node: Content): string {
  if (typeof node === "string") return node;
  if (isList(node)) return node.map(plainText).join(" ");
  if ("statusText" in node) return "";
  return plainText(node.children);
}
function articleText(node: Content, status: Status): ReactNode {
  if (typeof node === "string") return node;
  if (isList(node))
    return node.map((item, index) => (
      <Fragment key={index}>{articleText(item, status)}</Fragment>
    ));
  if ("statusText" in node) return node.statusText[status];
  const children = articleText(node.children, status);
  if (node.tag === "link")
    return (
      <Link
        className="text-primary-text underline underline-offset-2 hover:decoration-2"
        to={node.to}
      >
        {children}
      </Link>
    );
  if (node.tag === "kbd")
    return (
      <kbd className="rounded-md bg-surface-2 px-1.5 py-0.5 font-mono text-[0.9em] ring-1 ring-border">
        {children}
      </kbd>
    );
  const Tag = node.tag;
  return <Tag>{children}</Tag>;
}

export function Help() {
  const t = useTranslate(),
    status = useAiStatus(),
    { hash } = useLocation();
  const title = t("nav.help");
  usePageMeta({
    title,
    description: `How ${BRAND.name} works, what data is stored, accessibility features and AI limitations.`,
    path: "/help",
  });
  useEffect(() => {
    if (!hash) return;
    const frame = requestAnimationFrame(() =>
      document.getElementById(hash.slice(1))?.scrollIntoView(),
    );
    return () => cancelAnimationFrame(frame);
  }, [hash]);
  const [query, setQuery] = useState("");
  const search = useDeferredValue(query.trim().toLowerCase());
  const availability =
    status === undefined ? "loading" : status.available ? "online" : "offline";
  const matches = (text: string) =>
    !search || text.toLowerCase().includes(search);
  const questions = faq.filter((entry) => matches(`${entry.q} ${entry.a}`));
  const articles = helpArticles.filter((article) =>
    matches(`${article.title} ${plainText(article.children)}`),
  );
  const heading = "text-[1.3rem] font-semibold tracking-[-0.01em]";
  return (
    <div className="mx-auto max-w-2xl">
      <header>
        <h1 className="text-[2rem] leading-tight font-semibold tracking-[-0.02em] text-balance sm:text-[2.5rem]">
          {title}
        </h1>
        <p className="mt-3 text-[1.0625rem] leading-relaxed text-muted">
          {`How ${BRAND.name} works, what happens to your data, and what to expect from the AI.`}
        </p>
      </header>
      <label className="relative mt-8 block">
        <span className="sr-only">Search help</span>
        <Search
          className="pointer-events-none absolute start-4 top-1/2 size-5 -translate-y-1/2 text-muted"
          aria-hidden
        />
        <input
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search help"
          className="field h-12 w-full ps-12 pe-4 text-[1.0625rem]"
        />
      </label>
      {!search && (
        <nav
          aria-label="On this page"
          className="relative -mx-1 mt-4 flex gap-2 overflow-x-auto px-1 py-1 sm:flex-wrap sm:overflow-visible"
        >
          {sectionLinks.map(([id, label]) => (
            <a
              key={id}
              href={`#${id}`}
              className="inline-flex h-10 shrink-0 items-center rounded-full bg-surface px-4 text-[0.95rem] whitespace-nowrap text-text/85 ring-1 ring-border hover:ring-border-strong"
            >
              {label}
            </a>
          ))}
        </nav>
      )}
      {search && (
        <p className="mt-4 text-[0.95rem] text-muted" role="status">
          {questions.length + articles.length === 0
            ? `Nothing in help matches “${query.trim()}”. Try another word, or ask the AI tutor.`
            : `${questions.length + articles.length} ${questions.length + articles.length === 1 ? "result" : "results"}`}
        </p>
      )}
      {questions.length > 0 && (
        <section
          id="faq"
          aria-labelledby="faq-h"
          className="mt-12 scroll-mt-24"
        >
          <h2 id="faq-h" className={heading}>
            Common questions
          </h2>
          <div className="card mt-4 divide-y divide-border overflow-hidden">
            {questions.map((entry) => (
              <details
                key={entry.q + (search ? ":found" : "")}
                open={Boolean(search)}
                className="group"
              >
                <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 px-5 py-3.5 font-medium hover:bg-surface-2/60 [&::-webkit-details-marker]:hidden">
                  {entry.q}
                  <ChevronDown
                    className="size-5 shrink-0 text-muted transition-transform group-open:rotate-180"
                    aria-hidden
                  />
                </summary>
                <p className="px-5 pb-5 leading-relaxed text-muted">
                  {entry.a}
                </p>
              </details>
            ))}
          </div>
        </section>
      )}
      {articles.map(({ id, title, children }) => (
        <section
          key={id}
          id={id}
          aria-labelledby={`${id}-h`}
          className="mt-14 scroll-mt-24"
        >
          <h2 id={`${id}-h`} className={heading}>
            {title}
          </h2>
          <div
            className={classes(
              "mt-4 space-y-4 text-[1.0625rem] leading-[1.75] [&_li]:ms-5 [&_li]:list-disc [&_li]:marker:text-primary [&_ul]:space-y-2",
              (id === "privacy" || id === "accessibility") &&
                "[&>p:last-child]:text-[0.95rem] [&>p:last-child]:leading-relaxed [&>p:last-child]:text-muted",
            )}
          >
            {articleText(children, availability)}
          </div>
        </section>
      ))}
    </div>
  );
}
