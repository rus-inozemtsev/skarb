/** Languages of the website with the paths of their pages. */
export const LOCALES = { en: "/", be: "/be", ru: "/ru" } as const;

/** Language of the website. */
export type Locale = keyof typeof LOCALES;

/** Paths of the page about the product. Unlike the home page, it is the same for signed-in users. */
export const ABOUT_PATHS = {
  en: "/about",
  be: "/be/about",
  ru: "/ru/about",
} as const satisfies Record<Locale, string>;

/** Adds the prefix of a language to the path of a page. */
export function localPath(locale: Locale, path: string): string {
  return `${LOCALES[locale].replace(/\/$/, "")}${path}`;
}
