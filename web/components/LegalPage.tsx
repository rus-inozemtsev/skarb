/**
 * @see https://nextjs.org/docs/app/api-reference/functions/not-found
 * @see https://nextjs.org/docs/app/api-reference/components/link
 */
import Link from "next/link";
import { notFound } from "next/navigation";
import { Brand } from "@/components/Brand";
import { CookieNotice } from "@/components/CookieNotice";
import { Footer } from "@/components/Footer";
import { LanguageSwitcher } from "@/components/LanguageSwitcher";
import { isLegalSlug, LEGAL, legalPaths } from "@/lib/legal";
import { LOCALES, type Locale } from "@/lib/locales";
import { messages } from "@/lib/messages";
import { TEXT_BUTTON } from "@/lib/styles";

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
  const texts = messages[locale];
  const { title, Text } = LEGAL[slug][locale];
  return (
    <div
      lang={locale}
      className="mx-auto flex min-h-svh w-full max-w-5xl flex-col px-6 py-6"
    >
      <header className="flex flex-wrap items-center gap-x-6 gap-y-2">
        <span className="mr-auto">
          <Brand locale={locale} />
        </span>
        <LanguageSwitcher
          current={locale}
          label={texts.languages}
          paths={legalPaths(slug)}
        />
        <Link href={LOCALES[locale]} className={TEXT_BUTTON}>
          {texts.home}
        </Link>
      </header>
      <main className={`w-full max-w-3xl flex-1 self-center py-14 ${TEXT}`}>
        <h1 className="text-4xl leading-tight text-balance">{title}</h1>
        <Text />
      </main>
      <Footer locale={locale} />
      <CookieNotice locale={locale} />
    </div>
  );
}
