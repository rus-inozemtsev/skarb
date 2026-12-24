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
    [["↑", "↓"], texts.select],
    [["↩"], texts.copyPassword],
    [["⇧↩"], texts.copyLogin],
    [["N", "⌥N"], texts.add],
    [["⌘E", "E"], texts.edit],
    [["⌘O", "⌥F"], texts.files],
    [["⌘⌫", "⌫"], texts.remove],
    [["⌘Z"], texts.undo],
    [["⌘↩"], texts.save],
    [["⌥G", "⌥1", "⌥2", "⌥3"], texts.generate],
    [["⌥V"], texts.show],
    [["⌥L"], texts.lock],
    [["⌘/", "?"], texts.keys],
  ];

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      aria-label={texts.keys}
      className="m-auto w-[calc(100%-2rem)] max-w-dialog-wide rounded-panel border border-line bg-surface p-6 text-sm text-foreground backdrop:bg-black/70"
    >
      <h2 className="text-lg">{texts.keys}</h2>
      <dl className="my-5 grid grid-cols-[auto_1fr] items-baseline gap-x-5 gap-y-2.5">
        {rows.map(([shortcuts, action]) => (
          <div key={action} className="contents">
            <dt className="flex gap-1">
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
      <form method="dialog">
        <button type="submit" className={ACTION_BUTTON}>
          {texts.close}
        </button>
      </form>
    </dialog>
  );
}
