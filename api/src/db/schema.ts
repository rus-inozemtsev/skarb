/**
 * @see https://orm.drizzle.team/docs/sql-schema-declaration
 * @see https://orm.drizzle.team/docs/indexes-constraints
 */
import {
  foreignKey,
  index,
  integer,
  pgTable,
  primaryKey,
  text,
  timestamp,
  uuid,
} from "drizzle-orm/pg-core";

/** Vaults of the users. The key of a vault is encrypted with the master password on the client. */
export const vaults = pgTable("vaults", {
  userId: text("user_id").primaryKey(),
  scheme: integer("scheme").notNull(),
  salt: text("salt").notNull(),
  wrappedKey: text("wrapped_key").notNull(),
  /** Hint of the master password, encrypted with the secret of the service. */
  hint: text("hint"),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

/** Entries of the vaults. The data is encrypted with the key of the vault on the client. */
export const items = pgTable(
  "items",
  {
    userId: text("user_id")
      .notNull()
      .references(() => vaults.userId, { onDelete: "cascade" }),
    id: uuid("id").notNull(),
    data: text("data").notNull(),
    revision: integer("revision").notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [primaryKey({ columns: [table.userId, table.id] })],
);

/** Files of the entries. The info and the contents are encrypted with the key of the vault on the client. The contents are in the object storage. */
export const files = pgTable(
  "files",
  {
    userId: text("user_id").notNull(),
    id: uuid("id").notNull(),
    itemId: uuid("item_id").notNull(),
    info: text("info").notNull(),
    size: integer("size").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    primaryKey({ columns: [table.userId, table.id] }),
    foreignKey({
      columns: [table.userId, table.itemId],
      foreignColumns: [items.userId, items.id],
    }).onDelete("cascade"),
    index("files_item_index").on(table.userId, table.itemId),
  ],
);
