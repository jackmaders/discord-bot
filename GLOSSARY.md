# Glossary

- **Command Slice**: A self-contained Feature-Sliced Design module under `src/commands/<name>/` that owns a Discord command definition, its interaction/component/modal handlers, and its `CommandSlice` registration contract.
- **Database Schema**: Drizzle ORM SQLite table definitions under `src/shared/db/schema/` that map to Cloudflare D1 migrations.
- **Deferred Task**: An interaction response that immediately acknowledges Discord within 3 seconds (`resDefer`) and completes D1 or REST work inside `ctx.executionCtx.waitUntil(...)` (up to 30 seconds).
- **Interaction Guard**: An opt-in authorization helper under `src/shared/auth/` that verifies guild context, Discord permission bits, or role membership before executing a command.
- **Validation Schema**: A Zod v4 schema that validates external input (modal submissions, webhook payloads) at runtime boundaries.
- **Webhook Event**: An outgoing signed HTTP `POST` notification sent by Discord to `/webhooks/discord` (e.g., `APPLICATION_AUTHORIZED`, `ENTITLEMENT_CREATE`).
