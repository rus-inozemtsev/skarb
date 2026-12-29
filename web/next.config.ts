/**
 * @see https://nextjs.org/docs/app/api-reference/config/next-config-js/output
 * @see https://nextjs.org/docs/app/api-reference/config/next-config-js/reactCompiler
 * @see https://nextjs.org/docs/app/api-reference/config/next-config-js/turbopack
 * @see https://nextjs.org/docs/app/api-reference/config/next-config-js/headers
 * @see https://nextjs.org/docs/app/api-reference/config/next-config-js/redirects
 * @see https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Strict-Transport-Security
 * @see https://nextjs.org/docs/app/api-reference/config/next-config-js/rewrites
 */
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "standalone",
  reactCompiler: true,
  rewrites: async () => [
    {
      source: "/stats/:path(script.js|api/send)",
      destination: "http://umami-web:3000/:path",
    },
  ],
  redirects: async () => [
    {
      source: "/app/:path*",
      has: [{ type: "query", key: "lang", value: "(?<locale>be|ru)" }],
      destination: "/:locale",
      permanent: false,
    },
    {
      source: "/app/:path*",
      has: [{ type: "cookie", key: "language", value: "(?<locale>be|ru)" }],
      missing: [{ type: "query", key: "lang" }],
      destination: "/:locale",
      permanent: false,
    },
    { source: "/app/:path*", destination: "/", permanent: false },
    { source: "/about", destination: "/", permanent: true },
    {
      source: "/:locale(be|ru)/about",
      destination: "/:locale",
      permanent: true,
    },
    { source: "/en", destination: "/", permanent: true },
    { source: "/en/:path*", destination: "/:path*", permanent: true },
  ],
  headers: async () => [
    {
      source: "/:path*",
      headers: [
        { key: "Strict-Transport-Security", value: "max-age=63072000" },
        { key: "X-Frame-Options", value: "DENY" },
        { key: "X-Content-Type-Options", value: "nosniff" },
        { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
      ],
    },
    {
      source: "/sw.js",
      headers: [
        { key: "Cache-Control", value: "private, no-cache" },
        {
          key: "Content-Security-Policy",
          value: "default-src 'none'; connect-src 'self'",
        },
      ],
    },
  ],
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
