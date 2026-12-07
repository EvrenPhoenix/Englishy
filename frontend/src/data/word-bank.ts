// Every word in the course: the first release's word list, then the words each unit adds (data/words/<unit>.ts), in
// course order. Loaded only where all of them are needed, such as browsing topics.
import type { VocabularyWord } from "./types";
import { units } from "./units";
import { vocabulary } from "./vocabulary";

const files = import.meta.glob<{ words: VocabularyWord[] }>("./words/*.ts");

export async function loadWordBank(): Promise<VocabularyWord[]> {
  const added = await Promise.all(
    units.map((unit) => files[`./words/${unit.id}.ts`]?.().then((file) => file.words) ?? []),
  );
  return [...vocabulary, ...added.flat()];
}
