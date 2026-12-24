/**
 * @see https://nextjs.org/docs/app/api-reference/file-conventions/proxy
 * @see https://nextjs.org/docs/app/guides/content-security-policy
 * @see https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Content-Security-Policy/script-src#unsafe_webassembly_execution
 */
import { type NextRequest, NextResponse } from "next/server";
import { publicUrl } from "@/lib/env";
import { LANGUAGE_COOKIE, languageCookie } from "@/lib/language-cookie";
import { APP_PATH, isLocale, LANGUAGE_PARAMETER } from "@/lib/locales";
import { NONCE_HEADER } from "@/lib/nonce";

/** Permissions for scripts that only the development server needs. */
const DEV_SCRIPTS =
  process.env.NODE_ENV === "development" ? " 'unsafe-eval'" : "";

/**
 * Builds the content security policy of a page.
 *
 * - allows only scripts with the nonce of the response and the scripts that they load
 * - allows WebAssembly for the key derivation
 * - allows requests, the manifest and the service worker of this website
 */
function buildPolicy(nonce: string): string {
  return [
    "default-src 'none'",
    `script-src 'self' 'nonce-${nonce}' 'strict-dynamic' 'wasm-unsafe-eval'${DEV_SCRIPTS}`,
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self'",
    "font-src 'self'",
    "connect-src 'self'",
    "manifest-src 'self'",
    "worker-src 'self'",
    "form-action 'self'",
    "base-uri 'none'",
    "frame-ancestors 'none'",
  ].join("; ");
}

/**
 * Removes the language from the address of the vault.
 *
 * - returns nothing if the address has no language
 * - saves the language in the cookie if the cookie is not set
 * - redirects to the address without the language
 */
function removeLanguage({ nextUrl, cookies }: NextRequest) {
  const locale = nextUrl.searchParams.get(LANGUAGE_PARAMETER);
  if (nextUrl.pathname !== APP_PATH || locale === null) {
    return null;
  }
  const url = new URL(`${nextUrl.pathname}${nextUrl.search}`, publicUrl());
  url.searchParams.delete(LANGUAGE_PARAMETER);
  const response = NextResponse.redirect(url);
  if (isLocale(locale) && !isLocale(cookies.get(LANGUAGE_COOKIE)?.value)) {
    response.headers.append("set-cookie", languageCookie(locale, url));
  }
  return response;
}

/**
 * Handles requests before the pages.
 *
 * - removes the language from the address of the vault
 * - adds the content security policy and passes its nonce to the page
 */
export function proxy(request: NextRequest) {
  const redirect = removeLanguage(request);
  if (redirect) {
    return redirect;
  }
  const nonce = btoa(crypto.randomUUID());
  const policy = buildPolicy(nonce);
  const headers = new Headers(request.headers);
  headers.set("content-security-policy", policy);
  headers.set(NONCE_HEADER, nonce);
  const response = NextResponse.next({ request: { headers } });
  response.headers.set("content-security-policy", policy);
  return response;
}

export const config = {
  matcher: [
    "/((?!api/|_next/static|_next/image|icon.svg|favicon.ico|robots.txt|sw.js|manifest.webmanifest).*)",
  ],
};
