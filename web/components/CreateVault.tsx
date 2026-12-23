"use client";

import { useState } from "react";
import { PasswordField } from "@/components/PasswordField";
import { send } from "@/lib/api";
import { createVault } from "@/lib/crypto";
import type { VaultMessages } from "@/lib/messages";
import { MIN_PASSWORD_LENGTH } from "@/lib/password-rules";
import { PRIMARY_BUTTON } from "@/lib/styles";
import type { Vault } from "@/lib/types";
import { useTask } from "@/lib/use-task";

/** Properties of the form that creates a vault. */
interface CreateVaultProps {
  texts: VaultMessages;
  onCreate: (created: { vault: Vault; key: CryptoKey }) => void;
}

/** Form that creates a vault with a master password. */
export function CreateVault({ texts, onCreate }: CreateVaultProps) {
  const [password, setPassword] = useState("");
  const [repeated, setRepeated] = useState("");
  const { error, setError, isBusy, run } = useTask(texts);

  const create = () =>
    run(async () => {
      const created = await createVault(password);
      await send("POST", "/api/vault", created.vault);
      onCreate(created);
    });

  return (
    <form
      className="mx-auto flex max-w-md flex-col gap-5"
      onSubmit={(event) => {
        event.preventDefault();
        if (password === repeated) {
          void create();
        } else {
          setError(texts.mismatch);
        }
      }}
    >
      <h1 className="text-3xl">{texts.createTitle}</h1>
      <p>{texts.createLead}</p>
      <PasswordField
        label={texts.newPassword}
        value={password}
        onChange={setPassword}
        minLength={MIN_PASSWORD_LENGTH}
        isFocused
      />
      <PasswordField
        label={texts.repeatPassword}
        value={repeated}
        onChange={setRepeated}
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
      {error && (
        <p role="alert" className="text-danger">
          {error}
        </p>
      )}
      <button
        type="submit"
        disabled={isBusy}
        className={`self-start ${PRIMARY_BUTTON}`}
      >
        {isBusy ? texts.working : texts.create}
      </button>
      <p className="text-base text-muted">{texts.webWarning}</p>
    </form>
  );
}
