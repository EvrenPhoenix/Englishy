import type { Level, UiLanguage } from "../../../shared/constants";

type Translations = Partial<Record<UiLanguage, string>>;
export type CourseLevel = "pre-a1" | "a1";
type Choice = { prompt: string; options: string[]; answer: number };
export type Exercise = { id: string; explanation?: string; hint?: string } & (
  | ({ type: "mc" } & Choice)
  | ({ type: "reading"; passage: string; title?: string } & Choice)
  | {
      type: "blank";
      prompt: string;
      answers: string[];
      strictSpelling?: boolean;
    }
  | { type: "order"; words: string[]; alternatives?: string[] }
  | { type: "match"; pairs: [string, string][]; prompt?: string }
  | {
      type: "translate";
      source: Translations;
      fallback: string;
      answers: string[];
    }
  | {
      type: "spot";
      sentence: string;
      wrongIndex: number;
      correction: string;
      prompt?: string;
    }
  | {
      type: "correct";
      sentence: string;
      answers: string[];
      caseSensitive?: boolean;
    }
  | { type: "recall"; clue: string; answers: string[] }
  | { type: "write"; prompt: string; minWords: number; sample?: string }
  // Listening: `audio` is the text of the recording to play (lib/clip-name.ts finds it).
  | ({ type: "listen"; audio: string } & Choice)
  | { type: "dictation"; audio: string; answers: string[] }
);
/** A listening question, and the lesson card (1, 2, …) whose questions it follows. */
export interface ListeningQuestion {
  card: number;
  exercise: Exercise;
}
/**
 * One teaching card of a lesson: explanation paragraphs and examples to read, then the questions that practise them.
 * The numbers are positions in the lesson's explanation, examples and exercises.
 */
export interface LessonCard {
  explain: number[];
  examples?: number[];
  ask: number[];
}
export interface Lesson {
  id: string;
  level: CourseLevel;
  unitId: string;
  title: string;
  minutes: number;
  skill: string;
  icon: string;
  objectives: string[];
  explanation: string[];
  nativeTip?: Translations;
  examples: { en: string; note?: string }[];
  exercises: Exercise[];
  review: string[];
  vocab?: string[];
  grammarTopic?: string;
  /** What the learner can do after the lesson, shown when it ends: "You can now …". */
  canDo?: string;
  /** The order the lesson teaches in. Every explanation paragraph, example and exercise is on exactly one card. */
  cards?: LessonCard[];
}
/** A lesson as the course map lists it, without its content. */
export interface LessonSummary {
  id: string;
  title: string;
  minutes: number;
  icon: string;
}
export interface Unit {
  id: string;
  level: CourseLevel;
  title: string;
  description: string;
  /** The unit's goal, said as something the learner will be able to do. */
  canDo: string;
  /** The role-play that puts the unit to use (a scenario id). */
  scenario: string;
}
/** A short story at the end of a unit, written with the words the course has taught so far. */
export interface Story {
  unitId: string;
  title: string;
  /** Paragraphs; a line that starts with a name and a colon is a line of dialogue. */
  text: string[];
  questions: Exercise[];
}
export interface GrammarTopic {
  id: string;
  title: string;
  level: Level;
  category: string;
  summary: string;
  simple: string[];
  detailed: string[];
  examples: string[];
  mistakes: { wrong: string; right: string; why: string }[];
  notes?: string[];
  related: string[];
  exercises: Exercise[];
}
export interface VocabularyWord {
  id: string;
  word: string;
  pos: string;
  definition: string;
  ipa: string;
  topic: string;
  level: Level;
  examples: string[];
  translations: Translations;
  collocations?: string[];
  synonyms?: string[];
  antonyms?: string[];
}
export interface VocabularyTopic {
  id: string;
  title: string;
  icon: string;
}
export interface Guide {
  slug: string;
  short: string;
  title: string;
  description: string;
  intro: string;
  sections: { heading: string; paragraphs?: string[]; list?: string[] }[];
  cta: { label: string; to: string };
}
export interface PlacementStage {
  level: Level;
  questions: (Exercise & { skill: string })[];
}
