"use client";

import { useState } from "react";
import { PasswordDialog } from "@/components/PasswordDialog";
import { useVault } from "@/components/VaultProvider";
import { MENU_ITEM } from "@/lib/styles";

/** Menu item that opens the form with a new master password. A locked vault has no such item. */
export function PasswordItem() {
  const { texts, vault, key, replace } = useVault();
  const [isOpen, setIsOpen] = useState(false);
  if (!vault || !key) {
    return null;
  }
  return (
    <>
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        className={MENU_ITEM}
      >
        {texts.changePassword}
      </button>
      {isOpen && (
        <PasswordDialog
          texts={texts}
          vault={vault}
          onChange={(changed) => replace(changed, key)}
          onClose={() => setIsOpen(false)}
        />
      )}
    </>
  );
}
