/**
 * @see https://react.dev/reference/react/useEffect#fetching-data-with-effects
 */
import { useEffect, useState } from "react";
import { send } from "@/lib/api";
import { decryptEntry, encryptEntry } from "@/lib/crypto";
import { attachFile, decryptFiles } from "@/lib/files";
import type {
  AttachedFile,
  EncryptedFile,
  EncryptedItem,
  Entry,
  Item,
} from "@/lib/types";
import type { Removal } from "@/lib/use-undo";

/** Decrypted entries, their files and the number of entries and files that could not be decrypted. */
interface Entries {
  items: Item[];
  files: AttachedFile[];
  damaged: number;
}

/**
 * Loads all entries of the vault and the names of their files.
 *
 * - requests the encrypted entries and files
 * - decrypts each entry and the name of each file
 * - counts what could not be decrypted
 */
async function loadEntries(key: CryptoKey): Promise<Entries> {
  const [answer, list] = await Promise.all([
    send<{ items: EncryptedItem[] }>("GET", "/api/items"),
    send<{ files: EncryptedFile[] }>("GET", "/api/files"),
  ]);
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
  const files = await decryptFiles(key, list.files);
  const total = results.length + list.files.length;
  return { items, files, damaged: total - items.length - files.length };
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
      const { items = [], files = [], damaged = 0 } = current ?? {};
      const others = items.filter((other) => other.id !== id);
      return {
        items: item ? [...others, item] : others,
        files: item ? files : files.filter(({ itemId }) => itemId !== id),
        damaged,
      };
    });

  /** Changes the list of the files. */
  const changeFiles = (change: (files: AttachedFile[]) => AttachedFile[]) =>
    setEntries(
      (current) => current && { ...current, files: change(current.files) },
    );

  const save = async (previous: Item | undefined, entry: Entry) => {
    const id = previous?.id ?? crypto.randomUUID();
    const { revision } = await send<EncryptedItem>("PUT", `/api/items/${id}`, {
      data: await encryptEntry(key, id, entry),
      revision: previous?.revision ?? 0,
    });
    replace(id, { ...entry, id, revision });
  };

  /** Returns entries and files to the list. */
  const restore = (items: Item[], files: AttachedFile[]) =>
    setEntries(
      (current) =>
        current && {
          ...current,
          items: [...current.items, ...items],
          files: [...current.files, ...files],
        },
    );

  /** Hides an entry with its files and returns the actions that delete it or bring it back. */
  const remove = (item: Item): Removal => {
    const files = entries?.files.filter(({ itemId }) => itemId === item.id);
    replace(item.id, null);
    return {
      send: () => send("DELETE", `/api/items/${item.id}`),
      restore: () => restore([item], files ?? []),
    };
  };

  const attach = async (itemId: string, file: File) => {
    const attached = await attachFile(key, itemId, file);
    changeFiles((files) => [...files, attached]);
  };

  /** Hides a file and returns the actions that delete it or bring it back. */
  const detach = (file: AttachedFile): Removal => {
    changeFiles((files) => files.filter(({ id }) => id !== file.id));
    return {
      send: () => send("DELETE", `/api/files/${file.id}`),
      restore: () => restore([], [file]),
    };
  };

  return {
    items: entries?.items ?? [],
    files: entries?.files ?? [],
    damaged: entries?.damaged ?? 0,
    isLoading: !entries && !hasFailed,
    hasFailed,
    save,
    remove,
    attach,
    detach,
  };
}
