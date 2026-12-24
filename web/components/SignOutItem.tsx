/**
 * @see https://react.dev/reference/react/useActionState
 */
"use client";

import { useActionState } from "react";
import { useVault } from "@/components/VaultProvider";
import { send } from "@/lib/api";
import { errorText } from "@/lib/errors";
import { LOCALES } from "@/lib/locales";
import { MENU_ITEM } from "@/lib/styles";
import { flushDeletions } from "@/lib/sync";
import { isSignedOut } from "@/lib/use-sync";
import { clearStore, hasUnsent, readStore } from "@/lib/vault-store";
import { forgetVisitor } from "@/lib/visitor";

/** Ends the session of the user. A session that has already ended is not an error. */
async function endSession(): Promise<void> {
  try {
    await send("POST", "/api/sign-out");
  } catch (error) {
    if (!isSignedOut(error)) {
      throw error;
    }
  }
}

/**
 * Menu item that ends the session.
 *
 * - sends the changes of this device to the account
 * - asks for a confirmation if some of them were not sent
 * - deletes the copy of the vault from this device and opens the home page
 */
export function SignOutItem() {
  const { locale, texts, lock, requestSync } = useVault();
  const [error, signOut, isPending] = useActionState(async () => {
    try {
      await requestSync();
      const store = await readStore();
      if (store && hasUnsent(store) && !window.confirm(texts.unsent)) {
        return null;
      }
      if (store) {
        await flushDeletions(store);
      }
      await endSession();
      lock();
      await clearStore();
      forgetVisitor();
      window.location.assign(LOCALES[locale]);
      return null;
    } catch (cause) {
      return errorText(texts, cause);
    }
  }, null);

  return (
    <form action={signOut}>
      <button type="submit" disabled={isPending} className={MENU_ITEM}>
        {texts.signOut}
      </button>
      {error && (
        <p role="alert" className="max-w-48 px-3 py-1.5 text-danger">
          {error}
        </p>
      )}
    </form>
  );
}
