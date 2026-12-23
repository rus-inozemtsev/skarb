/**
 * @see https://nextjs.org/docs/app/api-reference/file-conventions/proxy
 * @see https://nextjs.org/docs/app/guides/content-security-policy
 * @see https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Content-Security-Policy/script-src#unsafe_webassembly_execution
 */
import { type NextRequest, NextResponse } from "next/server";
import { apiUrl } from "@/lib/env";

/** Permissions for scripts that only the development server needs. */
const DEV_SCRIPTS =
  process.env.NODE_ENV === "development" ? " 'unsafe-eval'" : "";

/**
 * Builds the content security policy of a page.
 *
 * - allows only scripts with the nonce of the response and the scripts that they load
 * - allows WebAssembly for the key derivation
 * - allows requests to this website and to the waiting list
 */
function buildPolicy(nonce: string): string {
  return [
    "default-src 'none'",
    `script-src 'self' 'nonce-${nonce}' 'strict-dynamic' 'wasm-unsafe-eval'${DEV_SCRIPTS}`,
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self'",
    "font-src 'self'",
    "connect-src 'self' https://plotno.by",
    "form-action 'self'",
    "base-uri 'none'",
    "frame-ancestors 'none'",
  ].join("; ");
}

/**
 * Handles requests before the pages.
 *
 * - forwards requests of the API to the Skarb API with the same path and query
 * - adds the content security policy to the other responses
 */
export function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  if (pathname.startsWith("/api/")) {
    return NextResponse.rewrite(apiUrl(`${pathname}${search}`));
  }
  const policy = buildPolicy(btoa(crypto.randomUUID()));
  const headers = new Headers(request.headers);
  headers.set("content-security-policy", policy);
  const response = NextResponse.next({ request: { headers } });
  response.headers.set("content-security-policy", policy);
  return response;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|icon.svg|robots.txt).*)"],
};
