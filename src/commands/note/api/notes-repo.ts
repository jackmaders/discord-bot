import { and, desc, eq } from "drizzle-orm";

import type { Database } from "@/shared/db/index.ts";
import { notes } from "@/shared/db/schema/index.ts";

const MAX_LISTED_NOTES = 10;

/**
 * Lists the most recent notes for a user within a guild.
 *
 * @param options - Database, guild ID, and user ID.
 *
 * @returns Recent note records ordered newest first.
 */
export async function listUserNotes(options: { db: Database; guildId: string; userId: string }) {
  return options.db
    .select()
    .from(notes)
    .where(and(eq(notes.guildId, options.guildId), eq(notes.userId, options.userId)))
    .orderBy(desc(notes.createdAt))
    .limit(MAX_LISTED_NOTES);
}

/**
 * Inserts a new note for a user within a guild.
 *
 * @param options - Database, guild ID, user ID, and validated note text.
 */
export async function insertUserNote(options: {
  db: Database;
  guildId: string;
  noteText: string;
  userId: string;
}) {
  await options.db.insert(notes).values({
    guildId: options.guildId,
    noteText: options.noteText,
    userId: options.userId,
  });
}

/**
 * Deletes all notes belonging to a user within a guild.
 *
 * @param options - Database, guild ID, and user ID.
 */
export async function clearUserNotes(options: { db: Database; guildId: string; userId: string }) {
  await options.db
    .delete(notes)
    .where(and(eq(notes.guildId, options.guildId), eq(notes.userId, options.userId)));
}
