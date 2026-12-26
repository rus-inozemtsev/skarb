/**
 * @see https://nextjs.org/docs/app/api-reference/file-conventions/proxy
 * @see https://nextjs.org/docs/app/guides/content-security-policy
 */
import { type NextRequest, NextResponse } from "next/server";

/** Permissions for scripts that only the development server needs. */
const DEV_SCRIPTS =
  process.env.NODE_ENV === "development" ? " 'unsafe-eval'" : "";

/**
 * Builds the content security policy of a page.
 *
 * - allows only scripts with the nonce of the response and the scripts that they load
 * - allows requests of this website
 */
function buildPolicy(nonce: string): string {
  return [
    "default-src 'none'",
    `script-src 'self' 'nonce-${nonce}' 'strict-dynamic'${DEV_SCRIPTS}`,
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self'",
    "font-src 'self'",
    "connect-src 'self'",
    "form-action 'self'",
    "base-uri 'none'",
    "frame-ancestors 'none'",
  ].join("; ");
}

/** Adds the content security policy, from which Next.js takes the nonce for the scripts. */
export function proxy(request: NextRequest) {
  const nonce = btoa(crypto.randomUUID());
  const policy = buildPolicy(nonce);
  const headers = new Headers(request.headers);
  headers.set("content-security-policy", policy);
  const response = NextResponse.next({ request: { headers } });
  response.headers.set("content-security-policy", policy);
  return response;
}

export const config = {
  matcher: [
    "/((?!api/|_next/static|_next/image|icon.svg|favicon.ico|robots.txt|sw.js).*)",
  ],
};
