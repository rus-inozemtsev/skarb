/**
 * @see https://react.dev/reference/react/useEffectEvent
 * @see https://developer.mozilla.org/en-US/docs/Web/API/Window/online_event
 * @see https://developer.mozilla.org/en-US/docs/Web/API/Document/visibilitychange_event
 */
import { useEffect, useEffectEvent, useRef, useState } from "react";
import { ApiError } from "@/lib/api";
import { ownDeletions } from "@/lib/own-deletions";
import { flushDeletions, sync } from "@/lib/sync";
import type { Store } from "@/lib/types";

/** Interval between the exchanges while the page is visible, in milliseconds. */
const SYNC_INTERVAL = 60_000;

/** State of the exchange with the account. */
export interface SyncState {
  isBusy: boolean;
  /** Error of the last exchange. */
  error: unknown;
}

/** Returns the time of the nearest delayed deletion, in milliseconds. */
function nextDeletion(store: Store | null): number | null {
  const times = [...(store?.deleted ?? []), ...(store?.deletedFiles ?? [])].map(
    ({ sendAfter }) => sendAfter,
  );
  return times.length > 0 ? Math.min(...times) : null;
}

/** Checks that the server cannot be reached. */
export function isOffline(error: unknown): boolean {
  return error instanceof TypeError;
}

/** Checks that the session of the user has ended. */
export function isSignedOut(error: unknown): boolean {
  return error instanceof ApiError && error.code === "unauthorized";
}

/**
 * Synchronizes the open vault with the account.
 *
 * - runs when the vault opens, the connection returns or the page becomes visible
 * - runs at a regular interval and when the time of a delayed deletion comes
 * - repeats the exchange if it was requested while another one was running
 * - sends the delayed deletions when the vault closes or the user leaves the page
 * - reloads the page if the account has no vault
 */
export function useSync(store: Store | null, key: CryptoKey | null) {
  const [state, setState] = useState<SyncState>({ isBusy: false, error: null });
  const current = useRef<Promise<void> | null>(null);
  const isRequested = useRef(false);

  /** Runs exchanges until there are no new requests. */
  const run = async (openKey: CryptoKey) => {
    setState((previous) => ({ ...previous, isBusy: true }));
    let error: unknown;
    do {
      isRequested.current = false;
      try {
        if ((await sync(openKey)) === "vault_gone") {
          window.location.reload();
        }
        error = null;
      } catch (cause) {
        error = cause;
      }
    } while (isRequested.current && !error);
    current.current = null;
    setState({ isBusy: false, error });
  };

  /** Starts an exchange, or asks the running one to repeat, and waits for its end. */
  const request = (): Promise<void> => {
    if (!key) {
      return Promise.resolve();
    }
    isRequested.current = true;
    current.current ??= run(key);
    return current.current;
  };

  const onRequest = useEffectEvent(() => void request());
  const onLeave = useEffectEvent(() => {
    if (store) {
      void flushDeletions(ownDeletions(store));
    }
  });

  useEffect(() => {
    if (!key) {
      return;
    }
    const start = () => {
      if (document.visibilityState === "visible") {
        onRequest();
      }
    };
    const leave = () => onLeave();
    start();
    const interval = setInterval(start, SYNC_INTERVAL);
    window.addEventListener("online", start);
    window.addEventListener("pagehide", leave);
    document.addEventListener("visibilitychange", start);
    return () => {
      clearInterval(interval);
      window.removeEventListener("online", start);
      window.removeEventListener("pagehide", leave);
      document.removeEventListener("visibilitychange", start);
      leave();
    };
  }, [key]);

  const deletionTime = nextDeletion(store);
  useEffect(() => {
    if (!key || deletionTime === null) {
      return;
    }
    const delay = Math.max(0, deletionTime - Date.now());
    const timer = setTimeout(() => onRequest(), delay);
    return () => clearTimeout(timer);
  }, [key, deletionTime]);

  return { state, request };
}
