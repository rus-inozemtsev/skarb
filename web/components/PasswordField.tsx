/**
 * @see https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/input/password
 */
import { FIELD } from "@/lib/styles";

/** Properties of the password field. */
interface PasswordFieldProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  minLength?: number;
  isFocused?: boolean;
}

/** Field for a master password. It has no name, so a native submission of the form does not include it. */
export function PasswordField({
  label,
  value,
  onChange,
  minLength,
  isFocused,
}: PasswordFieldProps) {
  return (
    <label className="block space-y-1.5">
      <span className="block">{label}</span>
      <input
        type="password"
        required
        autoComplete="off"
        autoFocus={isFocused}
        minLength={minLength}
        maxLength={1000}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className={FIELD}
      />
    </label>
  );
}
