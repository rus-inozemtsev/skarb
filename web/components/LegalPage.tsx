/**
 * @see https://nextjs.org/docs/app/api-reference/functions/not-found
 */
import { notFound } from "next/navigation";
import { Footer } from "@/components/Footer";
import { SiteHeader } from "@/components/SiteHeader";
import { isLegalSlug, LEGAL, legalPaths } from "@/lib/legal";
import type { Locale } from "@/lib/locales";

/** Styles of the elements of a legal text. */
const TEXT =
  "[&_a]:border-b [&_a]:border-foreground/25 [&_a]:hover:border-foreground [&_h2]:mt-10 [&_h2]:mb-3 [&_h2]:text-2xl [&_li]:mt-2 [&_p]:mt-4 [&_ul]:mt-4 [&_ul]:list-disc [&_ul]:pl-6";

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
      <main className={`w-full max-w-text flex-1 py-16 ${TEXT}`}>
        <h1 className="text-4xl leading-tight text-balance">{title}</h1>
        <Text />
      </main>
      <Footer locale={locale} />
    </div>
  );
}
