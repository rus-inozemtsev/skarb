"use client";

import { CreateVault } from "@/components/CreateVault";
import { Entries } from "@/components/Entries";
import { UnlockVault } from "@/components/UnlockVault";
import { useVault } from "@/components/VaultProvider";
import { ACTION_BUTTON } from "@/lib/styles";

/** Vault of the user: its creation, the locked vault or the entries. */
export function VaultContent() {
  const { texts, vault, store, key, isReady, isConfirmed } = useVault();
  if (vault && !key) {
    return <UnlockVault />;
  }
  if (store && key) {
    return <Entries store={store} vaultKey={key} />;
  }
  if (!vault && isConfirmed) {
    return <CreateVault />;
  }
  if (!isReady) {
    return <p className="text-muted">{texts.working}</p>;
  }
  return (
    <div className="mx-auto flex max-w-sm flex-col items-start gap-4">
      <h1 className="text-2xl">{vault ? texts.failed : texts.offlineTitle}</h1>
      {!vault && <p>{texts.noCopy}</p>}
      <button
        type="button"
        onClick={() => window.location.reload()}
        className={`mt-2 ${ACTION_BUTTON}`}
      >
        {texts.retry}
      </button>
    </div>
  );
}
