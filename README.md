# discord-bot

Reusable **Cloudflare Workers Discord Bot** template built with **Vite+ (`vp`)**, **Hono**, **discord-hono**, **discord-api-types/v10**, **Drizzle ORM + Cloudflare D1**, and **@cloudflare/vitest-plugin** (100% per-file coverage).

Sister template to [`vite-plus`](https://github.com/jackmaders/vite-plus).

## Quick Start

```bash
vp create github:jackmaders/discord-bot
cd <your-bot-name>
vp install
cp .dev.vars.example .dev.vars
```

See [docs/SETUP.md](docs/SETUP.md) for full Discord Developer Portal, D1, Wrangler, and GitHub setup instructions.

## Common Commands

- `vp run dev` — Start local Wrangler dev server
- `vp run register-commands` — Register slash commands (guild if `DISCORD_DEV_GUILD_ID` is set, or pass `--global`)
- `vp run db:generate` — Generate Drizzle SQL migrations
- `vp run db:migrate` — Apply local D1 migrations
- `vp run check:full` — Run `oxfmt`, type-aware `oxlint`, FSD layer checks, and TypeScript check
- `vp run lint:exports` — Run `knip` unused-export/file checks
- `vp test --coverage` — Run Workers integration tests in Miniflare with 100% per-file coverage
- `vp run deploy --dry-run` — Verify Wrangler production bundle
