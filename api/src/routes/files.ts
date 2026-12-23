/**
 * @see https://elysiajs.com/essential/life-cycle.html#parse
 * @see https://elysiajs.com/essential/validation.html
 * @see https://www.postgresql.org/docs/current/explicit-locking.html#LOCKING-ROWS
 */
import { and, eq, sum } from "drizzle-orm";
import { Elysia, t } from "elysia";
import { db } from "../db/client";
import { files, items, vaults } from "../db/schema";
import { base64 } from "../schemas";
import { deleteObjects, fileKey, getObject, putObject } from "../storage";
import { userPlugin } from "../user";

/** Bytes that the encryption adds to the contents of a file. */
const ENCRYPTION_OVERHEAD = 28;

/** Largest accepted size of an encrypted file, in bytes. */
const MAX_FILE_SIZE = 10 * 1024 * 1024 + ENCRYPTION_OVERHEAD;

/** Largest total size of the encrypted files of a user, in bytes. */
const MAX_TOTAL_SIZE = 200 * 1024 * 1024;

/** Header with the encrypted name and size of an uploaded file. */
const INFO_HEADER = "x-file-info";

/** Fields of a file that the API returns. */
const fields = {
  id: files.id,
  itemId: files.itemId,
  info: files.info,
};

const paramsSchema = t.Object({ id: t.String({ format: "uuid" }) });

/** Condition that selects a file of a user. */
function ownFile(userId: string, id: string) {
  return and(eq(files.userId, userId), eq(files.id, id));
}

/** Finds a file of a user. */
async function findFile(userId: string, id: string) {
  const [file] = await db.select(fields).from(files).where(ownFile(userId, id));
  return file;
}

/**
 * Adds a file to an entry.
 *
 * - locks the vault, so that parallel uploads cannot exceed the total size
 * - checks that the entry exists and that the file fits
 * - returns the code of an error, or null
 */
function addFile(file: typeof files.$inferInsert) {
  const { userId, itemId, size } = file;
  return db.transaction(async (tx) => {
    await tx
      .select({ userId: vaults.userId })
      .from(vaults)
      .where(eq(vaults.userId, userId))
      .for("update");
    const [item] = await tx
      .select({ id: items.id })
      .from(items)
      .where(and(eq(items.userId, userId), eq(items.id, itemId)))
      .for("key share");
    if (!item) {
      return "item_not_found";
    }
    const [total] = await tx
      .select({ size: sum(files.size).mapWith(Number) })
      .from(files)
      .where(eq(files.userId, userId));
    if ((total.size ?? 0) + size > MAX_TOTAL_SIZE) {
      return "storage_full";
    }
    await tx.insert(files).values(file);
    return null;
  });
}

/** Routes of the encrypted files. A file never changes after the upload. */
export const fileRoutes = new Elysia({ prefix: "/files" })
  .use(userPlugin)
  .get(
    "/",
    async ({ userId }) => ({
      files: await db
        .select(fields)
        .from(files)
        .where(eq(files.userId, userId)),
    }),
    { signedIn: true },
  )
  .put(
    "/:id",
    async ({ userId, params: { id }, query, headers, request, status }) => {
      if (Number(headers["content-length"] ?? 0) > MAX_FILE_SIZE) {
        return status(413, { error: "file_too_large" });
      }
      const body = await request.arrayBuffer();
      if (body.byteLength > MAX_FILE_SIZE) {
        return status(413, { error: "file_too_large" });
      }
      if (body.byteLength < ENCRYPTION_OVERHEAD) {
        return status(422, { error: "invalid_request" });
      }
      const file = { id, itemId: query.item, info: headers[INFO_HEADER] };
      const existing = await findFile(userId, id);
      if (existing) {
        return existing.info === file.info && existing.itemId === file.itemId
          ? existing
          : status(409, { error: "file_exists" });
      }
      const key = fileKey(userId, id);
      await putObject(key, body);
      let error: Awaited<ReturnType<typeof addFile>>;
      try {
        error = await addFile({ ...file, userId, size: body.byteLength });
      } catch (cause) {
        if (!(await findFile(userId, id))) {
          await deleteObjects([key]);
        }
        throw cause;
      }
      if (error) {
        await deleteObjects([key]);
        return status(error === "storage_full" ? 409 : 404, { error });
      }
      return status(201, file);
    },
    {
      signedIn: true,
      parse: "none",
      params: paramsSchema,
      query: t.Object({ item: t.String({ format: "uuid" }) }),
      headers: t.Object({
        [INFO_HEADER]: base64({ minLength: 40, maxLength: 4096 }),
        "content-length": t.Optional(t.String()),
      }),
    },
  )
  .get(
    "/:id",
    async ({ userId, params: { id }, status }) => {
      if (!(await findFile(userId, id))) {
        return status(404, { error: "file_not_found" });
      }
      return new Response(await getObject(fileKey(userId, id)), {
        headers: {
          "content-type": "application/octet-stream",
          "content-disposition": "attachment",
          "cache-control": "private, no-store",
          "x-content-type-options": "nosniff",
        },
      });
    },
    { signedIn: true, params: paramsSchema },
  )
  .delete(
    "/:id",
    async ({ userId, params: { id }, status }) => {
      const rows = await db
        .delete(files)
        .where(ownFile(userId, id))
        .returning({ id: files.id });
      if (rows.length === 0) {
        return status(404, { error: "file_not_found" });
      }
      await deleteObjects([fileKey(userId, id)]);
      return status(204);
    },
    { signedIn: true, params: paramsSchema },
  );
