/**
 * @see https://nextjs.org/docs/app/api-reference/functions/cookies
 * @see https://nextjs.org/docs/app/api-reference/functions/headers
 * @see https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Accept-Language
 */
import { cookies, headers } from "next/headers";
import { LANGUAGE_COOKIE } from "@/lib/language-cookie";
import { isLocale, type Locale } from "@/lib/locales";
import { findSession } from "@/lib/session";

/**
 * Returns the language of the vault.
 *
 * - takes the language from the account
 * - otherwise takes the language from the cookie
 * - otherwise takes the first language of the browser that the website has
 * - otherwise returns English
 */
export async function appLocale(): Promise<Locale> {
  const chosen = (await findSession())?.account.language;
  if (isLocale(chosen)) {
    return chosen;
  }
  const saved = (await cookies()).get(LANGUAGE_COOKIE)?.value;
  if (isLocale(saved)) {
    return saved;
  }
  const accepted = (await headers()).get("accept-language") ?? "";
  return (
    accepted
      .split(",")
      .map((item) => item.trim().split(/[-;]/)[0].toLowerCase())
      .find(isLocale) ?? "en"
  );
}
