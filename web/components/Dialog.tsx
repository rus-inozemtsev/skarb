/**
 * @see https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/dialog
 * @see https://react.dev/reference/react/useActionState
 */
"use client";

import {
  type ReactNode,
  startTransition,
  useActionState,
  useEffect,
  useRef,
} from "react";
import { DialogTitle } from "@/components/DialogTitle";
import { errorText } from "@/lib/errors";
import type { VaultMessages } from "@/lib/messages";
import { ACTION_BUTTON, DIALOG, QUIET_BUTTON } from "@/lib/styles";

/** Properties of the dialog. */
interface DialogProps {
  title: string;
  texts: VaultMessages;
  onSubmit: (data: FormData) => Promise<void>;
  onClose: () => void;
  children: ReactNode;
}

/** Modal form that closes after a successful submission and shows an error otherwise. */
export function Dialog({
  title,
  texts,
  onSubmit,
  onClose,
  children,
}: DialogProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const [error, submit, isPending] = useActionState<string | null, FormData>(
    async (_previous, data) => {
      try {
        await onSubmit(data);
        ref.current?.close();
        return null;
      } catch (cause) {
        return errorText(texts, cause);
      }
    },
    null,
  );

  useEffect(() => {
    const dialog = ref.current;
    dialog?.showModal();
    return () => dialog?.close();
  }, []);

  return (
    <dialog ref={ref} onClose={onClose} aria-label={title} className={DIALOG}>
      <form
        className="flex flex-col gap-4"
        onKeyDown={(event) => {
          if (event.key === "Enter" && (event.metaKey || event.ctrlKey)) {
            event.preventDefault();
            event.currentTarget.requestSubmit();
          }
        }}
        onSubmit={(event) => {
          event.preventDefault();
          const data = new FormData(event.currentTarget);
          startTransition(() => submit(data));
        }}
      >
        <DialogTitle
          backLabel={texts.cancel}
          onBack={() => ref.current?.close()}
        >
          {title}
        </DialogTitle>
        {children}
        {error && (
          <p role="alert" className="text-danger">
            {error}
          </p>
        )}
        <div className="mt-2 flex items-center gap-3">
          <button type="submit" disabled={isPending} className={ACTION_BUTTON}>
            {texts.save}
          </button>
          <button
            type="button"
            onClick={() => ref.current?.close()}
            className={QUIET_BUTTON}
          >
            {texts.cancel}
          </button>
        </div>
      </form>
    </dialog>
  );
}
