// Puts a lesson's listening questions (data/listening.ts) after the questions of the card they belong to. The lesson
// files stay as they are, so they can still be compared with the first release.
import { listening } from "../data/listening";
import type { Lesson } from "../data/types";

export function withListening(lesson: Lesson): Lesson {
  const questions = listening[lesson.id];
  if (!questions || !lesson.cards) return lesson;
  const exercises = [...lesson.exercises];
  const cards = lesson.cards.map((card) => ({ ...card, ask: [...card.ask] }));
  for (const { card, exercise } of questions) cards[card - 1].ask.push(exercises.push(exercise) - 1);
  return { ...lesson, exercises, cards };
}
