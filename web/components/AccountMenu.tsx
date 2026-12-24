/**
 * @see https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/details
 * @see https://react.dev/reference/react/useEffect
 */
"use client";

import { useEffect, useRef } from "react";
import { DOWNLOAD_URL } from "@/lib/links";
import type { VaultMessages } from "@/lib/messages";
import { TEXT_BUTTON } from "@/lib/styles";
import type { Account } from "@/lib/types";

/** Styles of a menu item. */
const ITEM =
  "block w-full rounded-lg px-3 py-1.5 text-left outline-none hover:bg-hover focus-visible:bg-hover";

/** Properties of the account menu. */
interface AccountMenuProps {
  account: Account;
  accountUrl: string;
  /** Address of the page about the product. */
  aboutUrl: string;
  texts: VaultMessages;
  /** Opens the form with the new master password. Without it the menu has no such item. */
  onChangePassword?: () => void;
  onSignOut: () => void;
}

/** Name of the signed-in user that opens a menu with the actions of the account. */
export function AccountMenu({
  account,
  accountUrl,
  aboutUrl,
  texts,
  onChangePassword,
  onSignOut,
}: AccountMenuProps) {
  const ref = useRef<HTMLDetailsElement>(null);

  useEffect(() => {
    const close = (event: Event) => {
      const isInside =
        event.type === "pointerdown" &&
        ref.current?.contains(event.target as Node);
      const isOtherKey =
        event instanceof KeyboardEvent && event.key !== "Escape";
      if (ref.current && !isInside && !isOtherKey) {
        ref.current.open = false;
      }
    };
    document.addEventListener("pointerdown", close);
    document.addEventListener("keydown", close);
    return () => {
      document.removeEventListener("pointerdown", close);
      document.removeEventListener("keydown", close);
    };
  }, []);

  return (
    <details ref={ref} className="relative">
      <summary
        tabIndex={0}
        className={`max-w-48 cursor-pointer list-none truncate [&::-webkit-details-marker]:hidden ${TEXT_BUTTON}`}
      >
        {account.name?.trim() || account.email || texts.account}
      </summary>
      <div className="absolute right-0 z-10 mt-2 min-w-56 rounded-xl border border-line bg-surface p-1.5 shadow-lg">
        <a href={accountUrl} className={ITEM}>
          {texts.account}
        </a>
        {onChangePassword && (
          <button type="button" onClick={onChangePassword} className={ITEM}>
            {texts.changePassword}
          </button>
        )}
        <a href={DOWNLOAD_URL} className={ITEM}>
          {texts.downloadApp}
        </a>
        <a href={aboutUrl} className={ITEM}>
          {texts.about}
        </a>
        <button type="button" onClick={onSignOut} className={ITEM}>
          {texts.signOut}
        </button>
      </div>
    </details>
  );
}
