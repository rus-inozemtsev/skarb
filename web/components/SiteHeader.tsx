/**
 * @see https://tailwindcss.com/docs/responsive-design
 */
import { Brand } from "@/components/Brand";
import { LanguageSwitcher } from "@/components/LanguageSwitcher";
import { DOCS_URLS } from "@/lib/links";
import { appPath, type Locale } from "@/lib/locales";
import { messages } from "@/lib/messages";
import { BRAND_BUTTON, PAGE_BUTTON, TOUCH_AREA } from "@/lib/styles";

/** Properties of the header. */
interface SiteHeaderProps {
  locale: Locale;
  /** Paths of the page in each language. */
  paths?: Record<Locale, string>;
  /** Whether the button that opens the vault is the main one of the page on a narrow screen. */
  isButtonMain?: boolean;
}

/**
 * Header of the pages of the website.
 *
 * - shows the name, the link to the documentation, the languages and the button that opens the vault
 * - moves the documentation and the languages to the second row on a narrow screen
 */
export function SiteHeader({
  locale,
  paths,
  isButtonMain = false,
}: SiteHeaderProps) {
  const { docs, languages, open, openInBrowser } = messages[locale];
  return (
    <header className="flex flex-wrap items-center gap-y-4 text-base">
      <Brand locale={locale} />
      <a
        href={appPath(locale)}
        className={`ml-auto md:hidden ${isButtonMain ? BRAND_BUTTON : PAGE_BUTTON}`}
      >
        {open}
      </a>
      <div className="flex items-baseline justify-between max-md:w-full md:ml-8 md:flex-1">
        <a
          href={DOCS_URLS[locale]}
          className={`lowercase underline-offset-4 outline-none hover:underline focus-visible:ring-3 focus-visible:ring-foreground/30 ${TOUCH_AREA}`}
        >
          {docs}
        </a>
        <LanguageSwitcher current={locale} label={languages} paths={paths} />
      </div>
      <a href={appPath(locale)} className={`ml-6 max-md:hidden ${PAGE_BUTTON}`}>
        {openInBrowser}
      </a>
    </header>
  );
}
