/** Languages of the website with the paths of their pages. */
export const LOCALES = { en: "/", be: "/be", ru: "/ru" } as const;

/** Language of the website. */
export type Locale = keyof typeof LOCALES;

/** Adds the prefix of a language to the path of a page. */
export function localPath(locale: Locale, path: string): string {
  return `${LOCALES[locale].replace(/\/$/, "")}${path}`;
}
