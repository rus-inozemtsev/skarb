"use client";

import { useState } from "react";
import { PasswordField } from "@/components/PasswordField";
import { send } from "@/lib/api";
import { openVault } from "@/lib/crypto";
import type { VaultMessages } from "@/lib/messages";
import { ACTION_BUTTON, DANGER_BUTTON, QUIET_BUTTON } from "@/lib/styles";
import type { Vault } from "@/lib/types";
import { useTask } from "@/lib/use-task";

/** Properties of the form that opens a vault. */
interface UnlockVaultProps {
  texts: VaultMessages;
  vault: Vault;
  onUnlock: (key: CryptoKey) => void;
  onDelete: () => void;
}

/** Form that opens the vault with the master password, or deletes the vault. */
export function UnlockVault({
  texts,
  vault,
  onUnlock,
  onDelete,
}: UnlockVaultProps) {
  const [password, setPassword] = useState("");
  const [isHintVisible, setIsHintVisible] = useState(false);
  const { error, isBusy, run } = useTask(texts);

  const deleteVault = () => {
    if (window.confirm(texts.deleteVaultConfirm)) {
      void run(async () => {
        await send("DELETE", "/api/vault");
        onDelete();
      });
    }
  };

  return (
    <div className="mx-auto flex max-w-sm flex-col gap-10">
      <form
        className="flex flex-col gap-4"
        onSubmit={(event) => {
          event.preventDefault();
          void run(async () => onUnlock(await openVault(vault, password)));
        }}
      >
        <h1 className="mb-2 text-2xl">{texts.unlockTitle}</h1>
        <PasswordField
          label={texts.masterPassword}
          value={password}
          onChange={setPassword}
          isFocused
        />
        {vault.hint && (
          <p className="wrap-anywhere">
            {isHintVisible ? (
              `${texts.hintLabel}: ${vault.hint}`
            ) : (
              <button
                type="button"
                onClick={() => setIsHintVisible(true)}
                className={`-ml-2.5 ${QUIET_BUTTON}`}
              >
                {texts.showHint}
              </button>
            )}
          </p>
        )}
        {error && (
          <p role="alert" className="text-danger">
            {error}
          </p>
        )}
        <button
          type="submit"
          disabled={isBusy}
          className={`mt-2 self-start ${ACTION_BUTTON}`}
        >
          {isBusy ? texts.working : texts.unlock}
        </button>
      </form>
      <details className="text-muted">
        <summary className="cursor-pointer">{texts.forgot}</summary>
        <p className="my-3">{texts.forgotText}</p>
        <button
          type="button"
          disabled={isBusy}
          onClick={deleteVault}
          className={DANGER_BUTTON}
        >
          {texts.deleteVault}
        </button>
      </details>
    </div>
  );
}
