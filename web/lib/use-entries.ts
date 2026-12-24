/**
 * @see https://react.dev/reference/react/useEffect#fetching-data-with-effects
 */
import { useEffect, useRef, useState } from "react";
import { decryptEntry, encryptEntry } from "@/lib/crypto";
import { attachFile, decryptFiles } from "@/lib/files";
import { CONFLICT_MARK } from "@/lib/reconcile";
import type { AttachedFile, Entry, Item, LocalItem, Store } from "@/lib/types";
import { UNDO_DURATION } from "@/lib/use-undo";
import { changeStore } from "@/lib/vault-store";

/** Decrypted entries, their files and the number of entries and files that could not be decrypted. */
interface Entries {
  items: Item[];
  files: AttachedFile[];
  damaged: number;
}

/** Decrypted entries by their ciphertext. A damaged entry is null. */
type Cache = Map<string, Item | null>;

/**
 * Decrypts the entries and the names of the files.
 *
 * - takes the entries that have not changed from the cache
 * - replaces the contents of the cache
 * - counts what could not be decrypted
 */
async function decryptStore(
  store: Store,
  key: CryptoKey,
  cache: Cache,
): Promise<Entries> {
  const results = await Promise.all(
    store.items.map(async ({ id, data }) => {
      const cached = cache.get(data);
      const item =
        cached === undefined
          ? await decryptEntry(key, id, data).then(
              (entry) => ({ ...entry, id, data }),
              () => null,
            )
          : cached;
      return [data, item] as const;
    }),
  );
  cache.clear();
  for (const [data, item] of results) {
    cache.set(data, item);
  }
  const items = results.flatMap(([, item]) => item ?? []);
  const files = await decryptFiles(key, store.files);
  const total = results.length + store.files.length;
  return { items, files, damaged: total - items.length - files.length };
}

/** Encrypts an entry as a change that the account does not have. */
async function encryptItem(
  key: CryptoKey,
  id: string,
  revision: number,
  entry: Entry,
): Promise<LocalItem> {
  const data = await encryptEntry(key, id, entry);
  return { id, data, revision, isChanged: true };
}

/**
 * Saves an entry in the copy of the vault.
 *
 * - replaces the entry that the form was opened with
 * - if the entry has changed since then, adds a separate entry with a mark
 */
async function saveEntry(
  key: CryptoKey,
  previous: Item | undefined,
  entry: Entry,
): Promise<void> {
  await changeStore(async (store) => {
    const current = store.items.find(({ id }) => id === previous?.id);
    if (current && current.data !== previous?.data) {
      const name = `${entry.name} ${CONFLICT_MARK}`;
      const id = crypto.randomUUID();
      const copy = await encryptItem(key, id, 0, { ...entry, name });
      return { ...store, items: [...store.items, copy] };
    }
    const id = previous?.id ?? crypto.randomUUID();
    const item = await encryptItem(key, id, current?.revision ?? 0, entry);
    const others = store.items.filter((other) => other.id !== id);
    return { ...store, items: [...others, item] };
  });
}

/** Moves an entry with its files to the deleted ones. */
async function removeEntry(id: string): Promise<void> {
  await changeStore((store) => ({
    ...store,
    items: store.items.filter((item) => item.id !== id),
    files: store.files.filter(({ itemId }) => itemId !== id),
    deleted: [
      ...store.deleted,
      ...store.items
        .filter((item) => item.id === id)
        .map((item) => ({
          item,
          files: store.files.filter(({ itemId }) => itemId === id),
          sendAfter: Date.now() + UNDO_DURATION,
        })),
    ],
  }));
}

/** Returns a deleted entry with its files. */
async function restoreEntry(id: string): Promise<void> {
  await changeStore((store) => {
    const restored = store.deleted.filter(({ item }) => item.id === id);
    return {
      ...store,
      items: [...store.items, ...restored.map(({ item }) => item)],
      files: [...store.files, ...restored.flatMap(({ files }) => files)],
      deleted: store.deleted.filter(({ item }) => item.id !== id),
    };
  });
}

/** Moves a file to the deleted ones. */
async function removeFile(id: string): Promise<void> {
  await changeStore((store) => ({
    ...store,
    files: store.files.filter((file) => file.id !== id),
    deletedFiles: [
      ...store.deletedFiles,
      ...store.files
        .filter((file) => file.id === id)
        .map((file) => ({ file, sendAfter: Date.now() + UNDO_DURATION })),
    ],
  }));
}

/** Returns a deleted file. */
async function restoreFile(id: string): Promise<void> {
  await changeStore((store) => ({
    ...store,
    files: [
      ...store.files,
      ...store.deletedFiles
        .filter(({ file }) => file.id === id)
        .map(({ file }) => file),
    ],
    deletedFiles: store.deletedFiles.filter(({ file }) => file.id !== id),
  }));
}

/**
 * Keeps the decrypted entries of the open vault and saves their changes on this device.
 *
 * - decrypts the copy of the vault again after each change
 * - calls the handler after each change of the user
 */
export function useEntries(store: Store, key: CryptoKey, onChange: () => void) {
  const [entries, setEntries] = useState<Entries | null>(null);
  const cache = useRef<Cache>(new Map());

  useEffect(() => {
    let isCurrent = true;
    void decryptStore(store, key, cache.current).then(
      (decrypted) => isCurrent && setEntries(decrypted),
    );
    return () => {
      isCurrent = false;
    };
  }, [store, key]);

  const { items = [], files = [], damaged = 0 } = entries ?? {};

  /** Runs a change and reports it. */
  const change = async (action: Promise<void>) => {
    await action;
    onChange();
  };

  return {
    items,
    files,
    damaged,
    isLoading: !entries,
    save: (previous: Item | undefined, entry: Entry) =>
      change(saveEntry(key, previous, entry)),
    remove: (id: string) => change(removeEntry(id)),
    restore: (id: string) => change(restoreEntry(id)),
    attach: (itemId: string, file: File) => {
      const usedSpace = files.reduce((sum, { size }) => sum + size, 0);
      return change(attachFile(key, itemId, file, usedSpace));
    },
    detach: (id: string) => change(removeFile(id)),
    reattach: (id: string) => change(restoreFile(id)),
  };
}
