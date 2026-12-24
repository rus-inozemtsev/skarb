import { MAX_HINT_LENGTH } from "@/lib/hint";
import type { VaultMessages } from "@/lib/messages";
import { FIELD } from "@/lib/styles";

/** Properties of the field with a hint. */
interface HintFieldProps {
  texts: VaultMessages;
  value: string;
  onChange: (value: string) => void;
}

/** Optional field for a hint of the master password with a warning that the hint is not secret. */
export function HintField({ texts, value, onChange }: HintFieldProps) {
  return (
    <div className="space-y-1.5">
      <label className="block space-y-1.5">
        <span className="block">{texts.hint}</span>
        <input
          autoComplete="off"
          aria-describedby="hint-warning"
          maxLength={MAX_HINT_LENGTH}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          className={FIELD}
        />
      </label>
      <p id="hint-warning" className="text-base text-muted">
        {texts.hintWarning}
      </p>
    </div>
  );
}
