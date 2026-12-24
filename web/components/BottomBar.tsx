"use client";

import { Icon, type IconName } from "@/components/Icon";
import { useVault } from "@/components/VaultProvider";
import { BAR_BUTTON } from "@/lib/styles";

/** Properties of the bar. */
interface BottomBarProps {
  onSearch: () => void;
  onAdd: () => void;
}

/** Bar with the main actions at the bottom of the screen of a phone. */
export function BottomBar({ onSearch, onAdd }: BottomBarProps) {
  const { texts, lock } = useVault();
  const actions: [IconName, string, () => void][] = [
    ["search", texts.search, onSearch],
    ["lock", texts.lock, lock],
  ];
  return (
    <div
      data-bottom-bar
      className="fixed inset-x-0 bottom-0 z-20 flex h-(--bottom-bar) items-start gap-2 border-t border-line bg-background px-[max(1rem,var(--safe-side))] pt-1.5 md:hidden"
    >
      {actions.map(([icon, label, action]) => (
        <button
          key={icon}
          type="button"
          onClick={action}
          className={`text-muted ${BAR_BUTTON}`}
        >
          <Icon name={icon} />
          {label}
        </button>
      ))}
      <button
        type="button"
        onClick={onAdd}
        className={`ml-auto bg-foreground font-semibold text-background ${BAR_BUTTON}`}
      >
        <Icon name="plus" />
        {texts.add}
      </button>
    </div>
  );
}
