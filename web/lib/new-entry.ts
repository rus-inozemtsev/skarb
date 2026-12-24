/**
 * @see https://developer.mozilla.org/en-US/docs/Web/API/History/replaceState
 */

/** Parameter of the address that opens the form with a new entry. */
export const NEW_ENTRY_PARAMETER = "new";

/**
 * Checks whether the address asks for a new entry.
 *
 * - removes the parameter, so that the form opens once
 */
export function takeNewEntry(): boolean {
  const url = new URL(window.location.href);
  if (!url.searchParams.has(NEW_ENTRY_PARAMETER)) {
    return false;
  }
  url.searchParams.delete(NEW_ENTRY_PARAMETER);
  window.history.replaceState(window.history.state, "", url);
  return true;
}
