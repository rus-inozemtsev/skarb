/**
 * @see https://react.dev/reference/react/useSyncExternalStore
 * @see https://developer.mozilla.org/en-US/docs/Web/API/Window/localStorage
 */
"use client";

import Link from "next/link";
import { useState, useSyncExternalStore } from "react";
import type { Messages } from "@/lib/messages";
import { PAGE_BUTTON, TEXT_BUTTON } from "@/lib/styles";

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

/** Properties of the message about cookies. */
interface CookieNoticeProps {
  texts: Messages["cookies"];
  /** Path of the privacy policy. */
  privacyPath: string;
}

/**
 * Message about cookies.
 *
 * - stands at the end of a page on a narrow screen
 * - lies over the page on a wide screen
 * - appears in the browser if the visitor has not closed it earlier
 * - shows the text with a link to the privacy policy and the close button
 */
export function CookieNotice({ texts, privacyPath }: CookieNoticeProps) {
  const wasClosed = useSyncExternalStore(
    subscribe,
    isClosedEarlier,
    () => true,
  );
  const [isClosed, setIsClosed] = useState(false);
  if (wasClosed || isClosed) {
    return null;
  }
  return (
    <aside
      aria-label={texts.title}
      className="fixed inset-x-4 bottom-4 z-30 flex flex-col items-start gap-3 rounded-panel border border-line bg-background p-4 text-base shadow-lg sm:left-auto sm:max-w-sm max-sm:static max-sm:mx-4 max-sm:mb-4 max-sm:shadow-none"
    >
      <p className="leading-snug">
        {texts.text}{" "}
        <Link href={privacyPath} className={TEXT_BUTTON}>
          {texts.more}
        </Link>
      </p>
      <button
        type="button"
        onClick={() => {
          saveClosed();
          setIsClosed(true);
        }}
        className={PAGE_BUTTON}
      >
        {texts.close}
      </button>
    </aside>
  );
}
