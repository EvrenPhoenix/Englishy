import * as React from "react";
import { Link } from "react-router";
import { usePageMeta } from "../lib/use-page-meta";
import { useTranslate } from "../i18n/provider";
import { ChevronRight, Search } from "lucide-react";
import { LEVEL_LABELS } from "../../../shared/constants";
import { grammar } from "../data/grammar";
import { classes, PageHeader, EmptyState } from "../components/ui";
const categories = [
  "All",
  "Words",
  "Verbs and tenses",
  "Sentences",
  "Advanced structures",
];
export function GrammarPage() {
  const translate = useTranslate();
  usePageMeta({
    title: "English grammar library",
    description:
      "Clear, simple explanations of English grammar with examples, common mistakes and practice exercises.",
    path: "/grammar",
  });
  const [search, setSearch] = React.useState("");
  const [category, setCategory] = React.useState("All");
  const query = React.useDeferredValue(search.trim().toLowerCase());
  const visibleTopics = React.useMemo(
    () =>
      grammar
        .filter((topic) => category === "All" || topic.category === category)
        .filter(
          (topic) =>
            !query ||
            [topic.title, topic.summary, ...topic.examples, ...topic.simple]
              .join(" ")
              .toLowerCase()
              .includes(query),
        ),
    [query, category],
  );
  // With no filter, topics are grouped by category; a search or a category shows one plain list.
  const groups: [string | null, typeof visibleTopics][] =
    category === "All" && !query
      ? [...new Set(grammar.map((topic) => topic.category))]
          .sort((a, b) => categories.indexOf(a) - categories.indexOf(b))
          .map((name) => [
            name,
            visibleTopics.filter((topic) => topic.category === name),
          ])
      : [[null, visibleTopics]];
  return (
    <div>
      <PageHeader
        title={translate("nav.grammar")}
        subtitle={`${grammar.length} topics explained simply, with examples, common mistakes and practice. Available offline.`}
      />
      <label className="relative block">
        <span className="sr-only">{translate("common.search")}</span>
        <Search
          className="pointer-events-none absolute start-3.5 top-1/2 size-4.5 -translate-y-1/2 text-muted"
          aria-hidden={true}
        />
        <input
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          type="search"
          placeholder="Search, e.g. past, articles, questions"
          className="field h-12 w-full ps-11 pe-3 text-[1.0625rem]"
        />
      </label>
      <div
        className="-mx-1 mt-3 mb-8 flex gap-2 overflow-x-auto px-1 py-1 sm:flex-wrap sm:overflow-visible"
        role="group"
        aria-label="Category"
      >
        {categories.map((item) => (
          <button
            key={item}
            type="button"
            aria-pressed={category === item}
            onClick={() => setCategory(item)}
            className={classes(
              "h-10 shrink-0 rounded-full px-4 text-[0.95rem] whitespace-nowrap transition-colors",
              category === item
                ? "bg-primary-soft font-medium text-primary-text"
                : "bg-surface text-text/85 ring-1 ring-border hover:ring-border-strong",
            )}
          >
            {item}
          </button>
        ))}
      </div>
      {visibleTopics.length === 0 ? (
        <EmptyState icon={Search} title="No topics found">
          Try another word, or ask the AI tutor.
        </EmptyState>
      ) : (
        groups.map(([name, topics]) => (
          <section
            key={name ?? "all"}
            aria-label={name ?? undefined}
            className="mt-10 first:mt-0"
          >
            {name && (
              <h2 className="mb-3 text-[1.2rem] font-semibold tracking-[-0.01em]">
                {name}
              </h2>
            )}
            <ul className="card divide-y divide-border overflow-hidden">
              {topics.map((topic) => (
                <li key={topic.id}>
                  <Link
                    to={`/grammar/${topic.id}`}
                    className="group flex items-center gap-4 px-5 py-4 hover:bg-surface-2/60"
                  >
                    <span className="min-w-0 flex-1">
                      <span className="block font-medium">{topic.title}</span>
                      <span className="line-clamp-1 block text-sm text-muted sm:line-clamp-2">
                        {topic.summary}
                      </span>
                    </span>
                    <span className="shrink-0 rounded-full bg-surface-2 px-2.5 py-0.5 text-sm text-muted">
                      {LEVEL_LABELS[topic.level].code}
                    </span>
                    <ChevronRight
                      className="size-4.5 shrink-0 text-muted transition-transform group-hover:translate-x-0.5 rtl:-scale-x-100 rtl:group-hover:-translate-x-0.5"
                      aria-hidden
                    />
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ))
      )}
    </div>
  );
}
