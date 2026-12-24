/**
 * @see https://github.com/rus-inozemtsev/skarb#api
 * @see https://developer.mozilla.org/en-US/docs/Web/API/LockManager/request
 */
import { ApiError, send, uploadFile } from "@/lib/api";
import { accept, type Push, reconcile, type Remote } from "@/lib/reconcile";
import type { Account, EncryptedItem, Store, Vault } from "@/lib/types";
import {
  changeStore,
  clearStore,
  listContents,
  openStore,
  readContents,
  readStore,
} from "@/lib/vault-store";

/** Lock that prevents parallel exchanges in several tabs. */
const LOCK = "skarb-sync";

/** Codes of the answers after which the next exchange resolves the difference. */
const OUTDATED = ["item_changed", "item_not_found", "vault_not_found"];

/** Codes of the answers that mean that the account already has no such object. */
const MISSING = ["item_not_found", "file_not_found"];

/** Result of an exchange. */
export type SyncResult =
  /** The account and this device have the same data. */
  | "done"
  /** The account has another encrypted key of the vault. */
  | "vault_changed"
  /** The account has no vault, or another user signed in. */
  | "vault_gone";

/** Sends a change to the account and returns the new revision. */
async function sendPush(push: Push): Promise<number> {
  switch (push.type) {
    case "save": {
      const { id, data, revision } = push.item;
      const saved = await send<EncryptedItem>("PUT", `/api/items/${id}`, {
        data,
        revision,
      });
      return saved.revision;
    }
    case "delete":
      await send(
        "DELETE",
        `/api/items/${push.id}?revision=${push.revision}`,
      ).catch(ignoreMissing);
      return push.revision;
    case "saveFile": {
      const contents = await readContents(push.file.id);
      if (!contents) {
        throw new ApiError("item_changed");
      }
      await uploadFile(push.file, contents);
      return 0;
    }
    case "deleteFile":
      await send("DELETE", `/api/files/${push.id}`).catch(ignoreMissing);
      return 0;
  }
}

/** Accepts the answer that an object to delete does not exist. */
function ignoreMissing(error: unknown) {
  if (!(error instanceof ApiError && MISSING.includes(error.code))) {
    throw error;
  }
}

/**
 * Sends changes to the account one after another.
 *
 * - skips the changes that the next exchange has to resolve
 * - continues after a change that the account rejected
 * - stops if there is no connection or the session has ended
 * - records the accepted changes and throws the first error
 * - returns true if there were no skipped changes
 */
async function sendAll(pushes: Push[]): Promise<boolean> {
  const accepted: [Push, number][] = [];
  let isComplete = true;
  let failure: unknown;
  for (const push of pushes) {
    try {
      accepted.push([push, await sendPush(push)]);
    } catch (error) {
      const code = error instanceof ApiError ? error.code : null;
      if (code && OUTDATED.includes(code)) {
        isComplete = false;
        continue;
      }
      failure ??= error;
      if (!code || code === "unauthorized") {
        break;
      }
    }
  }
  if (accepted.length > 0) {
    await changeStore((store) =>
      accepted.reduce(
        (current, [push, revision]) => accept(current, push, revision),
        store,
      ),
    );
  }
  if (failure) {
    throw failure;
  }
  return isComplete;
}

/** Loads the encrypted entries and the descriptions of the files from the account. */
async function loadRemote(): Promise<Remote> {
  const [{ items }, { files }] = await Promise.all([
    send<Pick<Remote, "items">>("GET", "/api/items"),
    send<Pick<Remote, "files">>("GET", "/api/files"),
  ]);
  return { items, files };
}

/**
 * Exchanges the entries and the files with the account.
 *
 * - loads the state of the account and adds it to the copy on this device
 * - sends the changes of this device
 * - returns true if the account accepted all of them
 */
async function exchange(key: CryptoKey): Promise<boolean> {
  const remote = await loadRemote();
  let pushes: Push[] = [];
  await changeStore(async (store) => {
    const contents = await listContents();
    const context = { key, contents, now: Date.now() };
    const joined = await reconcile(store, remote, context);
    pushes = joined.pushes;
    return joined.store;
  });
  return sendAll(pushes);
}

/**
 * Checks the account and synchronizes the vault with it.
 *
 * - deletes the copy on this device if the account has no vault or belongs to another user
 * - saves the name, the email, the hint and the encrypted key from the account
 * - stops if the encrypted key has changed
 * - repeats the exchange once if some changes were outdated
 * - remembers the time
 */
async function run(key: CryptoKey): Promise<SyncResult> {
  const [account, { vault }, store] = await Promise.all([
    send<Account>("GET", "/api/me"),
    send<{ vault: Vault | null }>("GET", "/api/vault"),
    readStore(),
  ]);
  if (!vault || account.id !== store?.account.id) {
    await clearStore();
    return "vault_gone";
  }
  await openStore({ account, vault });
  if (vault.wrappedKey !== store.vault.wrappedKey) {
    return "vault_changed";
  }
  if (!(await exchange(key))) {
    await exchange(key);
  }
  await changeStore((current) => ({ ...current, syncedAt: Date.now() }));
  return "done";
}

/** Synchronizes the open vault with the account when other tabs do not do it. */
export async function sync(key: CryptoKey): Promise<SyncResult> {
  return await navigator.locks.request(LOCK, () => run(key));
}

/**
 * Sends the delayed deletions when the vault closes or the user leaves the page.
 *
 * - lets the requests finish after the page
 * - leaves the records, so that the next exchange repeats a failed request
 */
export async function flushDeletions({
  deleted,
  deletedFiles,
}: Pick<Store, "deleted" | "deletedFiles">): Promise<void> {
  const paths = [
    ...deleted
      .filter(({ item }) => item.revision > 0)
      .map(({ item }) => `/api/items/${item.id}?revision=${item.revision}`),
    ...deletedFiles
      .filter(({ file }) => !file.isNew)
      .map(({ file }) => `/api/files/${file.id}`),
  ];
  await Promise.allSettled(paths.map((path) => send("DELETE", path)));
}
