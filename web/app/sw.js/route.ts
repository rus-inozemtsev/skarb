/**
 * @see https://nextjs.org/docs/app/api-reference/file-conventions/route#caching
 * @see https://nodejs.org/api/fs.html#fspromisesreadfilepath-options
 */
import { readFile } from "node:fs/promises";
import { join } from "node:path";

export const dynamic = "force-static";

/** Returns the service worker that removes the one of the vault from the browsers of its visitors. */
export async function GET(): Promise<Response> {
  const source = await readFile(join(process.cwd(), "pwa/sw.js"), "utf8");
  return new Response(source, {
    headers: { "content-type": "text/javascript; charset=utf-8" },
  });
}
