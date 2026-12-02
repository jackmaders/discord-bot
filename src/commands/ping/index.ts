import { Command } from "discord-hono";

import { discordFactory } from "@/shared/discord/command-slice.ts";
import type { CommandSlice } from "@/shared/discord/command-slice.ts";

const pingCommand = new Command("ping", "Check whether the bot is responsive."),
  handlePing = discordFactory.command(pingCommand, (ctx) => ctx.flags("EPHEMERAL").res("Pong!"));

/** Stateless `/ping` command slice. */
export const pingSlice: CommandSlice = {
  command: pingCommand,
  register(app) {
    app.command(pingCommand.toJSON().name, handlePing.handler);
  },
};
