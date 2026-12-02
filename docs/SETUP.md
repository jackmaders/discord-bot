# Setup Guide

## 1. Create a New Bot from This Template

```bash
vp create github:jackmaders/discord-bot
cd <your-bot-name>
vp install
```

Update `package.json` (`"name"`) and `wrangler.jsonc` (`"name"` and D1 `database_name`s) to match your bot name.

## 2. Discord Developer Portal

1. Create an application at <https://discord.com/developers/applications>.
2. Copy **Application ID** and **Public Key** into `wrangler.jsonc` (or `.dev.vars` for local dev).
3. Under **Bot**, generate/copy the **Token** and store it in `.dev.vars` as `DISCORD_BOT_TOKEN` (and via `wrangler secret put DISCORD_BOT_TOKEN` for preview/production).
4. Once deployed (or tunneled locally), set:
   - **Interactions Endpoint URL**: `https://<your-worker-url>/interactions`
   - **Webhook Events URL** (optional): `https://<your-worker-url>/webhooks/discord`

## 3. Cloudflare D1 & Migrations

```bash
wrangler d1 create <your-bot>-dev
# Paste the returned database_id into wrangler.jsonc
vp run db:migrate --local
```

## 4. Register Slash Commands

```bash
# Guild-scoped (instant propagation in dev when DISCORD_DEV_GUILD_ID is set)
vp run register-commands

# Global (production)
vp run register-commands --global
```
