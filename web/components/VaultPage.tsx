"use client";

import { useState } from "react";
import { AccountMenu } from "@/components/AccountMenu";
import { Brand } from "@/components/Brand";
import { CreateVault } from "@/components/CreateVault";
import { Entries } from "@/components/Entries";
import { LanguageSwitcher } from "@/components/LanguageSwitcher";
import { PasswordDialog } from "@/components/PasswordDialog";
import { UnlockVault } from "@/components/UnlockVault";
import { send } from "@/lib/api";
import type { Locale } from "@/lib/locales";
import { messages } from "@/lib/messages";
import { useShortcuts } from "@/lib/shortcuts";
import { TEXT_BUTTON } from "@/lib/styles";
import type { Account, Vault } from "@/lib/types";

/** Properties of the vault page. */
interface VaultPageProps {
  locale: Locale;
  account: Account;
  initialVault: Vault | null;
  accountUrl: string;
}

/** Vault of the user: its creation, the locked vault or the entries. */
export function VaultPage({
  locale,
  account,
  initialVault,
  accountUrl,
}: VaultPageProps) {
  const texts = messages[locale].vault;
  const [vault, setVault] = useState(initialVault);
  const [key, setKey] = useState<CryptoKey | null>(null);
  const [isChanging, setIsChanging] = useState(false);

  /** Forgets the key and closes the forms. */
  const lock = () => {
    setKey(null);
    setIsChanging(false);
  };

  useShortcuts(key ? { KeyL: lock } : {});

  const signOut = async () => {
    lock();
    await send("POST", "/api/sign-out").catch(() => null);
    window.location.reload();
  };

  return (
    <div className="mx-auto w-full max-w-3xl px-6 py-6">
      <header className="flex flex-wrap items-center gap-x-6 gap-y-2">
        <span className="mr-auto">
          <Brand locale={locale} />
        </span>
        <LanguageSwitcher current={locale} label={messages[locale].languages} />
        <div className="ml-auto flex items-center gap-6">
          {key && (
            <button type="button" onClick={lock} className={TEXT_BUTTON}>
              {texts.lock}
            </button>
          )}
          <AccountMenu
            account={account}
            accountUrl={accountUrl}
            texts={texts}
            onChangePassword={key ? () => setIsChanging(true) : undefined}
            onSignOut={signOut}
          />
        </div>
      </header>
      <main className="py-12">
        {!vault ? (
          <CreateVault
            texts={texts}
            onCreate={(created) => {
              setVault(created.vault);
              setKey(created.key);
            }}
          />
        ) : !key ? (
          <UnlockVault
            texts={texts}
            vault={vault}
            onUnlock={setKey}
            onDelete={() => setVault(null)}
          />
        ) : (
          <Entries texts={texts} vaultKey={key} onLock={lock} />
        )}
      </main>
      {vault && key && isChanging && (
        <PasswordDialog
          texts={texts}
          vault={vault}
          onChange={setVault}
          onClose={() => setIsChanging(false)}
        />
      )}
    </div>
  );
}
