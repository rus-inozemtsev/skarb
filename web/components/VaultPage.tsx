/**
 * @see https://react.dev/reference/react-dom/flushSync
 */
"use client";

import { useState } from "react";
import { flushSync } from "react-dom";
import { AccountMenu } from "@/components/AccountMenu";
import { Brand } from "@/components/Brand";
import { CreateVault } from "@/components/CreateVault";
import { Entries } from "@/components/Entries";
import { PasswordDialog } from "@/components/PasswordDialog";
import { UnlockVault } from "@/components/UnlockVault";
import { describeKeys } from "@/lib/keys";
import { DOWNLOAD_URL } from "@/lib/links";
import type { Locale } from "@/lib/locales";
import { messages } from "@/lib/messages";
import { useShortcuts } from "@/lib/shortcuts";
import { QUIET_BUTTON } from "@/lib/styles";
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

  return (
    <div className="mx-auto flex min-h-svh w-full max-w-page flex-col p-gutter text-sm">
      <header className="flex h-10 items-center gap-1 sm:gap-3">
        <span className="mr-auto">
          <Brand locale={locale} />
        </span>
        {key && (
          <button
            type="button"
            onClick={lock}
            title={describeKeys("⌥L")}
            className={QUIET_BUTTON}
          >
            {texts.lock}
          </button>
        )}
        <a
          href={DOWNLOAD_URL}
          className="border-b border-foreground/25 outline-none hover:border-foreground focus-visible:ring-3 focus-visible:ring-foreground/30 max-sm:hidden"
        >
          {messages[locale].download}
        </a>
        <AccountMenu
          locale={locale}
          account={account}
          accountUrl={accountUrl}
          onChangePassword={key ? () => setIsChanging(true) : undefined}
          onSignOut={() => flushSync(lock)}
        />
      </header>
      <main className="mx-auto w-full max-w-text flex-1 py-10">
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
