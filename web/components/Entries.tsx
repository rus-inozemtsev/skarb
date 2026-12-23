"use client";

import { type KeyboardEvent, useEffect, useRef, useState } from "react";
import { EntryDialog } from "@/components/EntryDialog";
import { EntryRow } from "@/components/EntryRow";
import { FilesDialog } from "@/components/FilesDialog";
import { ShortcutHints } from "@/components/ShortcutHints";
import { copySecret, copyText } from "@/lib/clipboard";
import { getDroppedFiles, saveFile } from "@/lib/files";
import { errorText, type VaultMessages } from "@/lib/messages";
import { useShortcuts } from "@/lib/shortcuts";
import { FIELD, PRIMARY_BUTTON } from "@/lib/styles";
import type { Item } from "@/lib/types";
import { useAutoLock } from "@/lib/use-auto-lock";
import { useFileDrop } from "@/lib/use-file-drop";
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
  const {
    items,
    files,
    damaged,
    isLoading,
    hasFailed,
    save,
    remove,
    attach,
    detach,
  } = useEntries(vaultKey);
  const [query, setQuery] = useState("");
  const [form, setForm] = useState<{ item?: Item } | null>(null);
  const [openItem, setOpenItem] = useState<Item | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [dropError, setDropError] = useState<string | null>(null);
  const [notice, setNotice] = useState<Notice | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const search = useRef<HTMLInputElement>(null);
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
  const selected = found.find(({ id }) => id === selectedId) ?? found.at(0);

  const add = () => setForm({});
  const copyLogin = (item: Item) =>
    run(() => copyText(item.login), texts.copied);
  const copyPassword = (item: Item) =>
    run(() => copySecret(item.password), texts.clearing);
  const removeEntry = (item: Item) => {
    if (window.confirm(`${item.name}. ${texts.deleteEntry}`)) {
      void run(() => remove(item.id));
      search.current?.focus();
    }
  };

  /** Adds files to an entry one after another. */
  const attachAll = async (itemId: string, chosen: File[]) => {
    for (const file of chosen) {
      await attach(itemId, file);
    }
  };

  /** Opens the files of an entry and adds the dropped files to them. */
  const attachDropped = async (itemId: string, event: DragEvent) => {
    const item = items.find(({ id }) => id === itemId);
    if (!item || form || isUploading) {
      return;
    }
    setOpenItem(item);
    setIsUploading(true);
    setDropError(null);
    try {
      await attachAll(itemId, getDroppedFiles(event));
    } catch (error) {
      setDropError(errorText(texts, error));
    }
    setIsUploading(false);
  };
  const targetId = useFileDrop(attachDropped);

  /** Selects the next or the previous entry. */
  const move = (step: number) => {
    const index = found.findIndex((item) => item === selected) + step;
    setSelectedId(
      found.at(Math.max(0, Math.min(index, found.length - 1)))?.id ?? null,
    );
  };

  /** Handles the keys of the search that select an entry and run its actions. */
  const onSearchKey = (event: KeyboardEvent) => {
    if (event.nativeEvent.isComposing) {
      return;
    }
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      move(event.key === "ArrowDown" ? 1 : -1);
    } else if (event.key === "Enter" && selected) {
      event.preventDefault();
      if (event.metaKey || event.ctrlKey) {
        setForm({ item: selected });
      } else if (event.shiftKey) {
        if (selected.login) {
          void copyLogin(selected);
        }
      } else if (selected.password) {
        void copyPassword(selected);
      }
    }
  };

  useShortcuts(
    form || openItem || isLoading || hasFailed
      ? {}
      : {
          KeyN: add,
          KeyF: () => selected && setOpenItem(selected),
          KeyD: () => selected && removeEntry(selected),
        },
  );

  useEffect(() => {
    const focusSearch = (event: globalThis.KeyboardEvent) => {
      const isTyping =
        event.target instanceof HTMLElement &&
        event.target.closest("input, textarea, dialog");
      if (event.key === "/" && !isTyping) {
        event.preventDefault();
        search.current?.focus();
      }
    };
    window.addEventListener("keydown", focusSearch);
    return () => window.removeEventListener("keydown", focusSearch);
  }, []);

  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-3xl">{texts.all}</h1>
      <div className="flex gap-3">
        <input
          ref={search}
          type="search"
          autoFocus
          onKeyDown={onSearchKey}
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder={texts.search}
          aria-label={texts.search}
          className={FIELD}
        />
        <button
          type="button"
          disabled={isLoading || hasFailed}
          onClick={add}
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
              isSelected={item === selected}
              onCopyLogin={() => copyLogin(item)}
              onCopyPassword={() => copyPassword(item)}
              isTarget={!openItem && item.id === targetId}
              fileCount={
                files.filter(({ itemId }) => itemId === item.id).length
              }
              onOpenFiles={() => setOpenItem(item)}
              onEdit={() => setForm({ item })}
              onRemove={() => removeEntry(item)}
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
      {items.length > 0 && <ShortcutHints texts={texts} />}
      {form && (
        <EntryDialog
          texts={texts}
          item={form.item}
          onSave={(entry) => save(form.item, entry)}
          onClose={() => setForm(null)}
        />
      )}
      {openItem && (
        <FilesDialog
          texts={texts}
          item={openItem}
          files={files.filter(({ itemId }) => itemId === openItem.id)}
          isTarget={openItem.id === targetId}
          isUploading={isUploading}
          dropError={dropError}
          onAttach={(chosen) => attachAll(openItem.id, chosen)}
          onSave={(file) => saveFile(vaultKey, file)}
          onDetach={(file) => detach(file.id)}
          onClose={() => {
            setOpenItem(null);
            setDropError(null);
            search.current?.focus();
          }}
        />
      )}
    </div>
  );
}
