/**
 * @see https://react.dev/reference/react/useSyncExternalStore
 * @see https://developer.mozilla.org/en-US/docs/Web/API/Window/localStorage
 */
"use client";

import Link from "next/link";
import { useState, useSyncExternalStore } from "react";
import { LOCALES, type Locale } from "@/lib/locales";
import { messages } from "@/lib/messages";
import { PRIMARY_BUTTON, TEXT_BUTTON } from "@/lib/styles";

/** Key of the local storage record about the closed notice. */
const STORAGE_KEY = "cookie-notice";

/** Value that marks the notice as closed. */
const CLOSED = "closed";

/** Checks that the visitor closed the notice earlier. */
function isClosedEarlier(): boolean {
  try {
    return localStorage.getItem(STORAGE_KEY) === CLOSED;
  } catch {
    return false;
  }
}

/** Saves that the visitor closed the notice. */
function saveClosed() {
  try {
    localStorage.setItem(STORAGE_KEY, CLOSED);
  } catch {
    return;
  }
}

/** Subscription to a value that changes only in this component. */
const subscribe = () => () => {};

/**
 * Message about cookies over the page.
 *
 * - appears in the browser if the visitor has not closed it earlier
 * - shows the text with a link to the privacy policy and the close button
 */
export function CookieNotice({ locale }: { locale: Locale }) {
  const wasClosed = useSyncExternalStore(
    subscribe,
    isClosedEarlier,
    () => true,
  );
  const [isClosed, setIsClosed] = useState(false);
  if (wasClosed || isClosed) {
    return null;
  }
  const texts = messages[locale].cookies;
  return (
    <aside
      aria-label={texts.title}
      className="fixed inset-x-4 bottom-4 z-30 flex flex-col items-start gap-3 rounded-lg border border-line bg-background p-4 text-base shadow-lg sm:left-auto sm:max-w-sm"
    >
      <p className="leading-snug">
        {texts.text}{" "}
        <Link
          href={`${LOCALES[locale].replace(/\/$/, "")}/legal/privacy`}
          className={TEXT_BUTTON}
        >
          {texts.more}
        </Link>
      </p>
      <button
        type="button"
        onClick={() => {
          saveClosed();
          setIsClosed(true);
        }}
        className={PRIMARY_BUTTON}
      >
        {texts.close}
      </button>
    </aside>
  );
}
