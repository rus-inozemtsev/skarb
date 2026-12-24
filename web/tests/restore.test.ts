/**
 * @see https://bun.sh/docs/test
 */
import { expect, test } from "bun:test";
import { createVault, encryptEntry } from "@/lib/crypto";
import { ownDeletions, rememberDeletion } from "@/lib/own-deletions";
import { reconcile } from "@/lib/reconcile";
import { restoreEntry, restoreFile } from "@/lib/restore";
import type { LocalItem, Store } from "@/lib/types";

const { vault, key } = await createVault("master password");
const contents = new Set(["file"]);
const context = { key, contents, now: 100 };
const file = { id: "file", itemId: "entry", info: "", isNew: false };

const item: LocalItem = {
  id: "entry",
  data: await encryptEntry(key, "entry", {
    name: "Bank",
    url: "",
    login: "ann",
    password: "secret",
    notes: "",
  }),
  revision: 3,
  isChanged: false,
};

const store: Store = {
  account: { id: "ann", name: null, email: null, language: null },
  vault,
  items: [],
  deleted: [],
  files: [],
  deletedFiles: [],
  syncedAt: null,
};

test("sends a restored entry again if the account has already deleted it", async () => {
  const deleted = [{ item, files: [file], sendAfter: 200 }];
  const restored = restoreEntry({ ...store, deleted }, "entry", contents);
  expect(restored.deleted).toEqual([]);
  const joined = await reconcile(restored, { items: [], files: [] }, context);
  expect(joined.store.items.map(({ id }) => id)).toEqual(["entry"]);
  expect(joined.store.files.map(({ id }) => id)).toEqual(["file"]);
  expect(joined.pushes).toEqual([
    { type: "save", item: { id: "entry", data: item.data, revision: 0 } },
    { type: "saveFile", file: { id: "file", itemId: "entry", info: "" } },
  ]);
});

test("sends a restored file again only if the account has already deleted it", async () => {
  const deletedFiles = [{ file, sendAfter: 200 }];
  const restored = restoreFile(
    { ...store, items: [item], deletedFiles },
    "file",
    contents,
  );
  const items = [{ id: "entry", data: item.data, revision: 3 }];
  const gone = await reconcile(restored, { items, files: [] }, context);
  expect(gone.pushes).toEqual([
    { type: "saveFile", file: { id: "file", itemId: "entry", info: "" } },
  ]);
  const files = [{ id: "file", itemId: "entry", info: "" }];
  const kept = await reconcile(restored, { items, files }, context);
  expect(kept.store.files).toEqual([file]);
  expect(kept.pushes).toEqual([]);
});

test("takes the version of the account if the restored entry has changed there", async () => {
  const deleted = [{ item, files: [], sendAfter: 200 }];
  const restored = restoreEntry({ ...store, deleted }, "entry", contents);
  const data = await encryptEntry(key, "entry", {
    name: "Bank",
    url: "",
    login: "ann",
    password: "changed",
    notes: "",
  });
  const items = [{ id: "entry", data, revision: 4 }];
  const joined = await reconcile(restored, { items, files: [] }, context);
  expect(joined.store.items).toEqual([
    { id: "entry", data, revision: 4, isChanged: false },
  ]);
  expect(joined.pushes).toEqual([]);
});

test("sends only the deletions of this tab when it closes", () => {
  const other = { ...item, id: "other" };
  const deleted = [item, other].map((entry) => ({
    item: entry,
    files: [],
    sendAfter: 200,
  }));
  rememberDeletion("entry");
  const own = ownDeletions({ ...store, deleted });
  expect(own.deleted.map(({ item: { id } }) => id)).toEqual(["entry"]);
});
