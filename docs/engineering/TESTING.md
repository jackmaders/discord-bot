# Testing

- **Runtime**: Tests run in Miniflare (`workerd`) via `@cloudflare/vitest-plugin` with real Drizzle D1 migrations (`tests/vitest/setup/workers.ts`).
- **Placement**: Colocate Workers tests under `src/**/__tests__/workers/*.spec.ts`.
- **Structure**: Follow Arrange / Act / Assert with branch-free `it()` bodies (`vitest/no-conditional-in-test`).
- **Signatures**: Use `createEd25519TestSigner()` from `@test/vitest/fixtures/ed25519.ts` for real Ed25519 request signing.
- **Coverage**: `vp test --coverage` enforces **100% per-file** V8 coverage across `src/**/*.ts` (excluding `src/shared/db/schema/**`).
