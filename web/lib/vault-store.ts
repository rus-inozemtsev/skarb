/**
 * @see https://developer.mozilla.org/en-US/docs/Web/API/IndexedDB_API/Using_IndexedDB
 * @see https://developer.mozilla.org/en-US/docs/Web/API/Web_Locks_API
 * @see https://developer.mozilla.org/en-US/docs/Web/API/BroadcastChannel
 */
import type { Store } from "@/lib/types";

/** Name of the database and of the channel between the tabs. */
const NAME = "skarb";

/** Version of the format of the database. */
const VERSION = 1;

/** Object store with the copy of the vault. */
const VAULT = "vault";

/** Object store with the encrypted contents of the files by their identifiers. */
const CONTENTS = "contents";

/** Key of the only record with the copy of the vault. */
const RECORD = "store";

/** Lock that puts the changes of all tabs in order. */
const LOCK = "skarb-store";

type Bytes = Uint8Array<ArrayBuffer>;

/** Encrypted contents of a file. */
interface Contents {
  id: string;
  bytes: Bytes;
}

/** Function that receives the copy of the vault after each change. */
type Listener = (store: Store | null) => void;

const listeners = new Set<Listener>();
let database: Promise<IDBDatabase> | undefined;
let channel: BroadcastChannel | undefined;

/** Waits for the answer to a request of the database. */
function settle<T>(request: IDBRequest<T>): Promise<T> {
  return new Promise((resolve, reject) => {
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

/** Opens the database and creates its object stores. */
function open(): Promise<IDBDatabase> {
  database ??= new Promise((resolve, reject) => {
    const request = indexedDB.open(NAME, VERSION);
    request.onupgradeneeded = () => {
      request.result.createObjectStore(VAULT);
      request.result.createObjectStore(CONTENTS);
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => {
      database = undefined;
      reject(request.error);
    };
  });
  return database;
}

/**
 * Runs an action in one transaction that can write.
 *
 * - opens both object stores
 * - waits until the changes are on the disk
 */
async function write(
  action: (vault: IDBObjectStore, contents: IDBObjectStore) => void,
): Promise<void> {
  const transaction = (await open()).transaction(
    [VAULT, CONTENTS],
    "readwrite",
  );
  const done = new Promise<void>((resolve, reject) => {
    transaction.oncomplete = () => resolve();
    transaction.onabort = () => reject(transaction.error);
  });
  action(transaction.objectStore(VAULT), transaction.objectStore(CONTENTS));
  await done;
}

/** Runs an action while no other tab changes the copy of the vault. */
async function withLock<T>(action: () => Promise<T>): Promise<T> {
  return await navigator.locks.request(LOCK, action);
}

/** Passes the copy of the vault to the listeners of this tab and tells the other tabs to read it. */
function announce(store: Store) {
  channel?.postMessage(null);
  for (const listener of listeners) {
    listener(store);
  }
}

/** Returns the copy of the vault, or null if this device has none. */
export async function readStore(): Promise<Store | null> {
  const transaction = (await open()).transaction(VAULT);
  const request = transaction.objectStore(VAULT).get(RECORD);
  return ((await settle(request)) as Store | undefined) ?? null;
}

/**
 * Subscribes to the changes of the copy of the vault in all tabs.
 *
 * - passes the changes of this tab to the listener
 * - reads the copy after a change in another tab
 * - returns the function that cancels the subscription
 */
export function subscribe(listener: Listener): () => void {
  listeners.add(listener);
  if (!channel) {
    channel = new BroadcastChannel(NAME);
    channel.onmessage = async () => {
      const store = await readStore();
      for (const current of listeners) {
        current(store);
      }
    };
  }
  return () => {
    listeners.delete(listener);
  };
}

/** Returns the identifiers of all files with contents that the copy of the vault mentions. */
function usedFiles(store: Store): Set<string> {
  return new Set([
    ...store.files.map(({ id }) => id),
    ...store.deletedFiles.map(({ file }) => file.id),
    ...store.deleted.flatMap(({ files }) => files.map(({ id }) => id)),
  ]);
}

/**
 * Changes the copy of the vault.
 *
 * - waits until other changes end
 * - passes the current copy to the function, or stops if there is none
 * - saves the result together with the contents of a new file
 * - deletes the contents of the files that are no longer in the vault
 */
export function changeStore(
  change: (store: Store) => Store | Promise<Store>,
  contents?: Contents,
): Promise<Store | null> {
  return withLock(async () => {
    const current = await readStore();
    if (!current) {
      return null;
    }
    const next = await change(current);
    const used = usedFiles(next);
    const removed = [...usedFiles(current)].filter((id) => !used.has(id));
    await write((vault, files) => {
      vault.put(next, RECORD);
      if (contents) {
        files.put(contents.bytes, contents.id);
      }
      for (const id of removed) {
        files.delete(id);
      }
    });
    announce(next);
    return next;
  });
}

/**
 * Prepares the copy of the vault for the signed-in user.
 *
 * - keeps the copy if it belongs to the same user
 * - otherwise deletes all data and starts an empty copy
 */
export function openStore({
  account,
  vault,
}: Pick<Store, "account" | "vault">): Promise<Store> {
  return withLock(async () => {
    const current = await readStore();
    const isOwn = current?.account.id === account.id;
    const next: Store = isOwn
      ? { ...current, account, vault }
      : {
          account,
          vault,
          items: [],
          deleted: [],
          files: [],
          deletedFiles: [],
          syncedAt: null,
        };
    await write((store, contents) => {
      if (!isOwn) {
        contents.clear();
      }
      store.put(next, RECORD);
    });
    announce(next);
    return next;
  });
}

/** Deletes the copy of the vault with all files from this device and tells the other tabs. */
export function clearStore(): Promise<void> {
  return withLock(async () => {
    await write((vault, contents) => {
      vault.clear();
      contents.clear();
    });
    channel?.postMessage(null);
  });
}

/** Returns the encrypted contents of a file, or null if this device does not have them. */
export async function readContents(id: string): Promise<Bytes | null> {
  const transaction = (await open()).transaction(CONTENTS);
  const request = transaction.objectStore(CONTENTS).get(id);
  return ((await settle(request)) as Bytes | undefined) ?? null;
}

/** Returns the identifiers of the files whose contents are on this device. */
export async function listContents(): Promise<Set<string>> {
  const transaction = (await open()).transaction(CONTENTS);
  const keys = await settle(transaction.objectStore(CONTENTS).getAllKeys());
  return new Set(keys as string[]);
}

/** Saves the downloaded contents of a file if the vault still has the file. */
export async function keepContents(contents: Contents): Promise<void> {
  await withLock(async () => {
    const store = await readStore();
    if (store && usedFiles(store).has(contents.id)) {
      await write((_vault, files) => {
        files.put(contents.bytes, contents.id);
      });
    }
  });
}

/** Checks that the copy of the vault has changes that the account does not have. Deletions that can be undone do not count. */
export function hasUnsent(store: Store): boolean {
  const now = Date.now();
  return (
    [...store.deleted, ...store.deletedFiles].some(
      ({ sendAfter }) => sendAfter <= now,
    ) ||
    store.items.some(({ isChanged, isRestored }) => isChanged || isRestored) ||
    store.files.some(({ isNew }) => isNew)
  );
}
