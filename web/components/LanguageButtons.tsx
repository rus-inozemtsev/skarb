/**
 * @see https://nextjs.org/docs/app/api-reference/functions/use-router#userouter
 */
"use client";

import { useRouter } from "next/navigation";
import { useVault } from "@/components/VaultProvider";
import { ApiError, send } from "@/lib/api";
import { languageCookie } from "@/lib/language-cookie";
import { LOCALES, type Locale } from "@/lib/locales";
import { saveOfflineLanguage } from "@/lib/service-worker";

/** Buttons that change the language of all products. */
export function LanguageButtons({ label }: { label: string }) {
  const { locale: current, isConfirmed } = useVault();
  const router = useRouter();

  /**
   * Changes the language.
   *
   * - saves it in the cookie, for the page without a connection and in the account
   * - loads the texts again and keeps the vault open
   * - loads the whole page if it was opened without a connection or there is none now
   */
  const change = async (locale: Locale) => {
    document.cookie = languageCookie(locale, window.location);
    await saveOfflineLanguage(locale).catch(() => {});
    try {
      await send("PUT", "/api/me/language", { language: locale });
    } catch (error) {
      if (!(error instanceof ApiError)) {
        window.location.reload();
        return;
      }
    }
    if (isConfirmed) {
      router.refresh();
    } else {
      window.location.reload();
    }
  };

  return (
    <div role="group" aria-label={label} className="flex gap-3">
      {(Object.keys(LOCALES) as Locale[]).map((locale) => (
        <button
          key={locale}
          type="button"
          lang={locale}
          aria-pressed={locale === current}
          onClick={() => void change(locale)}
          className="border-b border-transparent text-muted outline-none hover:text-foreground focus-visible:ring-3 focus-visible:ring-foreground/30 aria-pressed:border-foreground aria-pressed:text-foreground pointer-coarse:min-h-touch pointer-coarse:min-w-8"
        >
          {locale}
        </button>
      ))}
    </div>
  );
}
