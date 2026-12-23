"use client";

import { useState } from "react";
import { EntryDialog } from "@/components/EntryDialog";
import { EntryRow } from "@/components/EntryRow";
import { copySecret, copyText } from "@/lib/clipboard";
import { errorText, type VaultMessages } from "@/lib/messages";
import { FIELD, PRIMARY_BUTTON } from "@/lib/styles";
import type { Item } from "@/lib/types";
import { useAutoLock } from "@/lib/use-auto-lock";
import { useEntries } from "@/lib/use-entries";

/** Properties of the list of entries. */
interface EntriesProps {
  texts: VaultMessages;
  vaultKey: CryptoKey;
  onLock: () => void;
}

/** Message under the search. */
interface Notice {
  text: string;
  isError: boolean;
}

/**
 * Selects the entries that match a search and sorts them by name.
 *
 * - splits the query into words
 * - requires each word in the name, the address or the login
 */
function findEntries(items: Item[], query: string): Item[] {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  return items
    .filter(({ name, url, login }) => {
      const text = `${name} ${url} ${login}`.toLowerCase();
      return words.every((word) => text.includes(word));
    })
    .sort((a, b) => a.name.localeCompare(b.name));
}

/** Entries of the open vault with the search. */
export function Entries({ texts, vaultKey, onLock }: EntriesProps) {
  const { items, damaged, isLoading, hasFailed, save, remove } =
    useEntries(vaultKey);
  const [query, setQuery] = useState("");
  const [form, setForm] = useState<{ item?: Item } | null>(null);
  const [notice, setNotice] = useState<Notice | null>(null);
  useAutoLock(onLock);

  /** Runs an action with an entry and shows its result. */
  const run = async (action: () => Promise<void>, done?: string) => {
    try {
      await action();
      setNotice(done ? { text: done, isError: false } : null);
    } catch (error) {
      setNotice({ text: errorText(texts, error), isError: true });
    }
  };

  const found = findEntries(items, query);
  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-3xl">{texts.all}</h1>
      <div className="flex gap-3">
        <input
          type="search"
          autoFocus
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder={texts.search}
          aria-label={texts.search}
          className={FIELD}
        />
        <button
          type="button"
          disabled={isLoading || hasFailed}
          onClick={() => setForm({})}
          className={PRIMARY_BUTTON}
        >
          {texts.add}
        </button>
      </div>
      {damaged > 0 && (
        <p role="alert" className="text-danger">
          {texts.unreadable} {damaged}
        </p>
      )}
      <p
        role="status"
        className={
          notice?.isError || hasFailed
            ? "text-danger"
            : "text-muted empty:hidden"
        }
      >
        {hasFailed ? texts.failed : notice?.text}
      </p>
      {found.length > 0 ? (
        <ul className="border-t border-line">
          {found.map((item) => (
            <EntryRow
              key={item.id}
              item={item}
              texts={texts}
              onCopyLogin={() => run(() => copyText(item.login), texts.copied)}
              onCopyPassword={() =>
                run(() => copySecret(item.password), texts.clearing)
              }
              onEdit={() => setForm({ item })}
              onRemove={() => {
                if (window.confirm(texts.deleteEntry)) {
                  void run(() => remove(item.id));
                }
              }}
            />
          ))}
        </ul>
      ) : (
        !hasFailed && (
          <p className="text-muted">
            {isLoading ? texts.working : query ? texts.notFound : texts.empty}
          </p>
        )
      )}
      {form && (
        <EntryDialog
          texts={texts}
          item={form.item}
          onSave={(entry) => save(form.item, entry)}
          onClose={() => setForm(null)}
        />
      )}
    </div>
  );
}
