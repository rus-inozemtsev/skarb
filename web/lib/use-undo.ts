/**
 * @see https://react.dev/reference/react/useEffect
 * @see https://developer.mozilla.org/en-US/docs/Web/API/Window/pagehide_event
 */
import { useEffect, useState } from "react";

/** Time during which a deletion can be undone, in milliseconds. */
export const UNDO_DURATION = 10_000;

/** Action that returns the deleted entry or file. */
type Restore = () => Promise<void>;

/**
 * Remembers how to undo the last deletion.
 *
 * - replaces the previous deletion when a new one starts
 * - forgets the deletion when its time ends or the user leaves the page
 */
export function useUndo() {
  const [last, setLast] = useState<{ restore: Restore } | null>(null);

  useEffect(() => {
    if (!last) {
      return;
    }
    const forget = () => setLast(null);
    const timer = setTimeout(forget, UNDO_DURATION);
    window.addEventListener("pagehide", forget);
    return () => {
      clearTimeout(timer);
      window.removeEventListener("pagehide", forget);
    };
  }, [last]);

  return {
    canUndo: last !== null,
    offer: (restore: Restore) => setLast({ restore }),
    undo: async () => {
      setLast(null);
      await last?.restore();
    },
  };
}
