"use client";

import { useVault } from "@/components/VaultProvider";
import { describeKeys } from "@/lib/keys";
import { useShortcuts } from "@/lib/shortcuts";
import { QUIET_BUTTON } from "@/lib/styles";

/** Button in the header that locks the open vault. */
export function LockButton() {
  const { texts, key, lock } = useVault();
  useShortcuts(key ? { KeyL: lock } : {});
  return (
    key && (
      <button
        type="button"
        onClick={lock}
        title={describeKeys("⌥L")}
        className={`max-md:hidden ${QUIET_BUTTON}`}
      >
        {texts.lock}
      </button>
    )
  );
}
