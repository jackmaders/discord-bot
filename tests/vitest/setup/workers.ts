import { applyD1Migrations } from "cloudflare:test";
import type { D1Migration } from "cloudflare:test";
import { env } from "cloudflare:workers";
import { afterEach, beforeAll } from "vite-plus/test";

import { getDb } from "@/shared/db/index.ts";
import { notes } from "@/shared/db/schema/index.ts";

interface TestEnv {
  DB: D1Database;
  TEST_MIGRATIONS?: D1Migration[];
}

const testEnv = env as unknown as TestEnv;

beforeAll(async () => {
  await applyD1Migrations(testEnv.DB, testEnv.TEST_MIGRATIONS ?? []);
});

afterEach(async () => {
  const db = getDb(testEnv.DB);
  await db.delete(notes);
});
