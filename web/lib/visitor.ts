/**
 * @see https://nextjs.org/docs/app/guides/preventing-flash-before-hydration
 */

/** Key of the local storage record about a visitor who uses the vault in this browser. */
const SIGNED_IN_KEY = "signed-in";

/** Script that copies the record to an attribute of the document before the first paint. */
export const VISITOR_SCRIPT = `try{if(localStorage.getItem("${SIGNED_IN_KEY}")){document.documentElement.dataset.signedIn=""}}catch{}`;

/** Remembers that the visitor uses the vault in this browser. */
export function rememberVisitor() {
  localStorage.setItem(SIGNED_IN_KEY, "1");
}

/** Forgets the visitor after the sign-out. */
export function forgetVisitor() {
  localStorage.removeItem(SIGNED_IN_KEY);
}
