/**
 * @see https://nextjs.org/docs/app/api-reference/file-conventions/route-groups#creating-multiple-root-layouts
 */
import type { Viewport } from "next";
import type { ReactNode } from "react";
import { Document } from "@/components/Document";
import { THEME_COLOR } from "@/lib/metadata";

export const viewport: Viewport = {
  themeColor: THEME_COLOR,
  colorScheme: "dark",
};

export default function Layout({ children }: { children: ReactNode }) {
  return <Document locale="ru">{children}</Document>;
}
