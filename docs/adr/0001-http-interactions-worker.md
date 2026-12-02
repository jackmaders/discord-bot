# ADR-0001: HTTP Interactions + Webhook Events on Cloudflare Workers

- **Status:** Accepted
- **Date:** 2026-12-02

## Context

Running a Discord bot on Cloudflare offers three main runtime architectures:

1. **Cloudflare Workers + HTTP Interactions + Webhook Events** (`Hono` + `discord-hono` + `discord-api-types/v10`).
2. **Cloudflare Durable Objects + Outbound WebSocket** to `wss://gateway.discord.gg`.
3. **Cloudflare Containers + Gateway** (`discord.js` / `seyfert`).

## Decision

Default to **Cloudflare Workers + HTTP Interactions + Webhook Events** (`Hono` + `discord-hono`).

- **Why:** Scales to zero on Cloudflare's Free tier ($0/mo), has <5ms cold starts, requires zero Docker in local dev or CI, and integrates natively with Drizzle + D1 and `@cloudflare/vitest-plugin`.
- **Why not Durable Objects Outbound WebSockets:** Cloudflare's WebSocket Hibernation API (`ctx.acceptWebSocket`) only supports _incoming_ WebSockets. An outgoing Gateway socket pins the DO in memory 24/7 (consuming ~83% of the Free daily GB-s limit for 1 shard), drops on deploys, and cannot run `discord.js` natively.
- **Why not Containers as the default:** Cloudflare Containers (Public Beta) has no Free tier (~$6.70–$7.50/mo minimum for an always-on Gateway container) and requires Docker locally.

## Consequences

- Bots built on this template handle slash/context commands, buttons, select menus, modals, autocomplete, and Discord Webhook Events (`APPLICATION_AUTHORIZED`, `ENTITLEMENT_*`).
- Interactions must respond within **3 seconds** (use `ctx.resDefer(...)` for `waitUntil` up to 30s; use Cloudflare Queues/Workflows for >30s).
- If a downstream bot strictly needs passive Gateway events (`MESSAGE_CREATE`, reactions, member joins, voice), add an opt-in **Cloudflare Container** sidecar running `@discordjs/core` or `discord.js` that forwards events into this Worker/D1 core.
