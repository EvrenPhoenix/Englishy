import type { MessageKey } from "../i18n/provider";

/** The grammar topics' categories in order, with the keys of their names in the learner's language. The topics
 * themselves are in English, and `GrammarTopic.category` holds a category's id. */
export const grammarCategories: { id: string; label: MessageKey }[] = [
  { id: "All", label: "grammar.cat.all" },
  { id: "Words", label: "grammar.cat.words" },
  { id: "Verbs and tenses", label: "grammar.cat.verbs" },
  { id: "Sentences", label: "grammar.cat.sentences" },
  { id: "Advanced structures", label: "grammar.cat.advanced" },
];

/** The key of a category's name, if it has one. */
export const grammarCategoryLabel = (id: string) =>
  grammarCategories.find((category) => category.id === id)?.label;
