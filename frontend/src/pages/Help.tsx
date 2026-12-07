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
  const found = questions.length + articles.length;
  // An address like /help#privacy opens that article; a search opens every article and question it finds.
  const linked = hash.slice(1);
  const heading = "text-[1.2rem] font-semibold tracking-[-0.01em]";
  const summary =
    "flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 px-5 py-3.5 font-medium hover:bg-surface-2/60 [&::-webkit-details-marker]:hidden";
  return (
    <div className="mx-auto max-w-2xl">
      <h1 className="text-[2rem] leading-tight font-semibold tracking-[-0.02em] text-balance sm:text-[2.5rem]">
        {title}
      </h1>
      <label className="relative mt-6 block">
        <span className="sr-only">{t("help.search")}</span>
        <Search
          className="pointer-events-none absolute start-4 top-1/2 size-5 -translate-y-1/2 text-muted"
          aria-hidden
        />
        <input
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder={t("help.search")}
          className="field h-12 w-full ps-12 pe-4 text-[1.0625rem]"
        />
      </label>
      {search && (
        <p className="mt-4 text-[0.95rem] text-muted" role="status">
          {found === 0
            ? t("help.noMatch", { query: query.trim() })
            : t(found === 1 ? "help.resultOne" : "help.resultMany", { n: found })}
        </p>
      )}
      {/* The questions and articles themselves are in English. */}
      {questions.length > 0 && (
        <section
          id="faq"
          aria-labelledby="faq-h"
          className="mt-10 scroll-mt-24"
        >
          <h2 id="faq-h" className={heading}>
            {t("help.questions")}
          </h2>
          <div className="card mt-4 divide-y divide-border overflow-hidden">
            {questions.map((entry) => (
              <details
                key={entry.q + (search ? ":found" : "")}
                open={Boolean(search)}
                className="group"
                lang="en"
              >
                <summary className={summary}>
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
      {articles.length > 0 && (
        <section aria-labelledby="articles-h" className="mt-10">
          <h2 id="articles-h" className={heading}>
            {t("help.howItWorks")}
          </h2>
          <div className="card mt-4 divide-y divide-border overflow-hidden">
            {articles.map(({ id, title, children }) => {
              const open = Boolean(search) || linked === id;
              return (
                <details
                  key={id + (open ? ":open" : "")}
                  id={id}
                  open={open}
                  className="group scroll-mt-24"
                  lang="en"
                >
                  <summary className={summary}>
                    {title}
                    <ChevronDown
                      className="size-5 shrink-0 text-muted transition-transform group-open:rotate-180"
                      aria-hidden
                    />
                  </summary>
                  <div
                    className={classes(
                      "space-y-3.5 px-5 pb-6 leading-[1.7] text-text/90 [&_li]:ms-5 [&_li]:list-disc [&_li]:marker:text-primary [&_ul]:space-y-2",
                      (id === "privacy" || id === "accessibility") &&
                        "[&>p:last-child]:text-[0.95rem] [&>p:last-child]:leading-relaxed [&>p:last-child]:text-muted",
                    )}
                  >
                    {articleText(children, availability)}
                  </div>
                </details>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
}
