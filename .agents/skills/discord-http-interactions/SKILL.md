---
name: discord-http-interactions
description: Build Discord HTTP Interactions and Webhook Events on Cloudflare Workers using Hono, discord-hono, and discord-api-types/v10. Use when adding slash commands, context menus, buttons, modals, autocomplete, or Discord webhook event handlers.
---

# Discord HTTP Interactions on Cloudflare Workers

This repository runs on **Cloudflare Workers (`workerd`)**, NOT Node.js Gateway WebSockets.

- **Do NOT** import `discord.js` `Client` or open `wss://gateway.discord.gg` connections.
- **Do** use `discord-hono` (`discordFactory`), `Hono`, and `discord-api-types/v10`.

## Hard Platform Constraints

1. **3-second ACK**: Discord requires an HTTP response within 3 seconds. For any DB/REST work that could exceed ~1s, return `ctx.flags("EPHEMERAL").resDefer(async (deferredCtx) => { ... })`.
2. **30-second `waitUntil` wall-clock cap**: `resDefer` runs inside `ctx.executionCtx.waitUntil(...)` (30s max). Offload longer jobs or retries to Cloudflare Queues or Workflows.
3. **Identifier length (`oxlint`)**: Always name handler context `ctx` (never `c`) to satisfy `eslint(id-length)`.
4. **Raw body Ed25519 verification**:
   - `/interactions` is verified automatically by `discord-hono`.
   - `/webhooks/discord` must verify `X-Signature-Ed25519` and `X-Signature-Timestamp` against the raw body bytes using `verifyDiscordSignature` (`NODE-ED25519` Web Crypto) *before* parsing JSON.

## Adding a New Command Slice (FSD)

1. Create `src/commands/<name>/` with `api/`, `model/`, `ui/` as needed, and `index.ts` exporting `readonly <name>Slice: CommandSlice`.
2. Use `discordFactory` from `@/shared/discord/command-slice.ts` to define handlers.
3. Mount `<name>Slice` in `src/app/command-slices.ts` (`COMMAND_SLICES`).
4. Add Workers integration tests under `src/commands/<name>/__tests__/workers/<name>.spec.ts` using `createEd25519TestSigner()`.
5. Register updated commands with `vp run register-commands`.
