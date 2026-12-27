// The whole sentence a question teaches, shown and played once the learner has answered: "The cat is in the box.",
// not just "in".
import { modelAnswers } from "../data/model-answers";
import type { Exercise } from "../data/types";

/** Word tiles as a sentence: "Where is it ?" becomes "Where is it?". */
export const joinWords = (words: string[]) => words.join(" ").replace(/ ([,.?!])/g, "$1");

/** The gap filled in, without the hints and pictures that belong to the question: "She ___ (work) here. 🏠". */
const fillGap = (prompt: string, answer: string) =>
  prompt
    .replace(/\s*\([^)]*\)/g, "")
    .replace(/\s*\p{Extended_Pictographic}\uFE0F?/gu, "")
    .replace(/ ___(?='|’)|___/, (gap) => (gap === "___" && /^['’]/.test(answer) ? "" : gap.replace("___", "")) + answer)
    .replace(/ (?=['’](?:s|m|re|ll|ve|d)\b)/, "")
    .replace(/([.?!])[.?!]+$/, "$1")
    .trim();

/** The sentence to show and play after an answer, or "" when there is none (matching and free writing). */
export function modelAnswer(exercise: Exercise): string {
  const written = modelAnswers[exercise.id];
  if (written !== undefined) return written;
  switch (exercise.type) {
    case "mc":
      return exercise.prompt.includes("___")
        ? fillGap(exercise.prompt, exercise.options[exercise.answer])
        : exercise.options[exercise.answer];
    case "reading":
      return exercise.options[exercise.answer];
    case "blank":
      return exercise.prompt.includes("___") ? fillGap(exercise.prompt, exercise.answers[0]) : exercise.answers[0];
    case "order":
      return joinWords(exercise.words);
    case "translate":
    case "correct":
    case "recall":
      return exercise.answers[0];
    case "spot":
      return exercise.sentence
        .split(" ")
        .map((word, i) => (i === exercise.wrongIndex ? exercise.correction : word))
        .join(" ");
    case "listen":
    case "dictation":
      return exercise.audio;
    case "match":
    case "write":
      return "";
  }
}
