"use client";

import { describeKeys } from "@/lib/keys";
import type { VaultMessages } from "@/lib/messages";
import { KEY, NOTICE, QUIET_BUTTON } from "@/lib/styles";

/** Properties of the message about a deletion. */
interface UndoNoticeProps {
  texts: VaultMessages;
  onUndo: () => void;
}

/** Message at the bottom of the window with a button that returns the deleted entry or file. */
export function UndoNotice({ texts, onUndo }: UndoNoticeProps) {
  return (
    <div role="status" data-undo className={NOTICE}>
      {texts.deleted}
      <button
        type="button"
        onClick={onUndo}
        className={`font-semibold text-foreground ${QUIET_BUTTON}`}
      >
        {texts.undo}
        <kbd className={`pointer-coarse:hidden ${KEY}`}>
          {describeKeys("⌘Z")}
        </kbd>
      </button>
    </div>
  );
}
