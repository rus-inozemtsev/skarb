import { Icon, type IconName } from "@/components/Icon";
import { describeKeys } from "@/lib/keys";
import { QUIET_BUTTON } from "@/lib/styles";

/** Properties of the button. */
interface IconButtonProps {
  icon: IconName;
  /** Name of the action for the tooltip and for screen readers. */
  label: string;
  /** Shortcut of the action. */
  keys: string;
  /** Number next to the icon. Zero is not shown. */
  count?: number;
  onClick: () => void;
}

/** Button of an action that shows an icon. */
export function IconButton({
  icon,
  label,
  keys,
  count = 0,
  onClick,
}: IconButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      title={`${label} ${describeKeys(keys)}`}
      aria-label={count > 0 ? `${label} ${count}` : label}
      className={`${QUIET_BUTTON} ${count > 0 ? "" : "ui-button-icon"}`}
    >
      <Icon name={icon} />
      {count > 0 && <span className="-ml-1 tabular-nums">{count}</span>}
    </button>
  );
}
