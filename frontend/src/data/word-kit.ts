// Words written one per line, to keep hundreds of entries readable:
//   word | part of speech | IPA | definition | example | es | fr | pt | hi | bn | ar | zh
// The id is the word in lower case with spaces as hyphens; "word @id" gives it another id (for words with two meanings).
import type { Level } from "../../../shared/constants";
import type { VocabularyWord } from "./types";

const languages = ["es", "fr", "pt", "hi", "bn", "ar", "zh"] as const;

export function words(topic: string, level: Level, table: string): VocabularyWord[] {
  return table
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const cells = line.split("|").map((cell) => cell.trim());
      if (cells.length !== 12) throw new Error(`Expected 12 cells: ${line}`);
      const [head, pos, ipa, definition, example, ...translated] = cells;
      const [word, ownId] = head.split(" @");
      return {
        id: ownId ?? word.toLowerCase().replace(/\s+/g, "-"),
        word,
        pos,
        definition,
        ipa,
        topic,
        level,
        examples: [example],
        translations: Object.fromEntries(languages.map((code, i) => [code, translated[i]])),
      };
    });
}
