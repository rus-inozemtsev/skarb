"use client";

import { useState } from "react";
import { Dialog } from "@/components/Dialog";
import {
  generatePassword,
  type Length,
  LENGTHS,
  loadLength,
  saveLength,
} from "@/lib/generator";
import type { VaultMessages } from "@/lib/messages";
import { describeKeys } from "@/lib/keys";
import { useShortcuts } from "@/lib/shortcuts";
import { FIELD, QUIET_BUTTON, TEXT_AREA } from "@/lib/styles";
import type { Entry, Item } from "@/lib/types";

/** Properties of the entry form. */
interface EntryDialogProps {
  texts: VaultMessages;
  /** Entry to edit. Without it the form creates an entry. */
  item?: Item;
  onSave: (entry: Entry) => Promise<void>;
  onClose: () => void;
}

/** Form that creates or edits an entry. */
export function EntryDialog({
  texts,
  item,
  onSave,
  onClose,
}: EntryDialogProps) {
  const [password, setPassword] = useState(item?.password ?? "");
  const [isVisible, setIsVisible] = useState(false);

  const [length, setLength] = useState(loadLength);

  /** Remembers the length and puts a new password of this length into the form. */
  const generate = (next: Length) => {
    setLength(next);
    saveLength(next);
    setPassword(generatePassword(next));
    setIsVisible(true);
  };
  useShortcuts({
    KeyG: () => generate(length),
    Digit1: () => generate(LENGTHS[0]),
    Digit2: () => generate(LENGTHS[1]),
    Digit3: () => generate(LENGTHS[2]),
    KeyV: () => setIsVisible((current) => !current),
  });

  return (
    <Dialog
      title={item ? texts.edit : texts.addEntry}
      texts={texts}
      onClose={onClose}
      onSubmit={(data) =>
        onSave({
          name: String(data.get("name")).trim(),
          url: String(data.get("url")).trim(),
          login: String(data.get("login")).trim(),
          password,
          notes: String(data.get("notes")),
        })
      }
    >
      <label className="block space-y-1.5">
        <span className="block">{texts.name}</span>
        <input
          name="name"
          required
          pattern=".*\S.*"
          maxLength={200}
          autoComplete="off"
          defaultValue={item?.name}
          className={FIELD}
        />
      </label>
      <label className="block space-y-1.5">
        <span className="block">{texts.address}</span>
        <input
          name="url"
          type="url"
          maxLength={2000}
          autoComplete="off"
          placeholder="https://"
          defaultValue={item?.url}
          className={FIELD}
        />
      </label>
      <label className="block space-y-1.5">
        <span className="block">{texts.login}</span>
        <input
          name="login"
          maxLength={500}
          autoComplete="off"
          autoCapitalize="none"
          spellCheck={false}
          defaultValue={item?.login}
          className={FIELD}
        />
      </label>
      <div className="space-y-1.5">
        <label className="block space-y-1.5">
          <span className="block">{texts.password}</span>
          <input
            type={isVisible ? "text" : "password"}
            maxLength={1000}
            autoComplete="off"
            autoCapitalize="none"
            spellCheck={false}
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            className={`${FIELD} ${isVisible ? "font-mono" : ""}`}
          />
        </label>
        <div className="flex flex-wrap items-center gap-x-1 gap-y-2">
          <button
            type="button"
            onClick={() => setIsVisible(!isVisible)}
            title={describeKeys("⌥V")}
            className={QUIET_BUTTON}
          >
            {isVisible ? texts.hide : texts.show}
          </button>
          <button
            type="button"
            onClick={() => generate(length)}
            title={describeKeys("⌥G")}
            className={QUIET_BUTTON}
          >
            {texts.generate}
          </button>
          <div role="group" aria-label={texts.length} className="flex gap-1">
            {LENGTHS.map((option, index) => (
              <button
                key={option}
                type="button"
                aria-pressed={option === length}
                onClick={() => generate(option)}
                title={describeKeys(`⌥${index + 1}`)}
                className={`h-control min-w-10 rounded-control border px-2 outline-none focus-visible:ring-3 focus-visible:ring-foreground/30 pointer-coarse:h-touch ${option === length ? "border-foreground bg-foreground text-background" : "border-field hover:bg-hover"}`}
              >
                {option}
              </button>
            ))}
          </div>
        </div>
      </div>
      <label className="block space-y-1.5">
        <span className="block">{texts.notes}</span>
        <textarea
          name="notes"
          rows={3}
          maxLength={5000}
          autoComplete="off"
          defaultValue={item?.notes}
          className={TEXT_AREA}
        />
      </label>
    </Dialog>
  );
}
