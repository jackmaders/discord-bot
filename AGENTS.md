<!--VITE PLUS START-->

# Using Vite+, the Unified Toolchain for the Web

This project is using Vite+, a unified toolchain built on top of Vite, Rolldown, Vitest, tsdown, Oxlint, Oxfmt, and Vite Task. Vite+ wraps runtime management, package management, and frontend tooling in a single global CLI called `vp`. Run `vp help` to print a list of commands and `vp <command> --help` for information about a specific command.

## Built-in Commands vs Scripts

`vp <name>` runs a built-in command. `vp run <name>` runs a `package.json` script or a `vite.config.ts` task. Check `package.json` and `vite.config.ts` first, and run `vp run <name>` when the project defines a script or task with that name.

## Running Scripts

Run TypeScript and JavaScript files with `vpx <file>`, for example `vpx ./scripts/register-commands.ts`.

## Review Checklist

- [ ] Run `vp install` after pulling remote changes and before getting started.
- [ ] Run `vp run check:full` and `vp test --coverage` to format, lint, type check and test changes.
- [ ] Run `vp run lint:exports` to verify no unused exports or files exist.
- [ ] If setup, runtime, or package-manager behavior looks wrong, run `vp env doctor` and include its output when asking for help.

<!--VITE PLUS END-->

## Context

This is a **Cloudflare Workers Discord bot** using **HTTP Interactions + Webhook Events** (`Hono` + `discord-hono` + `discord-api-types/v10` + Drizzle ORM + Cloudflare D1), not a Gateway `discord.js` process.

- When defining or changing domain terms, read [GLOSSARY.md](GLOSSARY.md) and [docs/agents/domain.md](docs/agents/domain.md).
- When designing command slices, routes, or D1 queries, read [docs/engineering/ARCHITECTURE.md](docs/engineering/ARCHITECTURE.md).
- When reviewing naming, error handling, or Knip export rules, read [docs/engineering/CODING_STANDARDS.md](docs/engineering/CODING_STANDARDS.md).
- When writing Workers integration tests, read [docs/engineering/TESTING.md](docs/engineering/TESTING.md).
- When adding Discord commands, components, modals, or webhook events, read [.agents/skills/discord-http-interactions/SKILL.md](.agents/skills/discord-http-interactions/SKILL.md).
