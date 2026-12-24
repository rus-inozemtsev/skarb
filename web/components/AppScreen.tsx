import { AccountMenu } from "@/components/AccountMenu";
import { Brand } from "@/components/Brand";
import { InstallItem } from "@/components/InstallItem";
import { LanguageButtons } from "@/components/LanguageButtons";
import { LockButton } from "@/components/LockButton";
import { PasswordItem } from "@/components/PasswordItem";
import { SignOutItem } from "@/components/SignOutItem";
import { UpdateNotice } from "@/components/UpdateNotice";
import { VaultContent } from "@/components/VaultContent";
import { VaultProvider } from "@/components/VaultProvider";
import { accountUrl } from "@/lib/env";
import { DOCS_URLS, DOWNLOAD_URL } from "@/lib/links";
import { LOCALES, type Locale } from "@/lib/locales";
import { messages } from "@/lib/messages";
import { MENU_ITEM, TEXT_LINK } from "@/lib/styles";
import type { Session } from "@/lib/types";

/** Properties of the screen. */
interface AppScreenProps {
  locale: Locale;
  /** Account and vault of the user. Without them the screen shows the copy on the device. */
  session?: Session;
}

/** Screen of the vault with the header and the menu. */
export function AppScreen({ locale, session }: AppScreenProps) {
  const { docs, download, languages, vault: texts } = messages[locale];
  return (
    <VaultProvider locale={locale} texts={texts} session={session}>
      <div className="mx-auto flex min-h-dvh w-full max-w-page flex-col px-[max(var(--gutter),var(--safe-side))] pt-[max(var(--gutter),var(--safe-top))] pb-[calc(var(--gutter)+var(--bottom-bar))] text-sm">
        <header className="flex h-10 items-center gap-1 sm:gap-3">
          <span className="mr-auto">
            <Brand locale={locale} />
          </span>
          <LockButton />
          <a href={DOWNLOAD_URL} className={`max-sm:hidden ${TEXT_LINK}`}>
            {download}
          </a>
          <AccountMenu>
            <a href={accountUrl(locale)} className={MENU_ITEM}>
              {texts.account}
            </a>
            <PasswordItem />
            <a href={DOWNLOAD_URL} className={MENU_ITEM}>
              {download}
            </a>
            <InstallItem />
            <a href={DOCS_URLS[locale]} className={MENU_ITEM}>
              {docs}
            </a>
            <a href={LOCALES[locale]} className={MENU_ITEM}>
              {texts.about}
            </a>
            <SignOutItem />
            <div className="mt-1.5 border-t border-line px-3 pt-2.5 pb-1.5">
              <LanguageButtons label={languages} />
            </div>
          </AccountMenu>
        </header>
        <main className="mx-auto w-full max-w-text flex-1 py-10">
          <VaultContent />
        </main>
      </div>
      <UpdateNotice />
    </VaultProvider>
  );
}
