/**
 * @see https://elysiajs.com/essential/validation.html
 * @see https://orm.drizzle.team/docs/insert#on-conflict-do-nothing
 */
import { and, eq } from "drizzle-orm";
import { Elysia, type Static, t } from "elysia";
import { db } from "../db/client";
import { files, vaults } from "../db/schema";
import { decryptHint, encryptHint } from "../hint";
import { base64 } from "../schemas";
import { deleteObjects, fileKey } from "../storage";
import { userPlugin } from "../user";

/** Fields of a vault that the API returns. */
const fields = {
  scheme: vaults.scheme,
  salt: vaults.salt,
  wrappedKey: vaults.wrappedKey,
  hint: vaults.hint,
};

/** Vault as the database stores it. */
type StoredVault = Pick<typeof vaults.$inferSelect, keyof typeof fields>;

/** Largest number of characters in a hint. */
const MAX_HINT_LENGTH = 200;

const wrappedKeySchema = base64({ minLength: 40, maxLength: 200 });
const vaultSchema = t.Object({
  scheme: t.Integer({ minimum: 1, maximum: 100 }),
  salt: base64({ minLength: 20, maxLength: 100 }),
  wrappedKey: wrappedKeySchema,
  hint: t.Optional(t.Nullable(t.String({ maxLength: MAX_HINT_LENGTH }))),
});

/** Encrypts the hint of a vault for the database. A vault without a hint gets null. */
async function encryptVault(
  userId: string,
  vault: Static<typeof vaultSchema>,
): Promise<StoredVault> {
  const hint = vault.hint ? await encryptHint(userId, vault.hint) : null;
  return { ...vault, hint };
}

/** Decrypts the hint of a vault for its user. */
async function decryptVault(
  userId: string,
  vault: StoredVault,
): Promise<StoredVault> {
  const hint = vault.hint && (await decryptHint(userId, vault.hint));
  return { ...vault, hint };
}

/** Routes of the vault with its encrypted key. */
export const vaultRoutes = new Elysia({ prefix: "/vault" })
  .use(userPlugin)
  .get(
    "/",
    async ({ userId }) => {
      const [vault] = await db
        .select(fields)
        .from(vaults)
        .where(eq(vaults.userId, userId));
      return { vault: vault ? await decryptVault(userId, vault) : null };
    },
    { signedIn: true },
  )
  .post(
    "/",
    async ({ userId, body, status }) => {
      const rows = await db
        .insert(vaults)
        .values({ userId, ...(await encryptVault(userId, body)) })
        .onConflictDoNothing()
        .returning(fields);
      return rows.length > 0
        ? status(201, { vault: await decryptVault(userId, rows[0]) })
        : status(409, { error: "vault_exists" });
    },
    { signedIn: true, body: vaultSchema },
  )
  .put(
    "/",
    async ({ userId, body, status }) => {
      const { previousKey, ...next } = body;
      const rows = await db
        .update(vaults)
        .set(await encryptVault(userId, next))
        .where(
          and(eq(vaults.userId, userId), eq(vaults.wrappedKey, previousKey)),
        )
        .returning(fields);
      return rows.length > 0
        ? { vault: await decryptVault(userId, rows[0]) }
        : status(409, { error: "vault_changed" });
    },
    {
      signedIn: true,
      body: t.Composite([
        vaultSchema,
        t.Object({ previousKey: wrappedKeySchema }),
      ]),
    },
  )
  .delete(
    "/",
    async ({ userId, status }) => {
      const deleted = await db.transaction(async (tx) => {
        await tx
          .select({ userId: vaults.userId })
          .from(vaults)
          .where(eq(vaults.userId, userId))
          .for("update");
        const attached = await tx
          .delete(files)
          .where(eq(files.userId, userId))
          .returning({ id: files.id });
        await tx.delete(vaults).where(eq(vaults.userId, userId));
        return attached;
      });
      await deleteObjects(deleted.map((file) => fileKey(userId, file.id)));
      return status(204);
    },
    { signedIn: true },
  );
