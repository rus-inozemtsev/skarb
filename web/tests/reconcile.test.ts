/**
 * @see https://bun.sh/docs/test
 * @see https://github.com/rus-inozemtsev/skarb-desktop/blob/main/src-tauri/src/sync.rs
 */
import { expect, test } from "bun:test";
import { createVault, decryptEntry, encryptEntry } from "@/lib/crypto";
import { accept, reconcile } from "@/lib/reconcile";
import type { LocalFile, LocalItem, Store } from "@/lib/types";

const { vault, key } = await createVault("master password");

/** Store without entries. */
const EMPTY: Store = {
  account: { id: "ann", name: null, email: null, language: null },
  vault,
  items: [],
  deleted: [],
  files: [],
  deletedFiles: [],
  syncedAt: null,
};

function encrypt(id: string, name: string): Promise<string> {
  const entry = { name, url: "", login: "ann", password: "secret", notes: "" };
  return encryptEntry(key, id, entry);
}

async function local(
  id: string,
  name: string,
  revision: number,
  isChanged: boolean,
): Promise<LocalItem> {
  return { id, data: await encrypt(id, name), revision, isChanged };
}

async function remote(id: string, name: string, revision: number) {
  return { id, data: await encrypt(id, name), revision };
}

function file(id: string, itemId: string, isNew: boolean): LocalFile {
  return { id, itemId, info: "", isNew };
}

async function names(items: LocalItem[]): Promise<string[]> {
  const entries = await Promise.all(
    items.map(({ id, data }) => decryptEntry(key, id, data)),
  );
  return entries.map(({ name }) => name).sort();
}

const context = { key, contents: new Set<string>(), now: 100 };

test("keeps every change of both sides", async () => {
  const resent = await local("resent", "resent", 1, true);
  const deleted = await Promise.all(
    ["deleted", "deleted-edited", "deleted-twice"].map((id) =>
      local(id, id, 1, false),
    ),
  );
  const store: Store = {
    ...EMPTY,
    items: [
      await local("old", "old", 1, false),
      await local("edited", "edited", 1, true),
      await local("both", "ours", 1, true),
      await local("same", "same", 1, true),
      await local("gone", "gone", 1, false),
      await local("gone-edited", "gone but edited", 1, true),
      await local("new", "new", 0, true),
      resent,
    ],
    deleted: deleted.map((item) => ({ item, files: [], sendAfter: 0 })),
  };
  const items = [
    await remote("old", "updated", 2),
    await remote("edited", "previous", 1),
    await remote("both", "theirs", 2),
    await remote("same", "same", 2),
    await remote("deleted", "deleted", 1),
    await remote("deleted-edited", "deleted but edited", 2),
    await remote("added", "added", 1),
    { id: "resent", data: resent.data, revision: 2 },
  ];
  const joined = await reconcile(store, { items, files: [] }, context);
  expect(await names(joined.store.items)).toEqual([
    "added",
    "deleted but edited",
    "edited",
    "gone but edited",
    "new",
    "ours (from this browser)",
    "resent",
    "same",
    "theirs",
    "updated",
  ]);
  expect(joined.pushes).toHaveLength(5);
  expect(joined.pushes).toContainEqual({
    type: "delete",
    id: "deleted",
    revision: 1,
  });
  const sent = joined.pushes.reduce(
    (current, push) => accept(current, push, 7),
    joined.store,
  );
  expect(sent.deleted).toEqual([]);
  expect(sent.items.some(({ isChanged }) => isChanged)).toBe(false);
});

test("keeps new files and follows the account", async () => {
  const store: Store = {
    ...EMPTY,
    items: [await local("a", "a", 1, false)],
    files: [
      file("known", "a", false),
      file("gone", "a", false),
      file("new", "a", true),
      file("resent", "a", true),
      file("orphan", "b", true),
    ],
    deletedFiles: ["deleted", "deleted-twice"].map((id) => ({
      file: file(id, "a", false),
      sendAfter: 0,
    })),
  };
  const files = [
    { id: "known", itemId: "a", info: "" },
    { id: "resent", itemId: "a", info: "" },
    { id: "deleted", itemId: "a", info: "" },
    { id: "added", itemId: "a", info: "" },
    { id: "other", itemId: "b", info: "" },
  ];
  const items = [await remote("a", "a", 1)];
  const joined = await reconcile(store, { items, files }, context);
  expect(joined.store.files.map(({ id }) => id)).toEqual([
    "known",
    "resent",
    "added",
    "new",
  ]);
  expect(joined.pushes).toHaveLength(2);
  const sent = joined.pushes.reduce(
    (current, push) => accept(current, push, 0),
    joined.store,
  );
  expect(sent.files.some(({ isNew }) => isNew)).toBe(false);
  expect(sent.deletedFiles).toEqual([]);
});

test("delays a deletion that can be undone", async () => {
  const synced = await local("synced", "synced", 1, false);
  const created = await local("created", "created", 0, true);
  const store: Store = {
    ...EMPTY,
    deleted: [synced, created].map((item) => ({
      item,
      files: [],
      sendAfter: 200,
    })),
  };
  const answer = { items: [await remote("synced", "synced", 1)], files: [] };
  const early = await reconcile(store, answer, context);
  expect(early.pushes).toEqual([]);
  expect(early.store.items).toEqual([]);
  expect(early.store.deleted).toHaveLength(2);
  const late = await reconcile(early.store, answer, { ...context, now: 200 });
  expect(late.pushes).toEqual([{ type: "delete", id: "synced", revision: 1 }]);
  expect(late.store.deleted).toHaveLength(1);
});

test("keeps an entry that changes during the exchange unsent", async () => {
  const sent = await local("a", "first", 1, true);
  const store = { ...EMPTY, items: [await local("a", "second", 1, true)] };
  const next = accept(store, { type: "save", item: sent }, 2);
  expect(next.items[0]).toMatchObject({ revision: 2, isChanged: true });
});

test("drops entries of a vault that the account no longer has", async () => {
  const other = await createVault("another password");
  const entry = { name: "x", url: "", login: "", password: "", notes: "" };
  const data = await encryptEntry(other.key, "x", entry);
  const items = [{ id: "x", data, revision: 0, isChanged: true }];
  const answer = { items: [], files: [] };
  const joined = await reconcile({ ...EMPTY, items }, answer, context);
  expect(joined.store.items).toEqual([]);
  expect(joined.pushes).toEqual([]);
});
