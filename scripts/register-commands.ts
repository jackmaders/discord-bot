import { register } from "discord-hono";

import { COMMAND_SLICES } from "../src/app/command-slices.ts";

const applicationId = process.env["DISCORD_APPLICATION_ID"],
  botToken = process.env["DISCORD_BOT_TOKEN"],
  guildId = process.env["DISCORD_DEV_GUILD_ID"],
  isGlobal = process.argv.includes("--global");

if (!applicationId || !botToken) {
  throw new Error("DISCORD_APPLICATION_ID and DISCORD_BOT_TOKEN are required.");
}

const commands = COMMAND_SLICES.map((slice) => slice.command),
  targetGuildId = isGlobal ? undefined : guildId;

await register(commands, applicationId, botToken, targetGuildId);
