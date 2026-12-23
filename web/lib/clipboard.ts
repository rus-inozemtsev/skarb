/**
 * @see https://developer.mozilla.org/en-US/docs/Web/API/Clipboard/writeText
 */

/** Time after which a copied secret is removed, in milliseconds. */
const CLEAR_DELAY = 30_000;

let timer: ReturnType<typeof setTimeout> | undefined;

/** Clears the clipboard now, or when the page receives the focus. */
function clear() {
  if (document.hasFocus()) {
    void navigator.clipboard.writeText("");
  } else {
    window.addEventListener("focus", clear, { once: true });
  }
}

/** Cancels the planned removal of a secret. */
function cancel() {
  clearTimeout(timer);
  window.removeEventListener("focus", clear);
}

/** Copies text that is not secret. */
export async function copyText(text: string): Promise<void> {
  await navigator.clipboard.writeText(text);
  cancel();
}

/** Copies a secret and removes it from the clipboard after a delay. */
export async function copySecret(text: string): Promise<void> {
  await copyText(text);
  timer = setTimeout(clear, CLEAR_DELAY);
}
