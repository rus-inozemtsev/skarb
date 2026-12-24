/**
 * @see https://react.dev/reference/react/createContext
 * @see https://developer.mozilla.org/en-US/docs/Web/API/StorageManager/persist
 */
"use client";

import {
  createContext,
  type ReactNode,
  use,
  useEffect,
  useEffectEvent,
  useState,
} from "react";
import type { Locale } from "@/lib/locales";
import type { VaultMessages } from "@/lib/messages";
import type { Account, Session, Store, Vault } from "@/lib/types";
import { type SyncState, useSync } from "@/lib/use-sync";
import { clearStore, openStore, readStore, subscribe } from "@/lib/vault-store";

/** State of the vault and its actions. */
interface VaultContext {
  locale: Locale;
  texts: VaultMessages;
  account: Account | undefined;
  vault: Vault | null;
  /** Copy of the vault on this device. It is null until the page has read it. */
  store: Store | null;
  /** Key of the open vault. A locked vault has none. */
  key: CryptoKey | null;
  /** Whether the page has read the copy of the vault or failed to do it. */
  isReady: boolean;
  /** Whether the server has confirmed the account of the user. */
  isConfirmed: boolean;
  sync: SyncState;
  /** Runs an exchange with the account and waits for its end. */
  requestSync: () => Promise<void>;
  open: (vault: Vault, key: CryptoKey) => void;
  lock: () => void;
  /** Saves a new vault, or the same vault with another master password. */
  replace: (vault: Vault, key: CryptoKey) => Promise<void>;
}

const Context = createContext<VaultContext | null>(null);

/** Key of the open vault and the encrypted keys that it belongs to. */
interface OpenKey {
  key: CryptoKey;
  wrappedKeys: string[];
}

/** Properties of the provider. */
interface VaultProviderProps {
  locale: Locale;
  texts: VaultMessages;
  /** Account and vault from the server. Without them the page uses the copy on this device. */
  session?: Session;
  children: ReactNode;
}

/** Key of a local storage record of version 0.5.3 and older. */
const OLD_VISITOR_KEY = "signed-in";

/** Asks the browser not to delete the copy of the vault when the disk is full. */
function keepData() {
  navigator.storage?.persist?.().catch(() => false);
}

/** Returns the state of the vault. */
export function useVault(): VaultContext {
  const context = use(Context);
  if (!context) {
    throw new Error("The component is outside of VaultProvider");
  }
  return context;
}

/**
 * Keeps the state of the vault for the header and the page.
 *
 * - deletes the record of an older version about the visitor
 * - reads the copy of the vault on this device and updates it with the data from the server
 * - follows the changes of the copy in all tabs
 * - locks the vault when its encrypted key changes
 * - synchronizes the open vault
 */
export function VaultProvider({
  locale,
  texts,
  session,
  children,
}: VaultProviderProps) {
  const [store, setStore] = useState<Store | null>(null);
  const [isReady, setIsReady] = useState(false);
  const [opened, setOpened] = useState<OpenKey | null>(null);
  const key = opened?.key ?? null;
  const { state: sync, request: requestSync } = useSync(store, store && key);

  const onStore = useEffectEvent((next: Store | null) => {
    if (!next) {
      if (store) {
        window.location.reload();
      }
      return;
    }
    setStore(next);
    setOpened((current) =>
      current?.wrappedKeys.includes(next.vault.wrappedKey) ? current : null,
    );
  });
  const prepare = useEffectEvent(async () => {
    localStorage.removeItem(OLD_VISITOR_KEY);
    if (session?.vault) {
      await openStore({ account: session.account, vault: session.vault });
    } else if (session) {
      await clearStore();
    } else {
      setStore(await readStore());
    }
  });
  useEffect(() => {
    const unsubscribe = subscribe((next) => onStore(next));
    prepare()
      .catch((error) => console.error("The vault was not read", error))
      .finally(() => setIsReady(true));
    return unsubscribe;
  }, []);

  const account = store?.account ?? session?.account;

  const open = (vault: Vault, next: CryptoKey) => {
    setOpened({ key: next, wrappedKeys: [vault.wrappedKey] });
    keepData();
  };

  const replace = async (vault: Vault, next: CryptoKey) => {
    keepData();
    const previous = opened?.wrappedKeys ?? [];
    setOpened({ key: next, wrappedKeys: [...previous, vault.wrappedKey] });
    if (account) {
      await openStore({ account, vault });
    }
  };

  return (
    <Context
      value={{
        locale,
        texts,
        account,
        vault: store?.vault ?? session?.vault ?? null,
        store,
        key,
        isReady,
        isConfirmed: session !== undefined,
        sync,
        requestSync,
        open,
        lock: () => setOpened(null),
        replace,
      }}
    >
      {children}
    </Context>
  );
}
