"use client";

import { useState } from "react";
import { Dialog } from "@/components/Dialog";
import { HintField } from "@/components/HintField";
import { PasswordField } from "@/components/PasswordField";
import { ApiError, send } from "@/lib/api";
import { changePassword } from "@/lib/crypto";
import { revealsPassword } from "@/lib/hint";
import type { VaultMessages } from "@/lib/messages";
import { MIN_PASSWORD_LENGTH } from "@/lib/password-rules";
import type { Vault } from "@/lib/types";

/** Properties of the form with a new master password. */
interface PasswordDialogProps {
  texts: VaultMessages;
  vault: Vault;
  onChange: (vault: Vault) => Promise<void>;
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
  const [hint, setHint] = useState("");

  const save = async () => {
    if (revealsPassword(hint, next)) {
      throw new ApiError("hint_reveals");
    }
    const changed = await changePassword(vault, current, next, hint);
    await send("PUT", "/api/vault", {
      ...changed,
      previousKey: vault.wrappedKey,
    });
    await onChange(changed);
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
      <HintField texts={texts} value={hint} onChange={setHint} />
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
