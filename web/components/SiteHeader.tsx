/**
 * @see https://tailwindcss.com/docs/responsive-design
 */
import { Brand } from "@/components/Brand";
import { LanguageSwitcher } from "@/components/LanguageSwitcher";
import { DOCS_URLS } from "@/lib/links";
import type { Locale } from "@/lib/locales";
import { messages } from "@/lib/messages";
import { TOUCH_AREA } from "@/lib/styles";

/** Properties of the header. */
interface SiteHeaderProps {
  locale: Locale;
  /** Paths of the page in each language. */
  paths?: Record<Locale, string>;
}

/**
 * Header of the pages of the website.
 *
 * - shows the name, the link to the documentation and the languages
 * - moves the documentation to the second row on a narrow screen
 */
export function SiteHeader({ locale, paths }: SiteHeaderProps) {
  const { docs, languages } = messages[locale];
  return (
    <header className="grid grid-cols-[1fr_auto] items-center gap-y-4 text-base md:flex">
      <Brand locale={locale} />
      <a
        href={DOCS_URLS[locale]}
        className={`justify-self-start lowercase underline-offset-4 outline-none hover:underline focus-visible:ring-3 focus-visible:ring-foreground/30 max-md:order-last md:mr-auto md:ml-8 ${TOUCH_AREA}`}
      >
        {docs}
      </a>
      <LanguageSwitcher current={locale} label={languages} paths={paths} />
    </header>
  );
}
