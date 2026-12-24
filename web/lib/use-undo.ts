/**
 * @see https://react.dev/reference/react/useEffectEvent
 * @see https://developer.mozilla.org/en-US/docs/Web/API/Window/pagehide_event
 */
import { useEffect, useEffectEvent, useRef, useState } from "react";

/** Time during which a deletion can be undone, in milliseconds. */
const UNDO_DURATION = 10_000;

/** Entry or file that has left the list and is not deleted yet. */
export interface Removal {
  /** Deletes it on the server. */
  send: () => Promise<unknown>;
  /** Returns it to the list. */
  restore: () => void;
}

/**
 * Delays deletions so that the last one can be undone.
 *
 * - sends the previous deletion when a new one starts
 * - sends a deletion when its time ends, the vault closes or the user leaves the page
 * - returns what could not be deleted to the list and reports the error
 */
export function useUndo(onError: (error: unknown) => void) {
  const [canUndo, setCanUndo] = useState(false);
  const pending = useRef<(Removal & { timer: number }) | null>(null);

  /** Forgets the pending deletion and returns it. */
  const take = () => {
    const taken = pending.current;
    pending.current = null;
    clearTimeout(taken?.timer);
    setCanUndo(false);
    return taken;
  };

  const finish = async () => {
    const taken = take();
    try {
      await taken?.send();
    } catch (error) {
      taken?.restore();
      onError(error);
    }
  };

  const start = (removal: Removal) => {
    void finish();
    const timer = window.setTimeout(finish, UNDO_DURATION);
    pending.current = { ...removal, timer };
    setCanUndo(true);
  };

  const undo = () => take()?.restore();

  const onLeave = useEffectEvent(() => void finish());
  useEffect(() => {
    const leave = () => onLeave();
    window.addEventListener("pagehide", leave);
    return () => {
      window.removeEventListener("pagehide", leave);
      leave();
    };
  }, []);

  return { canUndo, start, undo };
}
