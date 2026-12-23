/**
 * @see https://react.dev/reference/react/useEffect#fetching-data-with-effects
 */
import { useEffect, useState } from "react";
import { send } from "@/lib/api";
import { decryptEntry, encryptEntry } from "@/lib/crypto";
import type { EncryptedItem, Entry, Item } from "@/lib/types";

/** Decrypted entries and the number of entries that could not be decrypted. */
interface Entries {
  items: Item[];
  damaged: number;
}

/**
 * Loads all entries of the vault.
 *
 * - requests the encrypted entries
 * - decrypts each entry
 * - counts the entries that could not be decrypted
 */
async function loadEntries(key: CryptoKey): Promise<Entries> {
  const answer = await send<{ items: EncryptedItem[] }>("GET", "/api/items");
  const results = await Promise.allSettled(
    answer.items.map(async ({ id, data, revision }) => ({
      ...(await decryptEntry(key, id, data)),
      id,
      revision,
    })),
  );
  const items = results.flatMap((result) =>
    result.status === "fulfilled" ? [result.value] : [],
  );
  return { items, damaged: results.length - items.length };
}

/** Keeps the decrypted entries of the open vault and saves their changes. */
export function useEntries(key: CryptoKey) {
  const [entries, setEntries] = useState<Entries | null>(null);
  const [hasFailed, setHasFailed] = useState(false);

  useEffect(() => {
    let isCurrent = true;
    loadEntries(key).then(
      (loaded) => isCurrent && setEntries(loaded),
      () => isCurrent && setHasFailed(true),
    );
    return () => {
      isCurrent = false;
    };
  }, [key]);

  /** Replaces an entry in the list, or removes it. */
  const replace = (id: string, item: Item | null) =>
    setEntries((current) => {
      const { items = [], damaged = 0 } = current ?? {};
      const others = items.filter((other) => other.id !== id);
      return { items: item ? [...others, item] : others, damaged };
    });

  const save = async (previous: Item | undefined, entry: Entry) => {
    const id = previous?.id ?? crypto.randomUUID();
    const { revision } = await send<EncryptedItem>("PUT", `/api/items/${id}`, {
      data: await encryptEntry(key, id, entry),
      revision: previous?.revision ?? 0,
    });
    replace(id, { ...entry, id, revision });
  };

  const remove = async (id: string) => {
    await send("DELETE", `/api/items/${id}`);
    replace(id, null);
  };

  return {
    items: entries?.items ?? [],
    damaged: entries?.damaged ?? 0,
    isLoading: !entries && !hasFailed,
    hasFailed,
    save,
    remove,
  };
}
