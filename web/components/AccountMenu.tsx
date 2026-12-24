/**
 * @see https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/details
 * @see https://react.dev/reference/react/useEffect
 */
"use client";

import { type ReactNode, useEffect, useRef } from "react";
import { useVault } from "@/components/VaultProvider";
import { initials } from "@/lib/initials";
import { QUIET_BUTTON } from "@/lib/styles";

/** Name of the signed-in user that opens a menu. It is hidden while the user is unknown. */
export function AccountMenu({ children }: { children: ReactNode }) {
  const { texts, account } = useVault();
  const name = account?.name?.trim() || account?.email || texts.account;
  const ref = useRef<HTMLDetailsElement>(null);

  useEffect(() => {
    const close = (event: Event) => {
      const isInside =
        event.type === "pointerdown" &&
        ref.current?.contains(event.target as Node);
      const isOtherKey =
        event instanceof KeyboardEvent && event.key !== "Escape";
      if (ref.current && !isInside && !isOtherKey) {
        ref.current.open = false;
      }
    };
    document.addEventListener("pointerdown", close);
    document.addEventListener("keydown", close);
    return () => {
      document.removeEventListener("pointerdown", close);
      document.removeEventListener("keydown", close);
    };
  }, []);

  if (!account) {
    return null;
  }
  return (
    <details ref={ref} className="relative text-sm">
      <summary
        tabIndex={0}
        title={name}
        className={`max-w-56 list-none px-1 max-sm:-mr-1 [&::-webkit-details-marker]:hidden ${QUIET_BUTTON}`}
      >
        <span aria-hidden="true" className="ui-avatar ui-avatar-own">
          {initials(account?.name, account?.email)}
        </span>
        <span className="truncate max-sm:sr-only">{name}</span>
      </summary>
      <div className="ui-menu absolute right-0 z-20 mt-1 w-max min-w-48">
        {children}
      </div>
    </details>
  );
}
