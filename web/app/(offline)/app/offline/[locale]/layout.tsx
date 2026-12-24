/**
 * @see https://nextjs.org/docs/app/api-reference/file-conventions/route-groups#creating-multiple-root-layouts
 */
import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import { Document } from "@/components/Document";
import { isLocale } from "@/lib/locales";
import { appMetadata, appViewport } from "@/lib/metadata";

export const metadata = appMetadata;

export const viewport = appViewport;

/** Properties of the layout. */
interface LayoutProps {
  params: Promise<{ locale: string }>;
  children: ReactNode;
}

export default async function Layout({ params, children }: LayoutProps) {
  const { locale } = await params;
  if (!isLocale(locale)) {
    notFound();
  }
  return <Document locale={locale}>{children}</Document>;
}
