/**
 * @see https://developer.mozilla.org/en-US/docs/Web/API/Window/requestAnimationFrame
 */
import { useState } from "react";
import { errorText } from "@/lib/errors";
import type { VaultMessages } from "@/lib/messages";

/** Waits until the browser has drawn the current state of the page. */
function nextPaint(): Promise<void> {
  return new Promise((resolve) => {
    requestAnimationFrame(() => setTimeout(resolve));
  });
}

/**
 * Runs an action of a form and keeps its state.
 *
 * - marks the form as busy and lets the browser draw it
 * - runs the action
 * - keeps the text of the error if the action fails
 */
export function useTask(texts: VaultMessages) {
  const [error, setError] = useState<string | null>(null);
  const [isBusy, setIsBusy] = useState(false);
  const run = async (action: () => Promise<void>) => {
    setError(null);
    setIsBusy(true);
    await nextPaint();
    try {
      await action();
    } catch (cause) {
      setError(errorText(texts, cause));
    }
    setIsBusy(false);
  };
  return { error, setError, isBusy, run };
}
