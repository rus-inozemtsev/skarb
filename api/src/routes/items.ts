/**
 * @see https://elysiajs.com/essential/validation.html
 * @see https://orm.drizzle.team/docs/transactions
 * @see https://www.postgresql.org/docs/current/explicit-locking.html#LOCKING-ROWS
 */
import { and, count, eq } from "drizzle-orm";
import { Elysia, t } from "elysia";
import { db } from "../db/client";
import { files, items, vaults } from "../db/schema";
import { base64 } from "../schemas";
import { deleteObjects, fileKey } from "../storage";
import { userPlugin } from "../user";

/** Largest number of entries in a vault. */
const MAX_ITEMS = 5000;

/** Fields of an entry that the API returns. */
const fields = {
  id: items.id,
  data: items.data,
  revision: items.revision,
};

const paramsSchema = t.Object({ id: t.String({ format: "uuid" }) });

/** Condition that selects an entry of a user. */
function ownItem(userId: string, id: string) {
  return and(eq(items.userId, userId), eq(items.id, id));
}

/** Routes of the encrypted entries. */
export const itemRoutes = new Elysia({ prefix: "/items" })
  .use(userPlugin)
  .get(
    "/",
    async ({ userId }) => ({
      items: await db
        .select(fields)
        .from(items)
        .where(eq(items.userId, userId)),
    }),
    { signedIn: true },
  )
  .put(
    "/:id",
    ({ userId, params: { id }, body, status }) =>
      db.transaction(async (tx) => {
        const [vault] = await tx
          .select({ wrappedKey: vaults.wrappedKey })
          .from(vaults)
          .where(eq(vaults.userId, userId))
          .for("update");
        if (!vault) {
          return status(404, { error: "vault_not_found" });
        }
        const { data, revision } = body;
        if (revision > 0) {
          const [updated] = await tx
            .update(items)
            .set({ data, revision: revision + 1, updatedAt: new Date() })
            .where(and(ownItem(userId, id), eq(items.revision, revision)))
            .returning(fields);
          return updated ?? status(409, { error: "item_changed" });
        }
        const [total] = await tx
          .select({ value: count() })
          .from(items)
          .where(eq(items.userId, userId));
        if (total.value >= MAX_ITEMS) {
          return status(409, { error: "too_many_items" });
        }
        const [created] = await tx
          .insert(items)
          .values({ userId, id, data, revision: 1 })
          .onConflictDoNothing()
          .returning(fields);
        return created
          ? status(201, created)
          : status(409, { error: "item_changed" });
      }),
    {
      signedIn: true,
      params: paramsSchema,
      body: t.Object({
        data: base64({ minLength: 40, maxLength: 65536 }),
        revision: t.Integer({ minimum: 0 }),
      }),
    },
  )
  .delete(
    "/:id",
    async ({ userId, params: { id }, query: { revision }, status }) => {
      const isExpected =
        revision === undefined ? undefined : eq(items.revision, revision);
      const deleted = await db.transaction(async (tx) => {
        const [item] = await tx
          .select({ id: items.id })
          .from(items)
          .where(and(ownItem(userId, id), isExpected))
          .for("update");
        if (!item) {
          return null;
        }
        const attached = await tx
          .delete(files)
          .where(and(eq(files.userId, userId), eq(files.itemId, id)))
          .returning({ id: files.id });
        await tx.delete(items).where(ownItem(userId, id));
        return attached;
      });
      if (deleted) {
        await deleteObjects(deleted.map((file) => fileKey(userId, file.id)));
        return status(204);
      }
      const others = await db
        .select({ id: items.id })
        .from(items)
        .where(ownItem(userId, id));
      return others.length > 0
        ? status(409, { error: "item_changed" })
        : status(404, { error: "item_not_found" });
    },
    {
      signedIn: true,
      params: paramsSchema,
      query: t.Object({ revision: t.Optional(t.Integer({ minimum: 0 })) }),
    },
  );
