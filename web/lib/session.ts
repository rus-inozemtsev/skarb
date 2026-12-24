/**
 * @see https://nextjs.org/docs/app/api-reference/functions/headers
 * @see https://react.dev/reference/react/cache
 */
import { cache } from "react";
import { headers } from "next/headers";
import { apiUrl } from "@/lib/env";
import type { Account, Session, Vault } from "@/lib/types";

/**
 * Requests data of the visitor from the Skarb API.
 *
 * - sends the cookies of the visitor
 * - returns null if the visitor is not signed in
 * - throws an error if the API answers with another error
 */
async function request<T>(path: string, cookie: string): Promise<T | null> {
  const response = await fetch(apiUrl(path), {
    headers: { cookie },
    cache: "no-store",
  });
  if (response.status === 401) {
    return null;
  }
  if (!response.ok) {
    throw new Error(`Skarb API answered with status ${response.status}`);
  }
  return response.json();
}

/**
 * Returns the account and the encrypted vault of the visitor.
 *
 * - loads them once for all components of a page
 * - returns null if the visitor is not signed in
 * - returns undefined if the Skarb API is not available
 */
export const findSession = cache(
  async (): Promise<Session | null | undefined> => {
    const cookie = (await headers()).get("cookie");
    if (!cookie) {
      return null;
    }
    try {
      const [account, answer] = await Promise.all([
        request<Account>("/api/me", cookie),
        request<{ vault: Vault | null }>("/api/vault", cookie),
      ]);
      return account && answer && { account, vault: answer.vault };
    } catch (error) {
      console.error("The session was not loaded", error);
      return undefined;
    }
  },
);
