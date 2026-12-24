"use client";

import { useState } from "react";
import { Dialog } from "@/components/Dialog";
import { PasswordField } from "@/components/PasswordField";
import { useVault } from "@/components/VaultProvider";
import { send } from "@/lib/api";
import { openVault } from "@/lib/crypto";
import { ACTION_BUTTON, DANGER_BUTTON, QUIET_BUTTON } from "@/lib/styles";
import { useTask } from "@/lib/use-task";
import { clearStore } from "@/lib/vault-store";

/** Form that opens the vault with the master password, or deletes the vault. */
export function UnlockVault() {
  const { texts, vault, open } = useVault();
  const [password, setPassword] = useState("");
  const [isHintVisible, setIsHintVisible] = useState(false);
  const [isAsking, setIsAsking] = useState(false);
  const { error, isBusy, run } = useTask(texts);

  if (!vault) {
    return null;
  }

  const unlock = async () => open(vault, await openVault(vault, password));

  const deleteVault = async () => {
    await send("DELETE", "/api/vault");
    await clearStore();
    window.location.reload();
  };

  return (
    <div className="mx-auto flex max-w-sm flex-col gap-10">
      <form
        className="flex flex-col gap-4"
        onSubmit={(event) => {
          event.preventDefault();
          void run(unlock);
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
                className={`-ml-3 ${QUIET_BUTTON}`}
              >
                {texts.showHint}
              </button>
            )}
          </p>
        )}
        {error && (
          <p role="alert" className="ui-error">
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
        <summary className="cursor-pointer rounded-sm outline-none focus-visible:ring-3 focus-visible:ring-foreground/30">
          {texts.forgot}
        </summary>
        <p className="my-3">{texts.forgotText}</p>
        <button
          type="button"
          disabled={isBusy}
          onClick={() => setIsAsking(true)}
          className={DANGER_BUTTON}
        >
          {texts.deleteVault}
        </button>
      </details>
      {isAsking && (
        <Dialog
          title={texts.deleteVault}
          texts={texts}
          action={texts.remove}
          isDangerous
          onSubmit={deleteVault}
          onClose={() => setIsAsking(false)}
        >
          <p>{texts.deleteVaultConfirm}</p>
        </Dialog>
      )}
    </div>
  );
}
