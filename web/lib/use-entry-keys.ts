/**
 * @see https://react.dev/reference/react/useEffectEvent
 * @see https://developer.mozilla.org/en-US/docs/Web/API/KeyboardEvent
 */
import { type RefObject, useEffect, useEffectEvent } from "react";
import { isCommand } from "@/lib/keys";
import { useShortcuts } from "@/lib/shortcuts";

/** State of the list and the actions of its keys. */
interface EntryKeys {
  search: RefObject<HTMLInputElement | null>;
  query: string;
  canUndo: boolean;
  /** Whether a window is open or the entries are not ready. */
  isBlocked: boolean;
  onClearSearch: () => void;
  onFocusSearch: () => void;
  onUndo: () => void;
  onAdd: () => void;
  onEdit: () => void;
  onOpenFiles: () => void;
  onRemove: () => void;
  onHelp: () => void;
  onMove: (step: number) => void;
  onCopyLogin: () => void;
  onCopyPassword: () => void;
}

/** Checks that a modal window is open. */
function isWindowOpen(): boolean {
  return document.querySelector("dialog:modal") !== null;
}

/**
 * Handles the keys of the list of entries.
 *
 * - finds the action of a key that was pressed
 * - runs it once while the key is held, except for the arrows
 */
export function useEntryKeys(keys: EntryKeys) {
  const { search, query, isBlocked } = keys;

  /** Clears the search, or takes the focus from it if it is empty. */
  const leaveSearch = () =>
    query ? keys.onClearSearch() : search.current?.blur();

  /**
   * Finds the action of a key.
   *
   * - undoes a deletion on the list and in the window with the files
   * - skips the keys pressed in the windows and in the menu
   * - finds an action with the main modifier of the platform
   * - finds an action that works in the search and on the list
   * - finds an action of a single key outside the search
   */
  const findAction = (event: KeyboardEvent): (() => unknown) | undefined => {
    const target = event.target instanceof Element ? event.target : null;
    const isSearching = target === search.current;
    const isTyping = isSearching && query !== "";
    const isMain = isCommand(event);
    if (isMain && !event.shiftKey && event.code === "KeyZ") {
      return keys.canUndo && !isTyping ? keys.onUndo : undefined;
    }
    if (isBlocked || isWindowOpen() || target?.closest("details")) {
      return undefined;
    }
    if (event.ctrlKey && event.altKey && event.code === "KeyN") {
      return keys.onAdd;
    }
    if (isMain && !event.shiftKey) {
      const actions: Record<string, () => unknown> = {
        KeyK: keys.onFocusSearch,
        KeyE: keys.onEdit,
        KeyO: keys.onOpenFiles,
        Enter: keys.onEdit,
        Slash: keys.onHelp,
        ...(!isTyping && { Backspace: keys.onRemove }),
      };
      return actions[event.code];
    }
    if (isMain || event.altKey || event.ctrlKey || event.metaKey) {
      return undefined;
    }
    if (event.key === "?" && !isTyping) {
      return keys.onHelp;
    }
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      return () => keys.onMove(event.key === "ArrowDown" ? 1 : -1);
    }
    if (event.key === "Enter" && !target?.closest("a, button")) {
      if (event.shiftKey) {
        return keys.onCopyLogin;
      }
      return keys.onCopyPassword;
    }
    if (isSearching) {
      return event.key === "Escape" ? leaveSearch : undefined;
    }
    const actions: Record<string, () => unknown> = {
      KeyN: keys.onAdd,
      KeyE: keys.onEdit,
      Backspace: keys.onRemove,
      Slash: keys.onFocusSearch,
    };
    return event.shiftKey ? undefined : actions[event.code];
  };

  const onKeyDown = useEffectEvent((event: KeyboardEvent) => {
    const action = event.isComposing ? undefined : findAction(event);
    if (action) {
      event.preventDefault();
      if (!event.repeat || event.key.startsWith("Arrow")) {
        action();
      }
    }
  });
  useEffect(() => {
    const listener = (event: KeyboardEvent) => onKeyDown(event);
    window.addEventListener("keydown", listener);
    return () => window.removeEventListener("keydown", listener);
  }, []);

  useShortcuts(
    isBlocked
      ? {}
      : {
          KeyN: keys.onAdd,
          KeyF: keys.onOpenFiles,
          KeyD: keys.onRemove,
        },
    isWindowOpen,
  );
}
