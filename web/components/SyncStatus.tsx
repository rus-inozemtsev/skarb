/**
 * @see https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/DateTimeFormat
 */
"use client";

import { useVault } from "@/components/VaultProvider";
import { errorText } from "@/lib/errors";
import { APP_PATH, type Locale } from "@/lib/locales";
import { QUIET_BUTTON, TEXT_LINK } from "@/lib/styles";
import { isOffline, isSignedOut } from "@/lib/use-sync";

/** Formats the time of an exchange. The date is shown if it was not today. */
function formatTime(time: number, locale: Locale): string {
  const date = new Date(time);
  const isToday = date.toDateString() === new Date().toDateString();
  return new Intl.DateTimeFormat(locale, {
    dateStyle: isToday ? undefined : "medium",
    timeStyle: "short",
  }).format(date);
}

/** State of the exchange with the account and a button that repeats it. */
export function SyncStatus() {
  const { locale, texts, store, sync, requestSync } = useVault();
  const { isBusy, error } = sync;

  if (isSignedOut(error)) {
    return (
      <a href={APP_PATH} className={TEXT_LINK}>
        {texts.signInAgain}
      </a>
    );
  }
  const status = () => {
    if (error) {
      return isOffline(error) ? texts.savedHere : errorText(texts, error);
    }
    return store?.syncedAt
      ? `${texts.synced} ${formatTime(store.syncedAt, locale)}`
      : texts.syncing;
  };
  return (
    <div className="flex flex-wrap items-center gap-x-1 text-muted">
      <p
        role="status"
        className={error && !isOffline(error) ? "text-danger" : ""}
      >
        {status()}
      </p>
      <button
        type="button"
        aria-disabled={isBusy}
        onClick={() => void requestSync()}
        className={QUIET_BUTTON}
      >
        {error ? texts.retry : texts.syncNow}
      </button>
    </div>
  );
}
