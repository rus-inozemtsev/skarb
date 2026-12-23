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

  const remove = async (id: string) => {
    await send("DELETE", `/api/items/${id}`);
    replace(id, null);
  };

  const attach = async (itemId: string, file: File) => {
    const attached = await attachFile(key, itemId, file);
    changeFiles((files) => [...files, attached]);
  };

  const detach = async (id: string) => {
    await send("DELETE", `/api/files/${id}`);
    changeFiles((files) => files.filter((file) => file.id !== id));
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
