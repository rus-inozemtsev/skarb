"use client";

import { useEffect, useEffectEvent, useRef, useState } from "react";
import { EntryDialog } from "@/components/EntryDialog";
import { EntryRow } from "@/components/EntryRow";
import { FilesDialog } from "@/components/FilesDialog";
import { ShortcutsDialog } from "@/components/ShortcutsDialog";
import { UndoNotice } from "@/components/UndoNotice";
import { copySecret, copyText } from "@/lib/clipboard";
import { getDroppedFiles, saveFile } from "@/lib/files";
import { describeKeys, isCommand } from "@/lib/keys";
import { errorText, type VaultMessages } from "@/lib/messages";
import { useShortcuts } from "@/lib/shortcuts";
import { ACTION_BUTTON, FIELD, KEY, QUIET_BUTTON } from "@/lib/styles";
import type { Item } from "@/lib/types";
import { useAutoLock } from "@/lib/use-auto-lock";
import { useFileDrop } from "@/lib/use-file-drop";
import { useEntries } from "@/lib/use-entries";
import { useUndo } from "@/lib/use-undo";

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
  const [isHelpOpen, setIsHelpOpen] = useState(false);
  const search = useRef<HTMLInputElement>(null);
  useAutoLock(onLock);

  const { canUndo, start, undo } = useUndo((error) =>
    setNotice({ text: errorText(texts, error), isError: true }),
  );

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
    setNotice(null);
    start(remove(item));
    search.current?.focus();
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

  const focusSearch = () => {
    search.current?.focus();
    search.current?.select();
  };
  const openHelp = () => setIsHelpOpen(true);
  const edit = () => selected && setForm({ item: selected });
  const openFiles = () => selected && setOpenItem(selected);
  const removeSelected = () => selected && removeEntry(selected);

  /** Clears the search, or takes the focus from it if it is empty. */
  const leaveSearch = () => (query ? setQuery("") : search.current?.blur());

  /**
   * Finds the action of a key.
   *
   * - undoes a deletion on the list and in the window with the files
   * - skips the keys pressed in the windows and in the menu
   * - finds an action with the main modifier of the platform
   * - finds an action that works in the search and on the list
   * - finds an action of a single key outside the search
   */
  const findAction = (event: KeyboardEvent): (() => unknown) | undefined => {
    const target = event.target instanceof Element ? event.target : null;
    const isSearching = target === search.current;
    const isTyping = isSearching && query !== "";
    const isMain = isCommand(event);
    if (isMain && !event.shiftKey && event.code === "KeyZ") {
      return canUndo && !isTyping && !form ? undo : undefined;
    }
    if (
      form ||
      openItem ||
      isHelpOpen ||
      isLoading ||
      hasFailed ||
      target?.closest("dialog, details")
    ) {
      return undefined;
    }
    if (isMain && !event.shiftKey) {
      const actions: Record<string, () => unknown> = {
        KeyK: focusSearch,
        KeyE: edit,
        KeyO: openFiles,
        Enter: edit,
        Slash: openHelp,
        ...(!isTyping && { Backspace: removeSelected }),
      };
      return actions[event.code];
    }
    if (isMain || event.altKey || event.ctrlKey || event.metaKey) {
      return undefined;
    }
    if (event.key === "?" && !isTyping) {
      return openHelp;
    }
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      return () => move(event.key === "ArrowDown" ? 1 : -1);
    }
    if (event.key === "Enter" && !target?.closest("a, button")) {
      if (event.shiftKey) {
        return () => selected?.login && copyLogin(selected);
      }
      return () => selected?.password && copyPassword(selected);
    }
    if (isSearching) {
      return event.key === "Escape" ? leaveSearch : undefined;
    }
    const actions: Record<string, () => unknown> = {
      KeyN: add,
      KeyE: edit,
      Backspace: removeSelected,
      Slash: focusSearch,
    };
    return event.shiftKey ? undefined : actions[event.code];
  };

  const onKeyDown = useEffectEvent((event: KeyboardEvent) => {
    const action = event.isComposing ? undefined : findAction(event);
    if (action) {
      event.preventDefault();
      if (!event.repeat || event.key.startsWith("Arrow")) {
        action();
      }
    }
  });
  useEffect(() => {
    const listener = (event: KeyboardEvent) => onKeyDown(event);
    window.addEventListener("keydown", listener);
    return () => window.removeEventListener("keydown", listener);
  }, []);

  useShortcuts(
    form || openItem || isHelpOpen || isLoading || hasFailed
      ? {}
      : { KeyN: add, KeyF: openFiles, KeyD: removeSelected },
  );

  const undoNotice = canUndo && <UndoNotice texts={texts} onUndo={undo} />;

  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-2xl">{texts.all}</h1>
      <div className="flex gap-2">
        <input
          ref={search}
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
          onClick={add}
          className={ACTION_BUTTON}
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
      <button
        type="button"
        onClick={openHelp}
        className={`-ml-2.5 self-start pointer-coarse:hidden ${QUIET_BUTTON}`}
      >
        {texts.keys}
        <kbd className={KEY}>{describeKeys("⌘/")}</kbd>
      </button>
      {!openItem && undoNotice}
      {isHelpOpen && (
        <ShortcutsDialog texts={texts} onClose={() => setIsHelpOpen(false)} />
      )}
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
          onDetach={(file) => start(detach(file))}
          undoNotice={undoNotice}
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
