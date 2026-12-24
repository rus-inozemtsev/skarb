/**
 * @see https://nextjs.org/docs/app/api-reference/file-conventions/layout
 * @see https://nextjs.org/docs/app/api-reference/components/font#local-fonts
 */
import type { Viewport } from "next";
import localFont from "next/font/local";
import "./globals.css";

const commissioner = localFont({
  src: "./fonts/commissioner.woff2",
  variable: "--font-commissioner",
  weight: "400 700",
  style: "oblique 0deg 12deg",
  display: "swap",
  fallback: ["ui-sans-serif", "system-ui", "sans-serif"],
});

export const viewport: Viewport = {
  themeColor: "#14100e",
  colorScheme: "dark",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${commissioner.variable} antialiased`}>
      <body>{children}</body>
    </html>
  );
}
