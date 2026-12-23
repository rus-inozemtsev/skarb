/**
 * @see https://orm.drizzle.team/docs/connect-bun-sql
 */
import { drizzle } from "drizzle-orm/bun-sql";
import { env } from "../env";

/** Database client. */
export const db = drizzle(env.databaseUrl);
