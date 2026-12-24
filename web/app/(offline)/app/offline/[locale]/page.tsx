import { AppScreen } from "@/components/AppScreen";
import type { Locale } from "@/lib/locales";

/** Page of the vault without data of a user. The service worker opens it when there is no connection. */
export default async function Page({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  return <AppScreen locale={locale as Locale} />;
}
