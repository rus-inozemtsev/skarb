/**
 * @see https://react.dev/reference/react/useEffectEvent
 */
import { useEffect, useEffectEvent } from "react";

/** Time without activity after which the vault is locked, in milliseconds. */
const IDLE_LIMIT = 10 * 60_000;

/** Interval between checks of the activity, in milliseconds. */
const CHECK_INTERVAL = 5_000;

/**
 * Locks the vault after a period without activity.
 *
 * - remembers the time of the last press of a key or a pointer
 * - compares it with the current time at a regular interval and when the page becomes visible
 */
export function useAutoLock(lock: () => void) {
  const onIdle = useEffectEvent(lock);
  useEffect(() => {
    let lastActivity = Date.now();
    const check = () => {
      if (Date.now() - lastActivity >= IDLE_LIMIT) {
        onIdle();
      }
    };
    const remember = () => {
      check();
      lastActivity = Date.now();
    };
    const interval = setInterval(check, CHECK_INTERVAL);
    document.addEventListener("pointerdown", remember, true);
    document.addEventListener("keydown", remember, true);
    document.addEventListener("visibilitychange", check);
    return () => {
      clearInterval(interval);
      document.removeEventListener("pointerdown", remember, true);
      document.removeEventListener("keydown", remember, true);
      document.removeEventListener("visibilitychange", check);
    };
  }, []);
}
