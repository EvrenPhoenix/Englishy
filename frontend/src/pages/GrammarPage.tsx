import * as React from "react";
import { Link } from "react-router";
import { usePageMeta } from "../lib/use-page-meta";
import { sitePages } from "../data/page-meta";
import { useTranslate } from "../i18n/provider";
import { ChevronRight, Search } from "lucide-react";
import { LEVEL_LABELS } from "../../../shared/constants";
import { grammar } from "../data/grammar";
import { grammarCategories, grammarCategoryLabel } from "../data/grammar-categories";
import { classes, EmptyState } from "../components/ui";
const order = grammarCategories.map((item) => item.id);
export function GrammarPage() {
  const translate = useTranslate();
  usePageMeta({ ...sitePages["/grammar"], path: "/grammar" });
  const [search, setSearch] = React.useState("");
  const [category, setCategory] = React.useState("All");
  const categoryName = (id: string) => {
    const label = grammarCategoryLabel(id);
    return label ? translate(label) : id;
  };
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
          .sort((a, b) => order.indexOf(a) - order.indexOf(b))
          .map((name) => [
            name,
            visibleTopics.filter((topic) => topic.category === name),
          ])
      : [[null, visibleTopics]];
  return (
    <div>
      <h1 className="sr-only">{translate("nav.grammar")}</h1>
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
          placeholder={translate("grammar.search")}
          className="field h-12 w-full ps-11 pe-3 text-[1.0625rem]"
        />
      </label>
      <div
        className="-mx-1 mt-3 mb-8 flex gap-2 overflow-x-auto px-1 py-1 sm:flex-wrap sm:overflow-visible"
        role="group"
        aria-label={translate("common.category")}
      >
        {grammarCategories.map(({ id, label }) => (
          <button
            key={id}
            type="button"
            aria-pressed={category === id}
            onClick={() => setCategory(id)}
            className={classes(
              "h-10 shrink-0 rounded-full px-4 text-[0.95rem] whitespace-nowrap transition-colors",
              category === id
                ? "bg-primary-soft font-medium text-primary-text"
                : "bg-surface text-text/85 ring-1 ring-border hover:ring-border-strong",
            )}
          >
            {translate(label)}
          </button>
        ))}
      </div>
      {visibleTopics.length === 0 ? (
        <EmptyState icon={Search} title={translate("grammar.noTopics")}>
          {translate("grammar.noTopicsBody")}
        </EmptyState>
      ) : (
        groups.map(([name, topics]) => (
          <section
            key={name ?? "all"}
            aria-label={name ? categoryName(name) : undefined}
            className="mt-10 first:mt-0"
          >
            {name && (
              <h2 className="mb-3 text-[1.2rem] font-semibold tracking-[-0.01em]">
                {categoryName(name)}
              </h2>
            )}
            <ul className="card divide-y divide-border overflow-hidden">
              {topics.map((topic) => (
                <li key={topic.id}>
                  <Link
                    to={`/grammar/${topic.id}`}
                    className="group flex items-center gap-4 px-5 py-4 hover:bg-surface-2/60"
                  >
                    <span className="min-w-0 flex-1" lang="en">
                      <span className="block font-medium">{topic.title}</span>
                      <span className="line-clamp-1 text-sm text-muted sm:line-clamp-2">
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
