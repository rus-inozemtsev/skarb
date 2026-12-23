/** Languages of the website with the paths of their pages. */
export const LOCALES = { en: "/", be: "/be", ru: "/ru" } as const;

/** Language of the website. */
export type Locale = keyof typeof LOCALES;
