import * as React from "react";
import { Link } from "react-router";
import { usePageMeta } from "../lib/use-page-meta";
import { sitePages } from "../data/page-meta";
import { useTranslate, type MessageKey } from "../i18n/provider";
import { LEVELS, LEVEL_LABELS } from "../../../shared/constants";
import { usePreferences } from "../components/PreferencesProvider";
import { classes } from "../components/ui";
import { ChevronRight, CircleCheck } from "lucide-react";
import { contentIcon } from "../components/content-icons";
import { scenarioCategories } from "../data/catalogues";
import { scenarios } from "../data/scenarios";
import { scenarioChats } from "../lib/conversations";
import { learnerDatabase } from "../lib/storage-keys";
import { useStoredValue } from "../lib/use-stored-value";
// The scenario categories' names, in the learner's language.
const categoryNames: Record<(typeof scenarioCategories)[number]["id"], MessageKey> = {
  all: "conversation.cat.all",
  social: "conversation.cat.social",
  daily: "conversation.cat.daily",
  travel: "conversation.cat.travel",
  work: "conversation.cat.work",
  health: "conversation.cat.health",
};

export function ConversationList() {
  const translate = useTranslate();
  const { prefs } = usePreferences();
  usePageMeta({ ...sitePages["/conversation"], path: "/conversation" });
  const [category, setCategory] = React.useState("all");
  const chats = useStoredValue(
    learnerDatabase.stores.conversations,
    scenarioChats,
    undefined,
  );
  const practised = new Set(
    (chats ?? []).filter((chat) => chat.report).map((chat) => chat.scenarioId),
  );
  const learnerLevel = LEVELS.indexOf(prefs.level);
  const visibleScenarios = scenarios.filter(
    (scenario) => category === "all" || scenario.category === category,
  );
  return (
    <div>
      <h1 className="sr-only">{translate("nav.conversation")}</h1>
      <div
        className="-mx-1 mb-8 flex gap-2 overflow-x-auto px-1 py-1 sm:flex-wrap sm:overflow-visible"
        role="group"
        aria-label={translate("common.category")}
      >
        {scenarioCategories.map((option) => (
          <button
            key={option.id}
            type="button"
            aria-pressed={category === option.id}
            onClick={() => setCategory(option.id)}
            className={classes(
              "h-10 shrink-0 rounded-full px-4 text-[0.95rem] whitespace-nowrap transition-colors",
              category === option.id
                ? "bg-primary-soft font-medium text-primary-text"
                : "bg-surface text-text/85 ring-1 ring-border hover:ring-border-strong",
            )}
          >
            {translate(categoryNames[option.id])}
          </button>
        ))}
      </div>
      <ul className="grid gap-3 sm:grid-cols-2">
        {visibleScenarios.map((scenario) => {
          const Icon = contentIcon(scenario.icon);
          const challenge =
            LEVELS.indexOf(scenario.minLevel) > Math.max(learnerLevel, 0) + 1;
          const done = practised.has(scenario.id);
          return (
            <li key={scenario.id}>
              <Link
                to={`/conversation/${scenario.id}`}
                className="card card-hover group flex h-full items-center gap-4 p-4 sm:p-5"
              >
                <span
                  className="grid size-11 shrink-0 place-items-center rounded-xl bg-surface-2 text-primary-text"
                  aria-hidden={true}
                >
                  <Icon className="size-5" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block font-medium" lang="en">
                    {scenario.title}
                  </span>
                  <span className="line-clamp-1 text-sm text-muted" lang="en">
                    {scenario.setting}
                  </span>
                  <span className="mt-1 flex flex-wrap items-center gap-x-2 text-sm text-muted">
                    <span>
                      {translate("conversation.from", {
                        level: LEVEL_LABELS[scenario.minLevel].code,
                      })}
                    </span>
                    {challenge && (
                      <>
                        <span aria-hidden>·</span>
                        <span className="text-accent">
                          {translate("conversation.challenge")}
                        </span>
                      </>
                    )}
                    {done && (
                      <>
                        <span aria-hidden>·</span>
                        <span className="inline-flex items-center gap-1 text-success">
                          <CircleCheck className="size-3.5" aria-hidden />
                          {translate("conversation.practised")}
                        </span>
                      </>
                    )}
                  </span>
                </span>
                <ChevronRight
                  className="size-4.5 shrink-0 text-muted transition-transform group-hover:translate-x-0.5 rtl:-scale-x-100 rtl:group-hover:-translate-x-0.5"
                  aria-hidden
                />
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
