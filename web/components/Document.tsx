/**
 * @see https://nextjs.org/docs/app/api-reference/components/font#local-fonts
 * @see https://nextjs.org/docs/app/guides/preventing-flash-before-hydration
 * @see https://nextjs.org/docs/app/guides/content-security-policy#reading-the-nonce
 */
import localFont from "next/font/local";
import { headers } from "next/headers";
import type { ReactNode } from "react";
import { CookieNotice } from "@/components/CookieNotice";
import { type Locale, localPath } from "@/lib/locales";
import { messages } from "@/lib/messages";
import { NONCE_HEADER } from "@/lib/nonce";
import { VISITOR_SCRIPT } from "@/lib/visitor";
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
 * - runs the script that recognizes the visitor before the first paint
 * - shows the page and the message about cookies
 */
export async function Document({ locale, children }: DocumentProps) {
  const nonce = (await headers()).get(NONCE_HEADER) ?? undefined;
  return (
    <html
      lang={locale}
      data-theme="dark"
      data-product="skarb"
      className={`${commissioner.variable} antialiased`}
      suppressHydrationWarning
    >
      <head>
        <script
          nonce={nonce}
          dangerouslySetInnerHTML={{ __html: VISITOR_SCRIPT }}
          suppressHydrationWarning
        />
      </head>
      <body>
        {children}
        <CookieNotice
          texts={messages[locale].cookies}
          privacyPath={localPath(locale, "/legal/privacy")}
        />
      </body>
    </html>
  );
}
