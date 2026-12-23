import { Landing } from "@/components/Landing";
import { VaultPage } from "@/components/VaultPage";
import { accountUrl } from "@/lib/env";
import type { Locale } from "@/lib/locales";
import { getSession } from "@/lib/session";

/** Home page: the vault of a signed-in visitor, or the landing page. */
export async function HomePage({ locale }: { locale: Locale }) {
  const session = await getSession();
  return (
    <div lang={locale}>
      {session ? (
        <VaultPage
          locale={locale}
          account={session.account}
          initialVault={session.vault}
          accountUrl={accountUrl()}
        />
      ) : (
        <Landing locale={locale} />
      )}
    </div>
  );
}
