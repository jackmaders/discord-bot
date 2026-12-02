import { drizzle } from "drizzle-orm/d1";

/**
 * Creates a Drizzle ORM client bound to a Cloudflare D1 database.
 *
 * @param database - Cloudflare D1 database binding.
 *
 * @returns Typed Drizzle D1 database instance.
 */
export function getDb(database: D1Database) {
  return drizzle(database);
}

/** Typed Drizzle D1 database instance. */
export type Database = ReturnType<typeof getDb>;
