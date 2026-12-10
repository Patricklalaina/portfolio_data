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
// The app's queries use unqualified table names, so pin the schema on every new
// connection. A database restored from pg_dump through a pooled connection can
// otherwise leave an empty search_path behind ("no schema has been selected").
pool.on("connect", (client) => {
  client.query("SET search_path TO public").catch((err: Error) => {
    console.error("Could not set search_path:", err.message);
  });
});

pool.on("error", (err) => {
  console.error("Idle database client error (connection will be replaced):", err.message);
});
export const db = drizzle(pool, { schema });

export * from "./schema";
