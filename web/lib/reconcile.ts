/**
 * @see https://github.com/rus-inozemtsev/skarb-desktop/blob/main/src-tauri/src/sync.rs
 */
import { decryptEntry, encryptEntry } from "@/lib/crypto";
import type {
  DeletedFile,
  DeletedItem,
  EncryptedFile,
  EncryptedItem,
  Entry,
  LocalFile,
  LocalItem,
  Store,
} from "@/lib/types";

/** Mark in the name of an entry that was changed on two devices at once. */
export const CONFLICT_MARK = "(from this browser)";

/** Change that the account does not have yet. */
export type Push =
  | { type: "save"; item: EncryptedItem }
  | { type: "delete"; id: string; revision: number }
  | { type: "saveFile"; file: EncryptedFile }
  | { type: "deleteFile"; id: string };

/** State of the account. */
export interface Remote {
  items: EncryptedItem[];
  files: EncryptedFile[];
}

/** Circumstances of the exchange. */
interface Context {
  key: CryptoKey;
  /** Identifiers of the files whose contents are on this device. */
  contents: Set<string>;
  /** Current time, in milliseconds. */
  now: number;
}

/** Decrypts an entry, or returns null if it is damaged or belongs to another vault. */
function tryDecrypt(
  key: CryptoKey,
  { id, data }: EncryptedItem,
): Promise<Entry | null> {
  return decryptEntry(key, id, data).catch(() => null);
}

/** Checks that two entries have the same fields. */
function isSame(a: Entry, b: Entry | null): boolean {
  return (
    a.name === b?.name &&
    a.url === b.url &&
    a.login === b.login &&
    a.password === b.password &&
    a.notes === b.notes
  );
}

/**
 * Creates a separate entry from the version of this device.
 *
 * - returns nothing if both versions are the same or this version is damaged
 * - marks the name and encrypts the entry under a new identifier
 */
async function keepOurs(
  key: CryptoKey,
  ours: LocalItem,
  theirs: EncryptedItem,
): Promise<LocalItem[]> {
  const entry = await tryDecrypt(key, ours);
  if (!entry || isSame(entry, await tryDecrypt(key, theirs))) {
    return [];
  }
  const id = crypto.randomUUID();
  const copy = { ...entry, name: `${entry.name} ${CONFLICT_MARK}` };
  const data = await encryptEntry(key, id, copy);
  return [{ id, data, revision: 0, isChanged: true }];
}

/**
 * Adds the entries of the account to the entries of this device.
 *
 * - takes entries that changed only in the account
 * - keeps entries that changed only on this device
 * - if an entry changed in both places, keeps both versions as separate entries
 * - an edit, a new file or an undone deletion has priority over a deletion
 * - drops entries of a vault that the account no longer has
 */
async function reconcileItems(
  store: Store,
  remote: EncryptedItem[],
  { key, contents, now }: Context,
): Promise<Pick<Store, "items" | "deleted" | "files">> {
  const local = new Map(store.items.map((item) => [item.id, item]));
  const removed = new Map(store.deleted.map((entry) => [entry.item.id, entry]));
  const items: LocalItem[] = [];
  const deleted: DeletedItem[] = [];
  let { files } = store;
  for (const item of remote) {
    const deletion = removed.get(item.id);
    removed.delete(item.id);
    if (deletion?.item.revision === item.revision) {
      deleted.push(deletion);
      continue;
    }
    const current = local.get(item.id);
    local.delete(item.id);
    if (current?.isChanged && current.revision === item.revision) {
      items.push({ ...current, isRestored: undefined });
      continue;
    }
    if (current?.isChanged && current.data !== item.data) {
      items.push(...(await keepOurs(key, current, item)));
    }
    items.push({ ...item, isChanged: false });
  }
  deleted.push(
    ...[...removed.values()].filter((entry) => entry.sendAfter > now),
  );
  for (const item of local.values()) {
    const hasNewFile = files.some(
      (file) => file.itemId === item.id && file.isNew,
    );
    if (!item.isChanged && !item.isRestored && !hasNewFile) {
      continue;
    }
    if (!(await tryDecrypt(key, item))) {
      continue;
    }
    files = files.map((file) =>
      file.itemId === item.id
        ? { ...file, isNew: contents.has(file.id) }
        : file,
    );
    items.push({
      ...item,
      revision: 0,
      isChanged: true,
      isRestored: undefined,
    });
  }
  return { items, deleted, files };
}

