import type { Exercise, Lesson, LessonCard } from "../../data/types";

/** One screen of a lesson: a card to read, or a question. */
export type Step =
  | { kind: "card"; card: LessonCard; number: number; cards: number }
  | { kind: "question"; exercise: Exercise };

/** A lesson's cards: its own, or (for a lesson without them) one card per paragraph with the questions at the end. */
export function lessonCards(lesson: Lesson): LessonCard[] {
  if (lesson.cards?.length) return lesson.cards;
  const cards: LessonCard[] = lesson.explanation.map((_, i) => ({ explain: [i], ask: [] }));
  if (!cards.length) cards.push({ explain: [], ask: [] });
  const last = cards[cards.length - 1];
  last.examples = lesson.examples.map((_, i) => i);
  last.ask = lesson.exercises.map((_, i) => i);
  return cards;
}

/** The lesson's screens in order: each card, then the questions it asks. */
export function lessonSteps(lesson: Lesson): Step[] {
  const cards = lessonCards(lesson);
  return cards.flatMap((card, i): Step[] => [
    { kind: "card", card, number: i + 1, cards: cards.length },
    ...card.ask.map((n): Step => ({ kind: "question", exercise: lesson.exercises[n] })),
  ]);
}

/** The questions in the order the lesson asks them. */
export const askingOrder = (steps: Step[]) =>
  steps.flatMap((step) => (step.kind === "question" ? [step.exercise] : []));
