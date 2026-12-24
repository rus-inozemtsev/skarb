import type { ReactNode } from "react";
import { Brand } from "@/components/Brand";
import { LanguageSwitcher } from "@/components/LanguageSwitcher";
import { authPageUrl } from "@/lib/env";
import type { Locale } from "@/lib/locales";
import { messages } from "@/lib/messages";
import { TEXT_BUTTON } from "@/lib/styles";

/** Properties of the header. */
interface SiteHeaderProps {
  locale: Locale;
  /** Paths of the page in each language. */
  paths?: Record<Locale, string>;
  /** Menu that takes the place of the languages and the link to the sign-in. */
  menu?: ReactNode;
}

/** Header of the pages of the website. */
export function SiteHeader({ locale, paths, menu }: SiteHeaderProps) {
  const { languages, signIn } = messages[locale];
  return (
    <header className="flex h-10 items-center gap-3 text-base sm:gap-6">
      <span className="mr-auto">
        <Brand locale={locale} />
      </span>
      {menu ?? (
        <>
          <LanguageSwitcher current={locale} label={languages} paths={paths} />
          <a href={authPageUrl(locale, "/sign-in")} className={TEXT_BUTTON}>
            {signIn}
          </a>
        </>
      )}
    </header>
  );
}
