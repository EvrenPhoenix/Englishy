// "Real life" (pages/RealLifePage.tsx): English from the learner's own life. Understand explains a text they
// received; Reply writes the message they need to send. What they asked and the answers are kept on this device only
// (localStorage, the last few, when "Keep my chats on this device" is on), and the words worth learning can be saved
// to Vocabulary, where they come back in review.

import { useSyncExternalStore } from "react";
import {
  LANGUAGE_NAMES,
  type Level,
  type NativeLanguage,
  type ReplyTone,
} from "../../../shared/constants";
import {
  replyResultSchema,
  understandResultSchema,
  type RealLifeWord,
  type ReplyResult,
  type UnderstandResult,
} from "../../../shared/schemas";
import { translate, type MessageKey } from "../i18n/provider";
import { newId } from "./activity";
import { storageKeys } from "./storage-keys";
import { newSrs, saveWord } from "./vocab";

export type RealLifeEntry =
  | { id: string; at: string; mode: "understand"; text: string; result: UnderstandResult }
  | {
      id: string;
      at: string;
      mode: "reply";
      intent: string;
      received: string;
      tone: ReplyTone;
      result: ReplyResult;
    };

/** Texts to try Understand with: their names are translated, the texts stay English. */
export const realLifeExamples: readonly { label: MessageKey; text: string }[] = [
  {
    label: "realLife.example.work",
    text: "Hi, we're short-staffed this weekend. Could you cover Saturday's 7am–3pm shift? Please confirm your availability by EOD Thursday. Thanks, Priya",
  },
  {
    label: "realLife.example.school",
    text: "Dear Parents, Year 4 will visit the Science Museum on Friday 14 March. Please return the signed consent form and £8 by Monday. Children need a packed lunch and must arrive by 8:30am.",
  },
  {
    label: "realLife.example.delivery",
    text: "Sorry we missed you. Your parcel could not be delivered as no one was available to sign for it. We will try again tomorrow between 9am and 1pm, or you can collect it from your local depot after 4pm today. Bring photo ID and this card.",
  },
  {
    label: "realLife.example.bank",
    text: "ALERT: Your bank account has been suspended due to unusual activity. Verify your details within 24 hours at bit.ly/secure-bank-verify to avoid permanent closure.",
  },
];

export const toneOptions: { value: ReplyTone; label: MessageKey; hint: MessageKey }[] = [
  { value: "friendly", label: "realLife.tone.friendly", hint: "realLife.tone.friendly.hint" },
  { value: "polite", label: "realLife.tone.polite", hint: "realLife.tone.polite.hint" },
  { value: "formal", label: "realLife.tone.formal", hint: "realLife.tone.formal.hint" },
];

/** `lang` and `dir` for text written in the learner's explanation language. */
export function explanationText(language: NativeLanguage) {
  const code = language === "other" ? "en" : language;
  return { lang: code, dir: LANGUAGE_NAMES[language].rtl ? "rtl" : "auto" } as const;
}

// ---- Recent questions, on this device ---------------------------------------------------------

const KEEP = 10;
const listeners = new Set<() => void>();
let cache: { raw: string | null; entries: RealLifeEntry[] } | null = null;

function readRaw() {
  try {
    return localStorage.getItem(storageKeys.realLife);
  } catch {
    return null;
  }
}

/** Entries saved by an older or broken build are dropped rather than shown. */
function parse(raw: string | null): RealLifeEntry[] {
  if (!raw) return [];
  try {
    const list: unknown = JSON.parse(raw);
    if (!Array.isArray(list)) return [];
    return list.filter((entry): entry is RealLifeEntry => {
      if (!entry || typeof entry !== "object" || typeof entry.id !== "string" || typeof entry.at !== "string")
        return false;
      if (entry.mode === "understand")
        return typeof entry.text === "string" && understandResultSchema.safeParse(entry.result).success;
      if (entry.mode === "reply")
        return (
          typeof entry.intent === "string" &&
          typeof entry.received === "string" &&
          toneOptions.some((t) => t.value === entry.tone) &&
          replyResultSchema.safeParse(entry.result).success
        );
      return false;
    });
  } catch {
    return [];
  }
}

function snapshot() {
  const raw = readRaw();
  if (cache?.raw !== raw) cache = { raw, entries: parse(raw) };
  return cache.entries;
}

function write(entries: RealLifeEntry[]) {
  try {
    if (entries.length) localStorage.setItem(storageKeys.realLife, JSON.stringify(entries));
    else localStorage.removeItem(storageKeys.realLife);
  } catch {
    // Storage blocked or full: nothing is kept.
  }
  for (const listener of listeners) listener();
}

export function rememberEntry(entry: RealLifeEntry) {
  write([entry, ...snapshot().filter((e) => e.id !== entry.id)].slice(0, KEEP));
}
export function forgetEntry(id: string) {
  write(snapshot().filter((e) => e.id !== id));
}
export function forgetAllEntries() {
  write([]);
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  const onStorage = (event: StorageEvent) => {
    if (event.key === storageKeys.realLife || event.key === null) listener();
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

/** The recent questions and answers kept on this device, newest first. */
export function useRealLifeHistory() {
  return useSyncExternalStore(subscribe, snapshot, () => []);
}

// ---- Saving words for review ------------------------------------------------------------------

/** Saves a word or phrase to Vocabulary as the learner's own card, so it comes back in review. */
export async function saveRealLifeWord(word: RealLifeWord, level: Level) {
  await saveWord({
    id: newId("custom:"),
    word: word.english.slice(0, 80),
    pos: /\s/.test(word.english.trim()) ? "phrase" : "other",
    definition: word.definition.slice(0, 500),
    translation: word.translation?.slice(0, 200) || undefined,
    examples: word.example ? [word.example.slice(0, 300)] : [],
    level,
    topic: "custom",
    custom: true,
    savedAt: new Date().toISOString(),
    srs: newSrs(),
  });
}

/**
 * A correction as a review card: the better English on the front, what to avoid and why on the back. The "Not:" is in
 * the language of the explanation beside it: English with an English one, else the language the app shows.
 */
export function fixAsWord(
  fix: { original: string; better: string; why: string },
  explainsInEnglish: boolean,
): RealLifeWord {
  return {
    english: fix.better,
    definition: explainsInEnglish
      ? `${fix.why} (Not: "${fix.original}")`
      : translate("realLife.not", { original: fix.original }),
    translation: explainsInEnglish ? null : fix.why,
    example: null,
  };
}
