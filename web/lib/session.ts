/**
 * @see https://nextjs.org/docs/app/api-reference/functions/headers
 * @see https://react.dev/reference/react/cache
 */
import { cache } from "react";
import { headers } from "next/headers";
import { apiUrl } from "@/lib/env";
import type { Account, Vault } from "@/lib/types";

/** Data of a signed-in visitor. */
interface Session {
  account: Account;
  vault: Vault | null;
}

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
 * Returns the account of the visitor for the header of a page.
 *
 * - sends one request for all components of a page
 * - returns null if the visitor is not signed in or the Skarb API is not available
 */
export const findAccount = cache(async (): Promise<Account | null> => {
  const cookie = (await headers()).get("cookie");
  if (!cookie) {
    return null;
  }
  try {
    return await request<Account>("/api/me", cookie);
  } catch (error) {
    console.error("The account for the header was not loaded", error);
    return null;
  }
});

/**
 * Returns the account and the encrypted vault of the visitor.
 *
 * - returns null if the request has no cookies or the visitor is not signed in
 */
export async function getSession(): Promise<Session | null> {
  const cookie = (await headers()).get("cookie");
  if (!cookie) {
    return null;
  }
  const [account, answer] = await Promise.all([
    request<Account>("/api/me", cookie),
    request<{ vault: Vault | null }>("/api/vault", cookie),
  ]);
  return account && answer && { account, vault: answer.vault };
}
