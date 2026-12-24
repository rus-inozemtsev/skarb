/**
 * @see https://nextjs.org/docs/app/api-reference/file-conventions/route-groups#creating-multiple-root-layouts
 */
import type { ReactNode } from "react";
import { Document } from "@/components/Document";
import { appLocale } from "@/lib/app-locale";
import { appMetadata, appViewport } from "@/lib/metadata";

export const metadata = appMetadata;

export const viewport = appViewport;

export default async function Layout({ children }: { children: ReactNode }) {
  return <Document locale={await appLocale()}>{children}</Document>;
}
