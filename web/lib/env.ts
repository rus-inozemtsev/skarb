/**
 * @see https://nextjs.org/docs/app/guides/environment-variables
 */
import { APP_PATH, LOCALES, type Locale, localPath } from "@/lib/locales";

/**
 * Reads an address from the environment.
 *
 * - looks up the variable on every call
 * - throws an error if the variable is not set
 * - returns the parsed address
 */
function readUrl(name: string): URL {
  const value = process.env[name];
  if (!value) {
    throw new Error(`Environment variable ${name} is not set`);
  }
  return new URL(value);
}

/** Builds the address of a Skarb API endpoint. */
export function apiUrl(path: string): URL {
  return new URL(path, readUrl("SKARB_API_URL"));
}

/** Returns the public address of the website. */
export function publicUrl(): URL {
  return readUrl("PUBLIC_URL");
}

/** Returns the address of the account page in one language. */
export function accountUrl(locale: Locale): string {
  return new URL(LOCALES[locale], readUrl("AUTH_URL")).href;
}

/** Builds the address of the sign-in page in one language. It opens the vault after the sign-in. */
export function signInUrl(locale: Locale): string {
  const url = new URL(localPath(locale, "/sign-in"), readUrl("AUTH_URL"));
  url.searchParams.set("redirect", new URL(APP_PATH, publicUrl()).href);
  return url.href;
}
