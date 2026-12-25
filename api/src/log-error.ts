/**
 * @see https://github.com/drizzle-team/drizzle-orm/releases/tag/0.44.0
 * @see https://bun.com/docs/runtime/sql#error-handling
 */
import { SQL } from "bun";
import { DrizzleQueryError } from "drizzle-orm";

/**
 * Writes an unexpected error to the log without the data of users.
 *
 * - for an error of the database, writes the text of the query without the
 *   values, the error codes and the names of the table and the constraint
 * - for any other error, writes the whole error
 */
export function logError(error: unknown): void {
  const isQueryError = error instanceof DrizzleQueryError;
  const cause = isQueryError ? error.cause : error;
  if (!isQueryError && !(cause instanceof SQL.PostgresError)) {
    console.error(error);
    return;
  }
  const query = isQueryError ? error.query : undefined;
  const reason =
    cause instanceof SQL.PostgresError
      ? {
          code: cause.code,
          errno: cause.errno,
          table: cause.table,
          constraint: cause.constraint,
        }
      : { name: cause instanceof Error ? cause.name : undefined };
  console.error("Database query failed:", { query, ...reason });
}
