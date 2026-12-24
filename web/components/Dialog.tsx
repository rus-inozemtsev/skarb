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
import {
  ACTION_BUTTON,
  DANGER_BUTTON,
  DIALOG,
  QUIET_BUTTON,
} from "@/lib/styles";

/** Properties of the dialog. */
interface DialogProps {
  title: string;
  texts: VaultMessages;
  /** Name of the main button. */
  action?: string;
  /** Paints the main button as a deletion and focuses the button that closes the window. */
  isDangerous?: boolean;
  onSubmit: (data: FormData) => Promise<void>;
  onClose: () => void;
  children: ReactNode;
}

/** Modal form that closes after a successful submission and shows an error otherwise. */
export function Dialog({
  title,
  texts,
  action = texts.save,
  isDangerous = false,
  onSubmit,
  onClose,
  children,
}: DialogProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const cancel = useRef<HTMLButtonElement>(null);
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
    if (isDangerous) {
      cancel.current?.focus();
    }
    return () => dialog?.close();
  }, [isDangerous]);

  return (
    <dialog ref={ref} onClose={onClose} aria-label={title} className={DIALOG}>
      <form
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
        <div className="flex flex-col gap-4">
          {children}
          {error && (
            <p role="alert" className="ui-error">
              {error}
            </p>
          )}
        </div>
        <div className="ui-dialog-buttons">
          <button
            type="submit"
            disabled={isPending}
            className={isDangerous ? DANGER_BUTTON : ACTION_BUTTON}
          >
            {action}
          </button>
          <button
            ref={cancel}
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
