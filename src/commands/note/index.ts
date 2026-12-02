import { Command } from "discord-hono";

import { getDb } from "@/shared/db/index.ts";
import { createNoteInputSchema } from "@/shared/db/schema/index.ts";
import { discordFactory, type CommandSlice } from "@/shared/discord/command-slice.ts";

import { clearUserNotes, insertUserNote, listUserNotes } from "./api/notes-repo.ts";
import {
  buildNoteComponents,
  buildNoteModal,
  NOTE_CLEAR_ID,
  NOTE_MODAL_ID,
  NOTE_OPEN_MODAL_ID,
  NOTE_TEXT_INPUT_ID,
} from "./ui/note-components.ts";

const noteCommand = new Command("note", "View, add, or clear your personal notes in this server.");

function getActorIds(interaction: {
  guild_id?: string;
  member?: { user: { id: string } };
  user?: { id: string };
}) {
  return {
    guildId: interaction.guild_id ?? "dm",
    userId: interaction.member?.user.id ?? String(interaction.user?.id),
  };
}

function formatNotesMessage(items: ReadonlyArray<{ noteText: string }>) {
  if (items.length === 0) {
    return "You have no saved notes yet. Click **Add Note** to create one.";
  }
  const lines = items.map((item, index) => `${String(index + 1)}. ${item.noteText}`);
  return `**Your Notes:**\n${lines.join("\n")}`;
}

const handleNoteCommand = discordFactory.command(noteCommand, (ctx) => {
  const { guildId, userId } = getActorIds(ctx.interaction);
  return ctx.flags("EPHEMERAL").resDefer(async (deferredCtx) => {
    const db = getDb(deferredCtx.env.DB);
    const items = await listUserNotes({ db, guildId, userId });
    await deferredCtx.followup({
      components: buildNoteComponents(),
      content: formatNotesMessage(items),
    });
  });
});

/** Interactive D1-backed `/note` command slice. */
export const noteSlice: CommandSlice = {
  command: noteCommand,
  register(app) {
    app.command(noteCommand.toJSON().name, handleNoteCommand.handler);
    app.component(NOTE_OPEN_MODAL_ID, (ctx) => ctx.resModal(buildNoteModal()));
    app.component(NOTE_CLEAR_ID, async (ctx) => {
      const { guildId, userId } = getActorIds(ctx.interaction);
      const db = getDb(ctx.env.DB);
      await clearUserNotes({ db, guildId, userId });
      return ctx.update().res({
        components: buildNoteComponents(),
        content: formatNotesMessage([]),
      });
    });
    app.modal(NOTE_MODAL_ID, async (ctx) => {
      const { guildId, userId } = getActorIds(ctx.interaction);
      const rawNote = (ctx.var as Record<string, string | undefined>)[NOTE_TEXT_INPUT_ID];
      const parsed = createNoteInputSchema.safeParse({
        guildId,
        noteText: rawNote,
        userId,
      });

      if (!parsed.success) {
        const [firstIssue] = parsed.error.issues;
        return ctx.flags("EPHEMERAL").res(String(firstIssue?.message));
      }

      const db = getDb(ctx.env.DB);
      await insertUserNote({ db, ...parsed.data });
      return ctx.flags("EPHEMERAL").res("Saved your note!");
    });
  },
};
