/**
 * @see https://nextjs.org/docs/app/api-reference/functions/not-found
 */
import { notFound } from "next/navigation";
import { Footer } from "@/components/Footer";
import { SiteHeader } from "@/components/SiteHeader";
import { isLegalSlug, LEGAL, legalPaths } from "@/lib/legal";
import type { Locale } from "@/lib/locales";

/** Styles of the links in a legal text. */
const LINKS =
  "[&_a]:border-b [&_a]:border-foreground/25 [&_a]:hover:border-brand-text";

/**
 * Legal page in one language.
 *
 * - shows the "not found" page if there is no page with this address
 * - shows the header, the text and the footer
 */
export function LegalPage({ locale, slug }: { locale: Locale; slug: string }) {
  if (!isLegalSlug(slug)) {
    notFound();
  }
  const { title, Text } = LEGAL[slug][locale];
  return (
    <div className="mx-auto flex min-h-svh w-full max-w-page flex-col p-gutter">
      <SiteHeader locale={locale} paths={legalPaths(slug)} />
      <main className="w-full max-w-text flex-1 py-16">
        <article className={`document ${LINKS}`}>
          <h1>{title}</h1>
          <Text />
        </article>
      </main>
      <Footer locale={locale} />
    </div>
  );
}
