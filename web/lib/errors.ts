import { ApiError } from "@/lib/api";
import { WrongPasswordError } from "@/lib/crypto";
import type { VaultMessages } from "@/lib/messages";

/** Returns the text of an error for the user. */
export function errorText(texts: VaultMessages, error: unknown): string {
  if (error instanceof WrongPasswordError) {
    return texts.wrongPassword;
  }
  if (error instanceof TypeError) {
    return texts.offline;
  }
  switch (error instanceof ApiError ? error.code : "") {
    case "file_too_large":
      return texts.fileTooLarge;
    case "hint_reveals":
      return texts.hintReveals;
    case "not_a_file":
      return texts.folder;
    case "storage_full":
      return texts.storageFull;
    case "vault_changed":
    case "item_changed":
      return texts.changed;
    case "unauthorized":
      return texts.signInAgain;
    case "vault_exists":
      return texts.vaultExists;
    case "too_many_items":
      return texts.tooMany;
    default:
      return texts.failed;
  }
}
