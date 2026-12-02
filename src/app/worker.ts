import { Hono } from "hono";

import { verifyDiscordSignature } from "@/shared/discord/verify.ts";
import { parseWebhookEvent } from "@/shared/discord/webhook-events.ts";

import { createDiscordApp } from "./discord.ts";

const HTTP_BAD_REQUEST = 400,
  HTTP_UNAUTHORIZED = 401,
  HTTP_NO_CONTENT = 204,
  discordApp = createDiscordApp();

/** Root Hono Worker app mounting `/health`, `/interactions`, and `/webhooks/discord`. */
export const app = new Hono<{ Bindings: Env }>();

app.get("/health", (ctx) => ctx.json({ ok: true }));

app.post("/interactions", (ctx) => discordApp.fetch(ctx.req.raw, ctx.env, ctx.executionCtx));

app.post("/webhooks/discord", async (ctx) => {
  const rawBody = await ctx.req.text(),
    isValid = await verifyDiscordSignature({
      publicKeyHex: ctx.env.DISCORD_PUBLIC_KEY,
      rawBody,
      signatureHex: ctx.req.header("X-Signature-Ed25519"),
      timestamp: ctx.req.header("X-Signature-Timestamp"),
    });

  if (!isValid) {
    return ctx.text("Invalid request signature", HTTP_UNAUTHORIZED);
  }

  try {
    parseWebhookEvent(rawBody);
    return ctx.body(null, HTTP_NO_CONTENT);
  } catch (error) {
    return ctx.json({ error: String(error) }, HTTP_BAD_REQUEST);
  }
});
