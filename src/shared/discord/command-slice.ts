import { createFactory } from "discord-hono";
import type { Command, DiscordHono } from "discord-hono";

/** Shared `discord-hono` factory bound to Cloudflare Worker `Env`. */
export const discordFactory = createFactory<{ Bindings: Env }>();

/** Self-contained FSD command slice contract mounted by `src/app/discord.ts`. */
export interface CommandSlice {
  /** Slash or context-menu command definition registered with Discord. */
  readonly command: Command;
  /** Mounts command, component, modal, and autocomplete handlers onto the app. */
  readonly register: (app: DiscordHono<{ Bindings: Env }>) => void;
}
