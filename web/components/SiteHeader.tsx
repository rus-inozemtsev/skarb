import { AccountMenu } from "@/components/AccountMenu";
import { Brand } from "@/components/Brand";
import { LanguageSwitcher } from "@/components/LanguageSwitcher";
import { accountUrl, authPageUrl } from "@/lib/env";
import { DOCS_URLS } from "@/lib/links";
import type { Locale } from "@/lib/locales";
import { messages } from "@/lib/messages";
import { findAccount } from "@/lib/session";
import { TEXT_BUTTON } from "@/lib/styles";

/** Properties of the header. */
interface SiteHeaderProps {
  locale: Locale;
  /** Paths of the page in each language. */
  paths?: Record<Locale, string>;
}

/**
 * Header of the pages of the website.
 *
 * - shows the account menu to a signed-in visitor
 * - shows the languages and the link to the sign-in to other visitors
 */
export async function SiteHeader({ locale, paths }: SiteHeaderProps) {
  const { docs, languages, signIn } = messages[locale];
  const account = await findAccount();
  return (
    <header className="flex h-10 items-center gap-3 text-base sm:gap-6">
      <span className="mr-auto">
        <Brand locale={locale} />
      </span>
      {account ? (
        <AccountMenu
          locale={locale}
          account={account}
          accountUrl={accountUrl(locale)}
          paths={paths}
        />
      ) : (
        <>
          <a
            href={DOCS_URLS[locale]}
            className={`max-sm:hidden ${TEXT_BUTTON}`}
          >
            {docs}
          </a>
          <LanguageSwitcher current={locale} label={languages} paths={paths} />
          <a href={authPageUrl(locale, "/sign-in")} className={TEXT_BUTTON}>
            {signIn}
          </a>
        </>
      )}
    </header>
  );
}
