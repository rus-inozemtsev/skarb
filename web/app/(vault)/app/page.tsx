/**
 * @see https://nextjs.org/docs/app/api-reference/functions/redirect
 */
import { redirect } from "next/navigation";
import { AppScreen } from "@/components/AppScreen";
import { appLocale } from "@/lib/app-locale";
import { signInUrl } from "@/lib/env";
import { findSession } from "@/lib/session";

/**
 * Page of the vault.
 *
 * - sends a visitor without a session to the sign-in page
 * - shows the copy of the vault on the device if the API is not available
 */
export default async function Page() {
  const session = await findSession();
  const locale = await appLocale();
  if (session === null) {
    redirect(signInUrl(locale));
  }
  return <AppScreen locale={locale} session={session} />;
}
