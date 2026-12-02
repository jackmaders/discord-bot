import { noteSlice } from "@/commands/note/index.ts";
import { pingSlice } from "@/commands/ping/index.ts";
import type { CommandSlice } from "@/shared/discord/command-slice.ts";

/** Central registry of all enabled command slices. */
export const COMMAND_SLICES: readonly CommandSlice[] = [pingSlice, noteSlice];
