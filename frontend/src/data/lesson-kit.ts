// Helpers for writing lessons card by card. A lesson written with `lesson()` becomes the same Lesson record as the
// lessons recovered from the first release: flat explanation, examples and exercises, numbered exercise ids, and a
// `cards` list that says which paragraphs, examples and questions belong together.
import type { Exercise, Lesson, LessonCard, Story } from "./types";

type Translations = NonNullable<Lesson["nativeTip"]>;
/** An exercise before it has an id. */
export type Question = Exercise extends infer E
  ? E extends unknown
    ? Omit<E, "id">
    : never
  : never;

const extra = (explanation?: string, hint?: string) => ({
  ...(explanation ? { explanation } : {}),
  ...(hint ? { hint } : {}),
});

/** Multiple choice. `answer` is the position of the right option. */
export const mc = (
  prompt: string,
  options: string[],
  answer: number,
  explanation?: string,
  hint?: string,
): Question => ({
  type: "mc",
  prompt,
  options,
  answer,
  ...extra(explanation, hint),
});

/** A gap (___) to fill. The first answer is the one shown after a mistake. */
export const blank = (
  prompt: string,
  answers: string | string[],
  explanation?: string,
  hint?: string,
): Question => ({
  type: "blank",
  prompt,
  answers: typeof answers === "string" ? [answers] : answers,
  ...extra(explanation, hint),
});

/** Put the words in order. Words are separated by spaces; punctuation is a word of its own ("Where is it ?"). */
export const order = (
  sentence: string,
  explanation?: string,
  alternatives?: string[],
): Question => ({
  type: "order",
  words: sentence.split(" "),
  ...(alternatives ? { alternatives } : {}),
  ...extra(explanation),
});

/** Match pairs: the left side stays in order, the right side is shuffled. */
export const match = (
  pairs: [string, string][],
  prompt?: string,
): Question => ({ type: "match", pairs, ...(prompt ? { prompt } : {}) });

/** Find the wrong word: `wrong` is the word as it appears in the sentence. */
export const spot = (
  sentence: string,
  wrong: string,
  correction: string,
  explanation?: string,
): Question => {
  const wrongIndex = sentence.split(" ").indexOf(wrong);
  if (wrongIndex < 0) throw new Error(`"${wrong}" is not a word of "${sentence}"`);
  return {
    type: "spot",
    sentence,
    wrongIndex,
    correction,
    prompt: "Which word is wrong?",
    ...extra(explanation),
  };
};

/** Correct the sentence. With `caseSensitive`, capital letters must be right too. */
export const fix = (
  sentence: string,
  answers: string | string[],
  explanation?: string,
  caseSensitive?: boolean,
): Question => ({
  type: "correct",
  sentence,
  answers: typeof answers === "string" ? [answers] : answers,
  ...(caseSensitive ? { caseSensitive } : {}),
  ...extra(explanation),
});

/** Write the word for a clue. */
export const recall = (
  clue: string,
  answers: string | string[],
  explanation?: string,
): Question => ({
  type: "recall",
  clue,
  answers: typeof answers === "string" ? [answers] : answers,
  ...extra(explanation),
});

/** Write it in English: shown in the learner's language, or `fallback` in English. */
export const translate = (
  source: Translations,
  fallback: string,
  answers: string | string[],
  explanation?: string,
): Question => ({
  type: "translate",
  source,
  fallback,
  answers: typeof answers === "string" ? [answers] : answers,
  ...extra(explanation),
});

/** A question about a short text. */
export const reading = (
  passage: string,
  prompt: string,
  options: string[],
  answer: number,
  explanation?: string,
  title?: string,
): Question => ({
  type: "reading",
  passage,
  prompt,
  options,
  answer,
  ...(title ? { title } : {}),
  ...extra(explanation),
});

/** Free writing, with an example answer. */
export const write = (prompt: string, minWords: number, sample?: string): Question => ({
  type: "write",
  prompt,
  minWords,
  ...(sample ? { sample } : {}),
});

/** One teaching card: what to read, then the questions that practise it. */
export interface CardDraft {
  explain: string | string[];
  examples?: { en: string; note?: string }[];
  ask: Question[];
}

type LessonDraft = Omit<Lesson, "explanation" | "examples" | "exercises" | "cards"> & {
  cards: CardDraft[];
};

/** A lesson from its cards. Exercise ids are `<lesson id>:1`, `:2` and so on, in the order they are asked. */
export function lesson({ cards: drafts, ...rest }: LessonDraft): Lesson {
  const explanation: string[] = [];
  const examples: Lesson["examples"] = [];
  const exercises: Exercise[] = [];
  const cards: LessonCard[] = [];
  for (const draft of drafts) {
    const paragraphs = typeof draft.explain === "string" ? [draft.explain] : draft.explain;
    const card: LessonCard = {
      explain: paragraphs.map((text) => explanation.push(text) - 1),
      ask: draft.ask.map(
        (question) =>
          exercises.push({ ...question, id: `${rest.id}:${exercises.length + 1}` } as Exercise) - 1,
      ),
    };
    if (draft.examples?.length)
      card.examples = draft.examples.map((example) => examples.push(example) - 1);
    cards.push(card);
  }
  return { ...rest, explanation, examples, exercises, cards };
}

/** A unit's story. Question ids are `story:<unit id>:1`, `:2` and so on. */
export function story({
  questions,
  ...rest
}: Omit<Story, "questions"> & { questions: Question[] }): Story {
  return {
    ...rest,
    questions: questions.map(
      (question, i) => ({ ...question, id: `story:${rest.unitId}:${i + 1}` }) as Exercise,
    ),
  };
}
