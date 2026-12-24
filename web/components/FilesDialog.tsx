/**
 * @see https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/dialog
 * @see https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/input/file
 */
"use client";

import { useEffect, useRef, useState } from "react";
import { formatSize } from "@/lib/files";
import { errorText, type VaultMessages } from "@/lib/messages";
import { DROP_TARGET, PRIMARY_BUTTON, TEXT_BUTTON } from "@/lib/styles";
import type { AttachedFile, Item } from "@/lib/types";

/** Properties of the window with the files of an entry. */
interface FilesDialogProps {
  texts: VaultMessages;
  item: Item;
  files: AttachedFile[];
  /** Whether files are dragged over the window. */
  isTarget: boolean;
  /** Whether dropped files are being uploaded. */
  isUploading: boolean;
  /** Text of the error of the dropped files. */
  dropError: string | null;
  onAttach: (files: File[]) => Promise<void>;
  onSave: (file: AttachedFile) => Promise<void>;
  onDetach: (file: AttachedFile) => Promise<void>;
  onClose: () => void;
}

/** Window that shows, adds, saves and deletes the files of an entry. */
export function FilesDialog({
  texts,
  item,
  files,
  isTarget,
  isUploading,
  dropError,
  onAttach,
  onSave,
  onDetach,
  onClose,
}: FilesDialogProps) {
  const dialog = useRef<HTMLDialogElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const attachButton = useRef<HTMLButtonElement>(null);
  const [isRunning, setIsRunning] = useState(false);
  const isPending = isRunning || isUploading;
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const element = dialog.current;
    element?.showModal();
    return () => element?.close();
  }, []);

  /** Runs an action unless another one is running, and shows its error. */
  const run = async (action: () => Promise<void>) => {
    if (isPending) {
      return;
    }
    setIsRunning(true);
    setError(null);
    try {
      await action();
    } catch (cause) {
      setError(errorText(texts, cause));
    }
    setIsRunning(false);
  };

  const detach = (file: AttachedFile) => {
    if (window.confirm(`${file.name}. ${texts.deleteFile}`)) {
      void run(() => onDetach(file));
      attachButton.current?.focus();
    }
  };

  return (
    <dialog
      ref={dialog}
      onClose={onClose}
      aria-labelledby="files-title"
      data-drop-entry={item.id}
      className={`m-auto w-full max-w-md rounded-2xl border border-line bg-surface p-6 text-foreground backdrop:bg-black/70 ${isTarget ? DROP_TARGET : ""}`}
    >
      <div className="flex flex-col gap-5">
        <h2 id="files-title" className="text-2xl wrap-anywhere">
          {texts.files}: {item.name}
        </h2>
        {files.length > 0 ? (
          <ul className="border-t border-line">
            {files.map((file) => (
              <li
                key={file.id}
                className="flex flex-wrap items-baseline gap-x-5 gap-y-1 border-b border-line py-3"
              >
                <p className="mr-auto min-w-0 wrap-anywhere">
                  {file.name}{" "}
                  <span className="text-base text-muted">
                    {formatSize(file.size)}
                  </span>
                </p>
                <button
                  type="button"
                  onClick={() => run(() => onSave(file))}
                  className={TEXT_BUTTON}
                >
                  {texts.download}
                </button>
                <button
                  type="button"
                  onClick={() => detach(file)}
                  className={`text-muted ${TEXT_BUTTON}`}
                >
                  {texts.remove}
                </button>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-muted">{texts.filesLead}</p>
        )}
        <p role="status" className="text-muted empty:hidden">
          {isPending && texts.working}
        </p>
        {(error ?? dropError) && (
          <p role="alert" className="text-danger">
            {error ?? dropError}
          </p>
        )}
        <input
          ref={input}
          type="file"
          multiple
          hidden
          onChange={(event) => {
            const chosen = Array.from(event.target.files ?? []);
            void run(() => onAttach(chosen));
            event.target.value = "";
          }}
        />
        <div className="flex items-center gap-5">
          <button
            ref={attachButton}
            type="button"
            autoFocus
            aria-disabled={isPending}
            onClick={() => !isPending && input.current?.click()}
            className={PRIMARY_BUTTON}
          >
            {texts.attach}
          </button>
          <button
            type="button"
            onClick={() => dialog.current?.close()}
            className={TEXT_BUTTON}
          >
            {texts.close}
          </button>
        </div>
      </div>
    </dialog>
  );
}
