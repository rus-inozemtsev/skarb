/**
 * @see https://nextjs.org/docs/app/api-reference/components/font#local-fonts
 */
import localFont from "next/font/local";
import type { ReactNode } from "react";
import { CookieNotice } from "@/components/CookieNotice";
import type { Locale } from "@/lib/locales";
import "@/app/globals.css";

const commissioner = localFont({
  src: "../fonts/commissioner.woff2",
  variable: "--font-commissioner",
  weight: "400 700",
  style: "oblique 0deg 12deg",
  display: "swap",
});

/** Properties of the document. */
interface DocumentProps {
  locale: Locale;
  children: ReactNode;
}

/** HTML document in one language with the message about cookies. */
export function Document({ locale, children }: DocumentProps) {
  return (
    <html
      lang={locale}
      data-theme="dark"
      data-product="skarb"
      className={`${commissioner.variable} antialiased`}
    >
      <body>
        {children}
        <CookieNotice locale={locale} />
      </body>
    </html>
  );
}