/**
 * Adds the files of the account to the files of this device after the entries.
 *
 * - keeps only files of existing entries
 * - keeps files that the account does not have yet
 * - removes files that were deleted from the account
 */
function reconcileFiles(
  store: Store,
  remote: EncryptedFile[],
  now: number,
): Pick<Store, "files" | "deletedFiles"> {
  const itemIds = new Set(store.items.map(({ id }) => id));
  const removed = new Map(
    store.deletedFiles.map((entry) => [entry.file.id, entry]),
  );
  const remoteIds = new Set(remote.map(({ id }) => id));
  const deletedFiles: DeletedFile[] = store.deletedFiles.filter(
    ({ file, sendAfter }) => remoteIds.has(file.id) || sendAfter > now,
  );
  const files: LocalFile[] = remote
    .filter(({ id, itemId }) => !removed.has(id) && itemIds.has(itemId))
    .map((file) => ({ ...file, isNew: false }));
  const created = store.files.filter(
    ({ id, itemId, isNew }) =>
      isNew && !remoteIds.has(id) && itemIds.has(itemId),
  );
  return { files: [...files, ...created], deletedFiles };
}

/** Lists the changes to send to the account. The deletions are first, because they free its space. */
function listPushes(store: Store, now: number): Push[] {
  return [
    ...store.deleted
      .filter(({ sendAfter }) => sendAfter <= now)
      .map(({ item: { id, revision } }): Push => ({
        type: "delete",
        id,
        revision,
      })),
    ...store.deletedFiles
      .filter(({ sendAfter }) => sendAfter <= now)
      .map(({ file: { id } }): Push => ({ type: "deleteFile", id })),
    ...store.items
      .filter(({ isChanged }) => isChanged)
      .map(({ id, data, revision }): Push => ({
        type: "save",
        item: { id, data, revision },
      })),
    ...store.files
      .filter(({ isNew }) => isNew)
      .map(({ id, itemId, info }): Push => ({
        type: "saveFile",
        file: { id, itemId, info },
      })),
  ];
}

/**
 * Adds the state of the account to the copy of the vault on this device.
 *
 * - joins the entries, then the files
 * - returns the new copy and the changes to send to the account
 */
export async function reconcile(
  store: Store,
  remote: Remote,
  context: Context,
): Promise<{ store: Store; pushes: Push[] }> {
  const joined = {
    ...store,
    ...(await reconcileItems(store, remote.items, context)),
  };
  const next = {
    ...joined,
    ...reconcileFiles(joined, remote.files, context.now),
  };
  return { store: next, pushes: listPushes(next, context.now) };
}

/** Records the revision that the account gave to a saved entry. */
function acceptItem(item: LocalItem, sent: EncryptedItem, revision: number) {
  return item.id === sent.id
    ? { ...item, revision, isChanged: item.data !== sent.data }
    : item;
}

/**
 * Records in the copy of the vault that the account accepted a change.
 *
 * - an entry that was changed again during the exchange stays unsent
 */
export function accept(store: Store, push: Push, revision: number): Store {
  switch (push.type) {
    case "save":
      return {
        ...store,
        items: store.items.map((item) => acceptItem(item, push.item, revision)),
        deleted: store.deleted.map((entry) => ({
          ...entry,
          item: acceptItem(entry.item, push.item, revision),
        })),
      };
    case "delete":
      return {
        ...store,
        deleted: store.deleted.filter(({ item }) => item.id !== push.id),
      };
    case "saveFile": {
      const mark = (file: LocalFile) =>
        file.id === push.file.id ? { ...file, isNew: false } : file;
      return {
        ...store,
        files: store.files.map(mark),
        deleted: store.deleted.map((entry) => ({
          ...entry,
          files: entry.files.map(mark),
        })),
        deletedFiles: store.deletedFiles.map((entry) => ({
          ...entry,
          file: mark(entry.file),
        })),
      };
    }
    case "deleteFile":
      return {
        ...store,
        deletedFiles: store.deletedFiles.filter(
          ({ file }) => file.id !== push.id,
        ),
      };
  }
}
