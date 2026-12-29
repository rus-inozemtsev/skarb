/**
 * @see https://nextjs.org/docs/app/api-reference/components/font#local-fonts
 * @see https://nextjs.org/docs/app/guides/content-security-policy
 * @see https://nextjs.org/docs/app/api-reference/functions/connection
 */
import localFont from "next/font/local";
import { connection } from "next/server";
import type { ReactNode } from "react";
import { Analytics } from "@/components/Analytics";
import { CookieNotice } from "@/components/CookieNotice";
import { type Locale, localPath } from "@/lib/locales";
import { messages } from "@/lib/messages";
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

/**
 * HTML document in one language.
 *
 * - renders the page for every request
 * - shows the page and the message about cookies
 */
export async function Document({ locale, children }: DocumentProps) {
  await connection();
  return (
    <html
      lang={locale}
      data-theme="dark"
      data-product="skarb"
      className={`${commissioner.variable} antialiased`}
    >
      <body>
        {children}
        <CookieNotice
          texts={messages[locale].cookies}
          privacyPath={localPath(locale, "/legal/privacy")}
        />
        <Analytics />
      </body>
    </html>
  );
}
