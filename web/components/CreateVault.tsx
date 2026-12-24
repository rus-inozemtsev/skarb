"use client";

import { useState } from "react";
import { HintField } from "@/components/HintField";
import { PasswordField } from "@/components/PasswordField";
import { useVault } from "@/components/VaultProvider";
import { send } from "@/lib/api";
import { createVault } from "@/lib/crypto";
import { revealsPassword } from "@/lib/hint";
import { MIN_PASSWORD_LENGTH } from "@/lib/password-rules";
import { ACTION_BUTTON } from "@/lib/styles";
import { useTask } from "@/lib/use-task";

/** Form that creates a vault with a master password. */
export function CreateVault() {
  const { texts, replace } = useVault();
  const [password, setPassword] = useState("");
  const [repeated, setRepeated] = useState("");
  const [hint, setHint] = useState("");
  const { error, setError, isBusy, run } = useTask(texts);

  const create = () =>
    run(async () => {
      const created = await createVault(password, hint);
      await send("POST", "/api/vault", created.vault);
      await replace(created.vault, created.key);
    });

  return (
    <form
      className="mx-auto flex max-w-sm flex-col gap-4"
      onSubmit={(event) => {
        event.preventDefault();
        if (password !== repeated) {
          setError(texts.mismatch);
        } else if (revealsPassword(hint, password)) {
          setError(texts.hintReveals);
        } else {
          void create();
        }
      }}
    >
      <div className="mb-2 space-y-2">
        <h1 className="text-2xl">{texts.createTitle}</h1>
        <p>{texts.createLead}</p>
      </div>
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
      <HintField texts={texts} value={hint} onChange={setHint} />
      <label className="flex items-start gap-2">
        <input
          type="checkbox"
          tabIndex={0}
          required
          className="ui-checkbox translate-y-0.5"
        />
        <span>{texts.understand}</span>
      </label>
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
        {isBusy ? texts.working : texts.create}
      </button>
      <p className="text-muted">{texts.webWarning}</p>
    </form>
  );
}
