import { discordFactory } from "@/shared/discord/command-slice.ts";

import { COMMAND_SLICES } from "./command-slices.ts";

/**
 * Creates the configured `discord-hono` app with all command slices mounted.
 *
 * @returns Configured `DiscordHono` instance.
 */
export function createDiscordApp() {
  const discordApp = discordFactory.discord({
    discordEnv: (env) => ({
      APPLICATION_ID: env.DISCORD_APPLICATION_ID,
      PUBLIC_KEY: env.DISCORD_PUBLIC_KEY,
      TOKEN: String(env.DISCORD_BOT_TOKEN),
    }),
  });
  for (const slice of COMMAND_SLICES) {
    slice.register(discordApp);
  }
  return discordApp;
}
