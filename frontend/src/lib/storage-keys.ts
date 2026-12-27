// Existing learners depend on these exact keys and wire formats. Do not rename them.
export const storageKeys = {
  theme: "ln-theme",
  sidebar: "ln-sidebar",
  writingDraft: "ln-writing-draft",
  lessonDraft: (lessonId: string) => `ln-lesson-draft:${lessonId}` as const,
  // The learner's own OpenRouter key (lib/own-key.ts): in localStorage when remembered on
  // this device, otherwise in sessionStorage. Never in backups.
  ownKey: "ln-own-key",
  ownKeyModel: "ln-own-key-model",
  ownKeyPause: "ln-own-key-pause", // JSON: why and until when the key is skipped
  ownKeyLastUse: "ln-own-key-last", // sessionStorage, JSON: what answered the last AI request
  // "Real life" (lib/real-life.ts): the last few texts explained and replies written, as JSON. Never in backups.
  realLife: "ln-real-life",
  sound: "ln-sound", // "off" when lessons should not play sentences by themselves (lib/sound.ts)
  // React Router owns this sessionStorage entry and its JSON encoding.
  routerTransitions: "remix-router-transitions",
} as const;

export type Theme = "light" | "dark" | "system";
export type SidebarState = "open" | "collapsed";
export interface LessonOutcome {
  correct: boolean;
  skipped?: boolean;
  given?: string;
  expected?: string;
}
export interface LessonDraft {
  version: 1;
  index: number;
  exerciseIds: string; // Ordered exercise IDs joined with "|".
  outcomes: Record<string, LessonOutcome>;
}

export type LocalStorageValues = {
  [storageKeys.theme]: Theme;
  [storageKeys.sidebar]: SidebarState;
  [storageKeys.writingDraft]: string; // Verbatim editor text, including whitespace.
  [storageKeys.sound]: "on" | "off";
} & Record<ReturnType<typeof storageKeys.lessonDraft>, LessonDraft>; // JSON encoded, version 1.

export function readString(key: keyof LocalStorageValues) {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

export function writeString<K extends Exclude<keyof LocalStorageValues, ReturnType<typeof storageKeys.lessonDraft>>>(
  key: K,
  value: LocalStorageValues[K],
) {
  try {
    localStorage.setItem(key, value);
  } catch {
    /* Storage may be disabled. */
  }
}

// Existing learners depend on this exact IndexedDB schema. Do not change these names,
// version numbers, key paths, or indexes. Version 2 already exists in the compiled app.
export const learnerDatabase = {
  name: "linguanest",
  version: 2,
  initialVersion: 1,
  prefsKey: "prefs",
  stores: {
    kv: "kv",
    lessons: "lessons",
    activities: "activities",
    vocab: "vocab",
    conversations: "conversations",
    results: "results",
  },
  keyPaths: {
    kv: null,
    lessons: "lessonId",
    activities: "id",
    vocab: "id",
    conversations: "id",
    results: "id",
  },
  indexes: {
    activities: { day: ["by-day", "day"], type: ["by-type", "type"] },
    vocab: { due: ["by-due", "srs.due"] },
    results: { lesson: ["by-lesson", "lessonId"], at: ["by-at", "at"] },
  },
} as const;
