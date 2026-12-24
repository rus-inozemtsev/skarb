import { AccountMenu } from "@/components/AccountMenu";
import { Landing } from "@/components/Landing";
import { accountUrl } from "@/lib/env";
import { ABOUT_PATHS, type Locale } from "@/lib/locales";
import { getSession } from "@/lib/session";

/** Page about the product. A signed-in visitor sees the account menu and a link to the vault. */
export async function AboutPage({ locale }: { locale: Locale }) {
  const session = await getSession();
  return (
    <Landing
      locale={locale}
      paths={ABOUT_PATHS}
      menu={
        session && (
          <AccountMenu
            locale={locale}
            account={session.account}
            accountUrl={accountUrl(locale)}
            paths={ABOUT_PATHS}
          />
        )
      }
    />
  );
}
