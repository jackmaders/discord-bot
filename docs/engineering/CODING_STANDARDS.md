# Coding Standards

- **Identifiers**: Use descriptive names (`>= 2` chars, e.g., `ctx` instead of `c`) to satisfy `eslint(id-length)`.
- **No `console.*` in `src/`**: Rely on Cloudflare Workers observability/traces and structured `ApplicationError`s.
- **No Node.js built-ins in `src/`**: Keep `src/` 100% `workerd`-native (`scripts/` and `*.config.ts` are exempt).
- **Knip**: Every export must be reachable from `src/index.ts`, `scripts/register-commands.ts`, or test entrypoints. Never run `knip --fix`.
- **Checks**: Run `vp run check:full` and `vp run lint:exports` before committing.
