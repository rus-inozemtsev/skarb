import type { Locale } from "@/lib/locales";

/** Address of the latest version of the desktop app. */
export const DOWNLOAD_URL =
  "https://github.com/rus-inozemtsev/skarb-desktop/releases/latest/download/skarb_aarch64.dmg";

/** Address of the latest version of the extension for Chrome. */
export const EXTENSION_URL =
  "https://github.com/rus-inozemtsev/skarb-extension/releases/latest/download/skarb-extension-chrome.zip";

/** Address of the source code with the description of the encryption. */
export const SOURCE_URL = "https://github.com/rus-inozemtsev/skarb#encryption";

/** Addresses of the documentation in each language. */
export const DOCS_URLS: Record<Locale, string> = {
  en: "https://plotno.by/docs/skarb",
  be: "https://plotno.by/be/docs/skarb",
  ru: "https://plotno.by/ru/docs/skarb",
};
