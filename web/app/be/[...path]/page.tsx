/**
 * @see https://nextjs.org/docs/app/api-reference/functions/not-found
 * @see https://nextjs.org/docs/app/api-reference/functions/connection
 */
import { notFound } from "next/navigation";
import { connection } from "next/server";

/** Shows the "not found" page of the language for every unknown address. */
export default async function Page() {
  await connection();
  notFound();
}
