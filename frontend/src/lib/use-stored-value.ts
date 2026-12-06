import { useState, useEffect } from "react";
import { subscribe } from "./database";

// The last value each reader returned. A page opened again shows it at once, instead of a loading placeholder,
// and reads the database again straight away. A change to one of the reader's stores forgets it.
const lastValues = new Map<() => Promise<unknown>, unknown>();
const readersOf = new Map<string, Set<() => Promise<unknown>>>();
function remember(
  stores: readonly string[],
  read: () => Promise<unknown>,
  value: unknown,
) {
  lastValues.set(read, value);
  for (const name of stores) {
    let readers = readersOf.get(name);
    if (!readers) {
      readersOf.set(name, (readers = new Set()));
      subscribe(name, () =>
        readers!.forEach((reader) => lastValues.delete(reader)),
      );
    }
    readers.add(read);
  }
}

/**
 * The value `read` returns, read again whenever one of `store` changes. `read` must be the same function on every
 * render (declared outside the component), so the remembered value is found again.
 */
export function useStoredValue<T, I>(
  store: string | readonly string[],
  read: () => Promise<T>,
  initial: I,
) {
  const [value, setValue] = useState<T | I>(() =>
    lastValues.has(read) ? (lastValues.get(read) as T) : initial,
  );
  useEffect(() => {
    let revision = 0;
    const stores = typeof store === "string" ? [store] : store;
    async function refresh() {
      const current = ++revision;
      const next = await read();
      if (revision === current) {
        remember(stores, read, next);
        setValue(next);
      }
    }
    void refresh();
    const subscriptions = stores.map((name) => subscribe(name, refresh));
    return () => {
      revision++;
      subscriptions.forEach((unsubscribe) => unsubscribe());
    };
  }, [read, store]);
  return value;
}
