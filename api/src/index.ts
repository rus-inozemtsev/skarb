/**
 * @see https://orm.drizzle.team/docs/migrations
 * @see https://elysiajs.com/patterns/deploy.html
 */
import { migrate } from "drizzle-orm/bun-sql/migrator";
import { app } from "./app";
import { db } from "./db/client";
import { env } from "./env";
import { logError } from "./log-error";
import { createBucket } from "./storage";

try {
  await migrate(db, { migrationsFolder: "drizzle" });
} catch (error) {
  logError(error);
  process.exit(1);
}

await createBucket();

app.listen(env.port);

console.log(`Skarb API is listening on port ${env.port}`);
