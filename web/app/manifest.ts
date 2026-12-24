/**
 * @see https://nextjs.org/docs/app/api-reference/file-conventions/metadata/manifest
 * @see https://developer.mozilla.org/en-US/docs/Web/Progressive_web_apps/Manifest
 */
import type { MetadataRoute } from "next";
import icon192 from "@/images/app/icon-192.png";
import icon512 from "@/images/app/icon-512.png";
import maskable192 from "@/images/app/maskable-192.png";
import maskable512 from "@/images/app/maskable-512.png";
import screenNarrow from "@/images/app/screen-narrow.png";
import screenWide from "@/images/app/screen-wide.png";
import { APP_PATH } from "@/lib/locales";
import { messages } from "@/lib/messages";
import { THEME_COLOR } from "@/lib/metadata";
import { NEW_ENTRY_PARAMETER } from "@/lib/new-entry";

/** Describes a picture of the application. */
function describe({ src, width, height }: typeof icon192) {
  return { src, sizes: `${width}x${height}`, type: "image/png" };
}

export default function manifest(): MetadataRoute.Manifest {
  return {
    id: APP_PATH,
    start_url: APP_PATH,
    scope: "/",
    name: "Skarb",
    short_name: "Skarb",
    description: messages.en.description,
    lang: "en",
    display: "standalone",
    background_color: THEME_COLOR,
    theme_color: THEME_COLOR,
    icons: [
      ...[icon192, icon512].map(describe),
      ...[maskable192, maskable512].map((icon) => ({
        ...describe(icon),
        purpose: "maskable" as const,
      })),
    ],
    screenshots: [
      { ...describe(screenWide), form_factor: "wide" },
      { ...describe(screenNarrow), form_factor: "narrow" },
    ],
    shortcuts: [
      {
        name: messages.en.vault.addEntry,
        url: `${APP_PATH}?${NEW_ENTRY_PARAMETER}`,
      },
    ],
  };
}
