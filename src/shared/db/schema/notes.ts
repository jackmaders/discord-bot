import { integer, sqliteTable, text } from "drizzle-orm/sqlite-core";
import { z } from "zod";

/** Notes table storing user-created notes per guild. */
export const notes = sqliteTable("notes", {
  createdAt: integer("created_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
  guildId: text("guild_id").notNull(),
  id: integer("id").primaryKey({ autoIncrement: true }),
  noteText: text("note_text").notNull(),
  userId: text("user_id").notNull(),
});

/** Zod schema validating note creation input. */
export const createNoteInputSchema = z.object({
  guildId: z.string().min(1),
  noteText: z
    .string()
    .trim()
    .min(1, "Note cannot be empty.")
    .max(500, "Note must be 500 characters or fewer."),
  userId: z.string().min(1),
});
