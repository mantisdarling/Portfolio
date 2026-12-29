import "server-only";
import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";
import { getEnv } from "@/lib/env";
import * as schema from "./schema";

type DbInstance = ReturnType<typeof drizzle<typeof schema>>;

let cachedDb: DbInstance | null = null;

/**
 * Returns a Drizzle client backed by Neon's serverless HTTP driver
 * (stateless pooling, safe across serverless invocations with zero
 * connection exhaustion). Returns null if DATABASE_URL is unset locally.
 */
export function getDb(): DbInstance | null {
  if (cachedDb) return cachedDb;

  const { DATABASE_URL } = getEnv();
  if (!DATABASE_URL) return null;

  const sql = neon(DATABASE_URL);
  cachedDb = drizzle(sql, { schema });
  return cachedDb;
}
