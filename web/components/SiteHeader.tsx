import { Brand } from "@/components/Brand";
import { LanguageSwitcher } from "@/components/LanguageSwitcher";
import { DOCS_URLS } from "@/lib/links";
import { appPath, type Locale } from "@/lib/locales";
import { messages } from "@/lib/messages";
import { TEXT_BUTTON } from "@/lib/styles";

/** Properties of the header. */
interface SiteHeaderProps {
  locale: Locale;
  /** Paths of the page in each language. */
  paths?: Record<Locale, string>;
}

/** Header of the pages of the website. A visitor who uses the vault in this browser sees no link to the sign-in. */
export function SiteHeader({ locale, paths }: SiteHeaderProps) {
  const { docs, languages, signIn } = messages[locale];
  return (
    <header className="flex h-10 items-center gap-3 text-base sm:gap-6">
      <span className="mr-auto">
        <Brand locale={locale} />
      </span>
      <a
        href={DOCS_URLS[locale]}
        className={`lowercase max-sm:hidden ${TEXT_BUTTON}`}
      >
        {docs}
      </a>
      <LanguageSwitcher current={locale} label={languages} paths={paths} />
      <a
        href={appPath(locale)}
        className={`lowercase signed-in:hidden ${TEXT_BUTTON}`}
      >
        {signIn}
      </a>
    </header>
  );
}
