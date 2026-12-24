/**
 * @see https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/details
 * @see https://react.dev/reference/react/useEffect
 * @see https://react.dev/reference/react/useActionState
 * @see https://nextjs.org/docs/app/api-reference/components/link
 */
"use client";

import Link from "next/link";
import { useActionState, useEffect, useRef } from "react";
import { LanguageSwitcher } from "@/components/LanguageSwitcher";
import { send } from "@/lib/api";
import { DOCS_URLS, DOWNLOAD_URL } from "@/lib/links";
import { ABOUT_PATHS, LOCALES, type Locale } from "@/lib/locales";
import { messages } from "@/lib/messages";
import { QUIET_BUTTON } from "@/lib/styles";
import type { Account } from "@/lib/types";

/** Styles of a menu item. */
const ITEM =
  "block w-full rounded-control px-3 py-1.5 text-left outline-none hover:bg-hover focus-visible:bg-hover";

/** Properties of the account menu. */
interface AccountMenuProps {
  locale: Locale;
  account: Account;
  accountUrl: string;
  /** Paths of the page in each language. */
  paths?: Record<Locale, string>;
  /** Opens the form with the new master password. Without it the menu has no such item. */
  onChangePassword?: () => void;
  /** Runs before the sign-out. */
  onSignOut?: () => void;
}

/** Name of the signed-in user that opens a menu with the actions of the account and the languages. */
export function AccountMenu({
  locale,
  account,
  accountUrl,
  paths,
  onChangePassword,
  onSignOut,
}: AccountMenuProps) {
  const { docs, download, languages, vault: texts } = messages[locale];
  const name = account.name?.trim() || account.email || texts.account;
  const ref = useRef<HTMLDetailsElement>(null);

  const [hasFailed, signOut, isPending] = useActionState(async () => {
    try {
      onSignOut?.();
      await send("POST", "/api/sign-out");
      window.location.assign(LOCALES[locale]);
      return false;
    } catch {
      return true;
    }
  }, false);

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
    <details ref={ref} className="relative text-sm">
      <summary
        tabIndex={0}
        className={`max-w-56 cursor-pointer list-none [&::-webkit-details-marker]:hidden ${QUIET_BUTTON}`}
      >
        <span
          aria-hidden="true"
          className="grid size-6 shrink-0 place-items-center rounded-full bg-foreground text-xs font-semibold text-background uppercase"
        >
          {name[0]}
        </span>
        <span className="truncate max-sm:sr-only">{name}</span>
      </summary>
      <div className="absolute right-0 z-20 mt-1 w-max min-w-48 rounded-panel border border-line bg-surface p-1.5 shadow-lg">
        <a href={accountUrl} className={ITEM}>
          {texts.account}
        </a>
        {onChangePassword && (
          <button type="button" onClick={onChangePassword} className={ITEM}>
            {texts.changePassword}
          </button>
        )}
        <a href={DOWNLOAD_URL} className={ITEM}>
          {download}
        </a>
        <a href={DOCS_URLS[locale]} className={ITEM}>
          {docs}
        </a>
        <Link href={ABOUT_PATHS[locale]} className={ITEM}>
          {texts.about}
        </Link>
        <form action={signOut}>
          <button type="submit" disabled={isPending} className={ITEM}>
            {texts.signOut}
          </button>
        </form>
        {hasFailed && (
          <p role="alert" className="max-w-48 px-3 py-1.5 text-danger">
            {texts.failed}
          </p>
        )}
        <div className="mt-1.5 border-t border-line px-3 pt-2.5 pb-1.5">
          <LanguageSwitcher current={locale} label={languages} paths={paths} />
        </div>
      </div>
    </details>
  );
}
