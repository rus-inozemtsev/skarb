/**
 * @see https://nextjs.org/docs/app/api-reference/functions/generate-metadata
 * @see https://nextjs.org/docs/app/api-reference/functions/connection
 * @see https://nextjs.org/docs/app/getting-started/images#local-images
 */
import type { Metadata, Viewport } from "next";
import { connection } from "next/server";
import { publicUrl } from "@/lib/env";
import { isLegalSlug, LEGAL, legalPaths } from "@/lib/legal";
import { LOCALES, type Locale } from "@/lib/locales";
import { messages } from "@/lib/messages";
import preview from "@/images/preview.png";

/** Color of the browser interface around the page. */
export const THEME_COLOR = "#0c0a09";

/** Title and description of a page. */
interface PageTexts {
  title: string;
  description: string;
}

/**
 * Builds the metadata of a page in one language.
 *
 * - waits for a request to read the public address
 * - sets the canonical address and the addresses in the other languages
 * - fills the preview card
 */
async function pageMetadata(
  locale: Locale,
  { title, description }: PageTexts,
  paths: Record<Locale, string>,
): Promise<Metadata> {
  await connection();
  const url = paths[locale];
  const { src, width, height } = preview;
  return {
    metadataBase: publicUrl(),
    title,
    description,
    alternates: {
      canonical: url,
      languages: { ...paths, "x-default": paths.en },
    },
    openGraph: {
      type: "website",
      siteName: "Skarb",
      url,
      title,
      description,
      images: [{ url: src, width, height, alt: "Skarb by Plotno" }],
    },
    twitter: { card: "summary_large_image" },
  };
}

/** Builds the metadata of the home page in one language. */
export function homeMetadata(locale: Locale): Promise<Metadata> {
  return pageMetadata(locale, messages[locale], LOCALES);
}

/**
 * Builds the metadata of a legal page in one language.
 *
 * - returns empty metadata if there is no page with this address
 */
export async function legalMetadata(
  locale: Locale,
  slug: string,
): Promise<Metadata> {
  if (!isLegalSlug(slug)) {
    return {};
  }
  const { title, description } = LEGAL[slug][locale];
  return pageMetadata(
    locale,
    { title: `${title} — Skarb`, description },
    legalPaths(slug),
  );
}

/** Metadata of the vault. */
export const appMetadata: Metadata = {
  title: "Skarb",
  robots: { index: false },
  appleWebApp: { capable: true, title: "Skarb", statusBarStyle: "black" },
};

/** Settings of the window of the vault. It covers the whole screen of a phone. */
export const appViewport: Viewport = {
  themeColor: THEME_COLOR,
  colorScheme: "dark",
  viewportFit: "cover",
};
