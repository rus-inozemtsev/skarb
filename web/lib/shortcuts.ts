/**
 * @see https://developer.mozilla.org/en-US/docs/Web/API/KeyboardEvent/code
 * @see https://react.dev/reference/react/useEffectEvent
 */
import { useEffect, useEffectEvent } from "react";

/** Actions of the page by the codes of the keys that run them together with Alt. */
type Shortcuts = Partial<Record<string, () => void>>;

/** Returns the names of the modifier keys on the platform of the user. */
export function modifierNames(): { alt: string; control: string } {
  return /Mac|iP/.test(navigator.platform)
    ? { alt: "⌥", control: "⌘" }
    : { alt: "Alt+", control: "Ctrl+" };
}

/**
 * Runs actions by key combinations with Alt.
 *
 * - ignores combinations with other modifiers and repeated events
 * - prevents the input of the character
 * - runs the action of the key
 */
export function useShortcuts(shortcuts: Shortcuts) {
  const onKeyDown = useEffectEvent((event: KeyboardEvent) => {
    const { altKey, ctrlKey, metaKey, shiftKey, repeat, code } = event;
    const action = shortcuts[code];
    if (action && altKey && !ctrlKey && !metaKey && !shiftKey) {
      event.preventDefault();
      if (!repeat) {
        action();
      }
    }
  });
  useEffect(() => {
    const listener = (event: KeyboardEvent) => onKeyDown(event);
    window.addEventListener("keydown", listener);
    return () => window.removeEventListener("keydown", listener);
  }, []);
}
