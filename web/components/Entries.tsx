"use client";

import { useRef, useState } from "react";
import { BottomBar } from "@/components/BottomBar";
import { EntryDialog } from "@/components/EntryDialog";
import { EntryRow } from "@/components/EntryRow";
import { FilesDialog } from "@/components/FilesDialog";
import { ShortcutsDialog } from "@/components/ShortcutsDialog";
import { SyncStatus } from "@/components/SyncStatus";
import { UndoNotice } from "@/components/UndoNotice";
import { useVault } from "@/components/VaultProvider";
import { copySecret, copyText } from "@/lib/clipboard";
import { getDroppedFiles, saveFile } from "@/lib/files";
import { describeKeys } from "@/lib/keys";
import { errorText } from "@/lib/errors";
import { takeNewEntry } from "@/lib/new-entry";
import { ACTION_BUTTON, FIELD, KEY, QUIET_BUTTON } from "@/lib/styles";
import type { AttachedFile, Item, Store } from "@/lib/types";
import { useAutoLock } from "@/lib/use-auto-lock";
import { useFileDrop } from "@/lib/use-file-drop";
import { useEntries } from "@/lib/use-entries";
import { useEntryKeys } from "@/lib/use-entry-keys";
import { useUndo } from "@/lib/use-undo";

/** Properties of the list of entries. */
interface EntriesProps {
  store: Store;
  vaultKey: CryptoKey;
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

/** Checks that the main input device is a mouse or a touchpad. */
function hasPointer(): boolean {
  return window.matchMedia("(pointer: fine)").matches;
}

/** Entries of the open vault with the search. */
export function Entries({ store, vaultKey }: EntriesProps) {
  const { texts, lock, requestSync } = useVault();
  const {
    items,
    files,
    damaged,
    isLoading,
    save,
    remove,
    restore,
    attach,
    detach,
    reattach,
  } = useEntries(store, vaultKey, () => void requestSync());
  const [query, setQuery] = useState("");
  const [form, setForm] = useState<{ item?: Item } | null>(() =>
    takeNewEntry() ? {} : null,
  );
  const [openItem, setOpenItem] = useState<Item | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [dropError, setDropError] = useState<string | null>(null);
  const [notice, setNotice] = useState<Notice | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [isHelpOpen, setIsHelpOpen] = useState(false);
  const search = useRef<HTMLInputElement>(null);
  useAutoLock(lock);

  const { canUndo, offer, undo: undoLast } = useUndo();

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
    void run(() => remove(item.id));
    offer(() => restore(item.id));
    if (selectedId === item.id) {
      setSelectedId(null);
    }
    focusUnlessTouch();
  };
  const removeFile = (file: AttachedFile) => {
    void run(() => detach(file.id));
    offer(() => reattach(file.id));
  };
  const undo = () => run(undoLast);

  /** Returns the focus to the search. On a touch screen it would open the keyboard. */
  function focusUnlessTouch() {
    if (hasPointer()) {
      search.current?.focus();
    }
  }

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

  useEntryKeys({
    search,
    query,
    canUndo: canUndo && !form,
    isBlocked: Boolean(form || openItem || isHelpOpen || isLoading),
    onClearSearch: () => setQuery(""),
    onFocusSearch: focusSearch,
    onUndo: undo,
    onAdd: add,
    onEdit: edit,
    onOpenFiles: openFiles,
    onRemove: removeSelected,
    onHelp: openHelp,
    onMove: move,
    onCopyLogin: () => selected?.login && copyLogin(selected),
    onCopyPassword: () => selected?.password && copyPassword(selected),
  });

  const isEmpty = !isLoading && !query && found.length === 0;
  const undoNotice = canUndo && <UndoNotice texts={texts} onUndo={undo} />;

  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-2xl">{texts.all}</h1>
      <div className="flex gap-2">
        <input
          ref={search}
          type="search"
          autoFocus={hasPointer()}
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder={texts.search}
          aria-label={texts.search}
          className={FIELD}
        />
        {!isEmpty && (
          <button
            type="button"
            disabled={isLoading}
            onClick={add}
            className={`max-md:hidden ${ACTION_BUTTON}`}
          >
            {texts.add}
          </button>
        )}
      </div>
      {damaged > 0 && (
        <p role="alert" className="ui-error">
          {texts.unreadable} {damaged}
        </p>
      )}
      <p
        role="status"
        className={notice?.isError ? "text-danger" : "text-muted empty:hidden"}
      >
        {notice?.text}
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
        <div className="flex flex-col items-start gap-4">
          <p className="text-muted">
            {isLoading ? texts.working : query ? texts.notFound : texts.empty}
          </p>
          {isEmpty && (
            <button
              type="button"
              onClick={add}
              className={`max-md:hidden ${ACTION_BUTTON}`}
            >
              {texts.add}
              <kbd className={`pointer-coarse:hidden ${KEY}`}>N</kbd>
            </button>
          )}
        </div>
      )}
      <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
        <button
          type="button"
          onClick={openHelp}
          className={`-ml-3 pointer-coarse:hidden ${QUIET_BUTTON}`}
        >
          {texts.keys}
          <kbd className={KEY}>{describeKeys("⌘/")}</kbd>
        </button>
        <SyncStatus />
      </div>
      <BottomBar onSearch={focusSearch} onAdd={add} />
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
          onDetach={removeFile}
          undoNotice={undoNotice}
          onClose={() => {
            setOpenItem(null);
            setDropError(null);
            focusUnlessTouch();
          }}
        />
      )}
    </div>
  );
}
