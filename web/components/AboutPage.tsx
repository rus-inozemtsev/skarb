import { CookieNotice } from "@/components/CookieNotice";
import { Landing } from "@/components/Landing";
import { ABOUT_PATHS, type Locale } from "@/lib/locales";
import { getSession } from "@/lib/session";

/** Page about the product. A signed-in visitor sees a link to the vault instead of the links to sign in. */
export async function AboutPage({ locale }: { locale: Locale }) {
  const session = await getSession();
  return (
    <div lang={locale}>
      <Landing
        locale={locale}
        paths={ABOUT_PATHS}
        isSignedIn={session !== null}
      />
      <CookieNotice locale={locale} />
    </div>
  );
}
