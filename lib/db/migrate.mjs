#!/usr/bin/env node
/**
 * Runs idempotent CREATE TABLE IF NOT EXISTS for all schema tables.
 * Runs at API startup on Render (see backend/api-server/Dockerfile.render).
 */
// Prefer IPv4 DNS answers; some hosting networks can't reach IPv6 addresses.
import { setDefaultResultOrder } from "node:dns";
setDefaultResultOrder("ipv4first");

import pg from "pg";

const { Pool } = pg;

const url = process.env.DATABASE_URL;
if (!url) {
  console.error("DATABASE_URL is not set");
  process.exit(1);
}

// Neon (and any hosted Postgres) needs TLS; a local database usually has none.
const isLocal = /@(localhost|127\.0\.0\.1)[:/]|sslmode=disable/.test(url);

const pool = new Pool({
  connectionString: url,
  ssl: isLocal ? false : { rejectUnauthorized: false },
  // Some hosts can't reach IPv6 addresses; force IPv4.
  family: 4,
});

const sql = `
-- Schema-qualified on purpose: works even if the session's search_path is empty.
CREATE SCHEMA IF NOT EXISTS public;
CREATE TABLE IF NOT EXISTS public.contact_messages (
  id         SERIAL PRIMARY KEY,
  name       TEXT        NOT NULL,
  email      TEXT        NOT NULL,
  message    TEXT        NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.portfolio_sections (
  section    TEXT        PRIMARY KEY,
  data       JSONB       NOT NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.resume_file (
  id          INTEGER     PRIMARY KEY,
  content     TEXT        NOT NULL,
  size        INTEGER     NOT NULL,
  uploaded_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.project_images (
  id           TEXT        PRIMARY KEY,
  content      TEXT        NOT NULL,
  content_type TEXT        NOT NULL,
  size         INTEGER     NOT NULL,
  uploaded_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
`;

try {
  await pool.query(sql);
  console.log("Migration complete — all tables ensured.");
} catch (err) {
  console.error("Migration failed:", err.message);
  process.exit(1);
} finally {
  await pool.end();
}
