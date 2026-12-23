"use client";

import { useState } from "react";
import { Dialog } from "@/components/Dialog";
import { PasswordField } from "@/components/PasswordField";
import { send } from "@/lib/api";
import { changePassword } from "@/lib/crypto";
import type { VaultMessages } from "@/lib/messages";
import { MIN_PASSWORD_LENGTH } from "@/lib/password-rules";
import type { Vault } from "@/lib/types";

/** Properties of the form with a new master password. */
interface PasswordDialogProps {
  texts: VaultMessages;
  vault: Vault;
  onChange: (vault: Vault) => void;
  onClose: () => void;
}

/** Form that changes the master password. */
export function PasswordDialog({
  texts,
  vault,
  onChange,
  onClose,
}: PasswordDialogProps) {
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");

  const save = async () => {
    const changed = await changePassword(vault, current, next);
    await send("PUT", "/api/vault", {
      ...changed,
      previousKey: vault.wrappedKey,
    });
    onChange(changed);
  };

  return (
    <Dialog
      title={texts.changePassword}
      texts={texts}
      onSubmit={save}
      onClose={onClose}
    >
      <PasswordField
        label={texts.currentPassword}
        value={current}
        onChange={setCurrent}
      />
      <PasswordField
        label={texts.newPassword}
        value={next}
        onChange={setNext}
        minLength={MIN_PASSWORD_LENGTH}
      />
      <label className="flex items-baseline gap-3">
        <input
          type="checkbox"
          tabIndex={0}
          required
          className="accent-foreground"
        />
        <span>{texts.understand}</span>
      </label>
    </Dialog>
  );
}
