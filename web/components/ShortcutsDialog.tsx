/**
 * @see https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/dialog
 */
"use client";

import { useEffect, useRef } from "react";
import { describeKeys } from "@/lib/keys";
import type { VaultMessages } from "@/lib/messages";
import { ACTION_BUTTON, KEY } from "@/lib/styles";

/** Properties of the list of keys. */
interface ShortcutsDialogProps {
  texts: VaultMessages;
  onClose: () => void;
}

/** Window with the keys of the vault. */
export function ShortcutsDialog({ texts, onClose }: ShortcutsDialogProps) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current;
    dialog?.showModal();
    return () => dialog?.close();
  }, []);

  const rows: [string[], string][] = [
    [["⌘K", "/"], texts.search],
    [["N", "⌃⌥N"], texts.add],
    [["⌘E", "E"], texts.edit],
    [["⌘↩"], texts.save],
    [["⌘⌫", "⌫"], texts.remove],
    [["⌘Z"], texts.undo],
    [["⌘O"], texts.files],
    [["↩"], texts.copyPassword],
    [["⇧↩"], texts.copyLogin],
    [["⌥G", "⌥1", "⌥2", "⌥3"], texts.generate],
    [["⌥V"], texts.show],
    [["⌥L"], texts.lock],
    [["↑", "↓"], texts.select],
    [["Esc"], texts.closeOrClear],
    [["⌘/", "?"], texts.keys],
  ];

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      aria-label={texts.keys}
      className="ui-dialog ui-dialog-wide"
    >
      <h2 className="ui-dialog-title">{texts.keys}</h2>
      <dl
        tabIndex={0}
        autoFocus
        className="ui-keys -mx-2 max-h-[calc(100dvh-13rem)] overflow-y-auto rounded-control px-2 py-1 outline-none focus-visible:ring-3 focus-visible:ring-foreground/30"
      >
        {rows.map(([shortcuts, action]) => (
          <div key={action}>
            <dt>
              {shortcuts.map((shortcut) => (
                <kbd key={shortcut} className={KEY}>
                  {describeKeys(shortcut)}
                </kbd>
              ))}
            </dt>
            <dd>{action}</dd>
          </div>
        ))}
      </dl>
      <form method="dialog" className="ui-dialog-buttons">
        <button type="submit" className={ACTION_BUTTON}>
          {texts.done}
        </button>
      </form>
    </dialog>
  );
}
