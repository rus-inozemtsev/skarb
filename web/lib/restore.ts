import type { LocalFile, Store } from "@/lib/types";

/** Marks a file as new if its contents are on this device. */
function markNew(file: LocalFile, contents: Set<string>): LocalFile {
  return { ...file, isNew: file.isNew || contents.has(file.id) };
}

/**
 * Returns a deleted entry with its files to the copy of the vault.
 *
 * - marks the entry as restored and its files as new
 * - removes the record of the deletion
 */
export function restoreEntry(
  store: Store,
  id: string,
  contents: Set<string>,
): Store {
  const restored = store.deleted.filter(({ item }) => item.id === id);
  return {
    ...store,
    items: [
      ...store.items,
      ...restored.map(({ item }) => ({ ...item, isRestored: true })),
    ],
    files: [
      ...store.files,
      ...restored.flatMap(({ files }) =>
        files.map((file) => markNew(file, contents)),
      ),
    ],
    deleted: store.deleted.filter(({ item }) => item.id !== id),
  };
}

/**
 * Returns a deleted file to the copy of the vault.
 *
 * - marks the file as new
 * - removes the record of the deletion
 */
export function restoreFile(
  store: Store,
  id: string,
  contents: Set<string>,
): Store {
  const restored = store.deletedFiles.filter(({ file }) => file.id === id);
  return {
    ...store,
    files: [
      ...store.files,
      ...restored.map(({ file }) => markNew(file, contents)),
    ],
    deletedFiles: store.deletedFiles.filter(({ file }) => file.id !== id),
  };
}
