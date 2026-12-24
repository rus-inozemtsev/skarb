import type { Store } from "@/lib/types";

/** Identifiers of the entries and the files that were deleted in this tab. */
const ids = new Set<string>();

/** Remembers that an entry or a file was deleted in this tab. */
export function rememberDeletion(id: string) {
  ids.add(id);
}

/** Forgets a deletion that the user has undone. */
export function forgetDeletion(id: string) {
  ids.delete(id);
}

/** Selects the delayed deletions of this tab. Other tabs can still undo their own ones. */
export function ownDeletions({
  deleted,
  deletedFiles,
}: Store): Pick<Store, "deleted" | "deletedFiles"> {
  return {
    deleted: deleted.filter(({ item }) => ids.has(item.id)),
    deletedFiles: deletedFiles.filter(({ file }) => ids.has(file.id)),
  };
}
