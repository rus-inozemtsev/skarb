import { Landing } from "@/components/Landing";
import { ABOUT_PATHS, type Locale } from "@/lib/locales";
import { findAccount } from "@/lib/session";

/** Page about the product. A signed-in visitor sees a link to the vault. */
export async function AboutPage({ locale }: { locale: Locale }) {
  const account = await findAccount();
  return (
    <Landing
      locale={locale}
      paths={ABOUT_PATHS}
      isSignedIn={account !== null}
    />
  );
}
