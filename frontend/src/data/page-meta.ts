import { SCENARIOS } from "../../../shared/scenarios";
import { grammar } from "./grammar";
import { guides } from "./guides";

export interface PageMeta {
  title: string;
  description: string;
}

/**
 * The titles and descriptions of the pages meant to be found and shared. The pages show them (usePageMeta), and the
 * Worker writes them into the HTML it sends for each address (deploy/embedded-worker.ts), because link previews and
 * some crawlers don't run the app's JavaScript.
 */
export const sitePages = {
  "/learn": {
    title: "Learn English step by step",
    description:
      "A structured English course from absolute beginner (Pre-A1) to A1, aligned with CEFR levels.",
  },
  "/grammar": {
    title: "English grammar library",
    description:
      "Clear, simple explanations of English grammar with examples, common mistakes and practice exercises.",
  },
  "/conversation": {
    title: "English conversation practice",
    description:
      "Practise real English conversations with an AI role-play partner: ordering food, directions, hotels, job interviews and more.",
  },
  "/writing": {
    title: "English writing practice",
    description:
      "Get clear feedback on your English writing that separates real mistakes from optional style improvements.",
  },
  "/reallife": {
    title: "Understand English messages and write your reply",
    description:
      "Paste an English message, email or letter you received and understand it in your language, then write your reply in English. Learn the useful words as you go.",
  },
} satisfies Record<string, PageMeta>;

/** The title and description of the page at a canonical path, or undefined for one with none of its own. */
export function pageMeta(path: string): PageMeta | undefined {
  if (Object.hasOwn(sitePages, path))
    return sitePages[path as keyof typeof sitePages];
  const [, section, id, ...rest] = path.split("/");
  if (!id || rest.length) return undefined;
  if (section === "guides") {
    const guide = guides.find((item) => item.slug === id);
    return guide && { title: guide.title, description: guide.description };
  }
  if (section === "grammar") {
    const topic = grammar.find((item) => item.id === id);
    return (
      topic && {
        title: `${topic.title} · English grammar`,
        description: topic.summary,
      }
    );
  }
  if (section === "conversation") {
    const scenario = SCENARIOS.find((item) => item.id === id);
    return (
      scenario && {
        title: `${scenario.title} · Conversation practice`,
        description: scenario.setting,
      }
    );
  }
  return undefined;
}
