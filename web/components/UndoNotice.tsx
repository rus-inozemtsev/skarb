"use client";

import { describeKeys } from "@/lib/keys";
import type { VaultMessages } from "@/lib/messages";
import { KEY, QUIET_BUTTON } from "@/lib/styles";

/** Properties of the message about a deletion. */
interface UndoNoticeProps {
  texts: VaultMessages;
  onUndo: () => void;
}

/**
 * Message at the bottom of the window with a button that returns the deleted entry or file.
 *
 * - stays above the message about cookies if there is no room next to it
 */
export function UndoNotice({ texts, onUndo }: UndoNoticeProps) {
  return (
    <div
      role="status"
      className="fixed bottom-[calc(1rem+var(--cookie-notice-space,0px))] left-1/2 z-40 flex -translate-x-1/2 items-center gap-2 rounded-panel border border-line bg-surface py-1.5 pr-1.5 pl-4 text-sm shadow-lg lg:bottom-4"
    >
      {texts.deleted}
      <button
        type="button"
        onClick={onUndo}
        className={`font-semibold text-foreground ${QUIET_BUTTON}`}
      >
        {texts.undo}
        <kbd className={KEY}>{describeKeys("⌘Z")}</kbd>
      </button>
    </div>
  );
}
