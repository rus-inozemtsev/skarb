/** Languages of the website with the paths of their pages. */
export const LOCALES = { en: "/", be: "/be", ru: "/ru" } as const;

/** Language of the website. */
export type Locale = keyof typeof LOCALES;

/** Path of the vault. */
export const APP_PATH = "/app";

/** Parameter of the address of the vault with the language of the page that led to it. */
export const LANGUAGE_PARAMETER = "lang";

/** Checks that a value is a language of the website. */
export function isLocale(value: unknown): value is Locale {
  return typeof value === "string" && Object.hasOwn(LOCALES, value);
}

/** Returns the address of the vault for a link from a page in one language. */
export function appPath(locale: Locale): string {
  return `${APP_PATH}?${LANGUAGE_PARAMETER}=${locale}`;
}

/** Adds the prefix of a language to the path of a page. */
export function localPath(locale: Locale, path: string): string {
  return `${LOCALES[locale].replace(/\/$/, "")}${path}`;
}
