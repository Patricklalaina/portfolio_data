import { drizzle } from "drizzle-orm/node-postgres";
import pg from "pg";
import * as schema from "./schema";

const { Pool } = pg;

if (!process.env.DATABASE_URL) {
  throw new Error(
    "DATABASE_URL must be set. Did you forget to provision a database?",
  );
}

export const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  // Neon's free tier suspends the database after a few idle minutes and drops
  // open connections. Closing idle clients early avoids reusing dead ones.
  max: 5,
  idleTimeoutMillis: 30_000,
  connectionTimeoutMillis: 15_000,
});

// Without this listener, a connection dropped by the server while idle in the
// pool emits an unhandled "error" event and crashes the process. The pool
// discards that client and opens a fresh one on the next query.
pool.on("error", (err) => {
  console.error("Idle database client error (connection will be replaced):", err.message);
});
export const db = drizzle(pool, { schema });

export * from "./schema";
