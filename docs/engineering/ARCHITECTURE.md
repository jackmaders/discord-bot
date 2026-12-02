# Architecture

## Layering (FSD)

```text
src/
├── index.ts          # Worker entrypoint
├── app/              # Composition root: Hono routes, DiscordHono setup, COMMAND_SLICES
├── commands/<name>/  # Isolated command slices (api/, model/, ui/, index.ts)
└── shared/           # Reusable auth guards, db/schema, discord helpers, errors
```

Import boundaries are enforced by `oxlint` in `vite.config.ts`:

- `shared/` and `commands/` cannot import `@/app` or `@/commands`.
- `app/` imports command slices only through `@/commands/<name>/index.ts`.
- Leaving a slice or segment must use `@/` path aliases.

## HTTP Routes

- `GET /health` — Health check (`{ ok: true }`).
- `POST /interactions` — Handled by `discord-hono` (Ed25519 verification + command/component/modal/autocomplete routing).
- `POST /webhooks/discord` — Verifies Ed25519 signature on raw body, then dispatches Discord Webhook Events.
