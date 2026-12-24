/**
 * @see https://react.dev/reference/react/useSyncExternalStore
 * @see https://react.dev/reference/react-dom/components/common#ref-callback
 * @see https://developer.mozilla.org/en-US/docs/Web/API/ResizeObserver
 * @see https://developer.mozilla.org/en-US/docs/Web/API/Window/localStorage
 */
"use client";

import Link from "next/link";
import { useState, useSyncExternalStore } from "react";
import type { Messages } from "@/lib/messages";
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

/** CSS variable with the height that the notice takes at the bottom of the window. */
const SPACE_VARIABLE = "--cookie-notice-space";

/** Distance between the notice and a message above it, in pixels. */
const GAP = 8;

/**
 * Keeps the height of the notice in a CSS variable of the page.
 *
 * - updates the variable when the size of the notice changes
 * - removes the variable when the notice closes
 */
function trackSpace(notice: HTMLElement) {
  const { style } = document.documentElement;
  const observer = new ResizeObserver(() => {
    style.setProperty(SPACE_VARIABLE, `${notice.offsetHeight + GAP}px`);
  });
  observer.observe(notice);
  return () => {
    observer.disconnect();
    style.removeProperty(SPACE_VARIABLE);
  };
}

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
 * - lies over the page on a wide screen and above the bar of the open vault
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
      ref={trackSpace}
      aria-label={texts.title}
      className="fixed inset-x-4 bottom-[calc(1rem+var(--bottom-bar))] z-30 flex flex-col items-start gap-3 rounded-panel border border-line bg-background p-4 text-base shadow-lg sm:left-auto sm:max-w-sm max-sm:website:static max-sm:website:mx-4 max-sm:website:mb-4 max-sm:website:shadow-none"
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
        className={PRIMARY_BUTTON}
      >
        {texts.close}
      </button>
    </aside>
  );
}
