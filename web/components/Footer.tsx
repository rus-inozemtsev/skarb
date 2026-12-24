/**
 * @see https://nextjs.org/docs/app/api-reference/components/link
 */
import Link from "next/link";
import { LEGAL, LEGAL_SLUGS, legalPaths } from "@/lib/legal";
import { DOCS_URLS, DOWNLOAD_URL, SOURCE_URL } from "@/lib/links";
import { LOCALES, type Locale } from "@/lib/locales";
import { messages } from "@/lib/messages";

/** Year when the product appeared. */
const START_YEAR = 2026;

/** Styles of a footer link. */
const LINK =
  "whitespace-nowrap border-b border-foreground/25 hover:border-brand-text hover:text-foreground";

/**
 * Footer of the website in one language.
 *
 * - shows the name of the product with a link to the home page
 * - shows links to the documentation, the legal pages, the app and the source code
 * - shows the years of the product
 */
export function Footer({ locale }: { locale: Locale }) {
  const year = new Date().getFullYear();
  return (
    <footer className="flex flex-col gap-6 text-base text-muted lg:flex-row lg:items-baseline lg:gap-4 lg:text-sm">
      <p>
        <Link href={LOCALES[locale]} className={LINK}>
          {messages[locale].title}
        </Link>
      </p>
      <nav className="flex flex-col items-start gap-3 sm:flex-row sm:flex-wrap sm:gap-x-5 lg:ml-auto lg:gap-4">
        <a href={DOCS_URLS[locale]} className={LINK}>
          {messages[locale].docs}
        </a>
        <a href={DOWNLOAD_URL} className={`hidden sm:inline ${LINK}`}>
          {messages[locale].download}
        </a>
        {LEGAL_SLUGS.map((slug) => (
          <Link key={slug} href={legalPaths(slug)[locale]} className={LINK}>
            {LEGAL[slug][locale].title}
          </Link>
        ))}
        <a href={SOURCE_URL} className={LINK}>
          GitHub
        </a>
      </nav>
      <p>{year > START_YEAR ? `${START_YEAR}–${year}` : START_YEAR}</p>
    </footer>
  );
}
