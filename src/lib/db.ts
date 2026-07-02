import { neon } from "@neondatabase/serverless";

export function getDb() {
  const url = process.env.DATABASE_URL;

  if (!url) {
    return null;
  }

  return neon(url);
}

export async function initDb() {
  const sql = getDb();

  if (!sql) {
    return { enabled: false };
  }

  await sql`
    CREATE TABLE IF NOT EXISTS mission_events (
      id SERIAL PRIMARY KEY,
      event_name TEXT NOT NULL,
      payload JSONB NOT NULL DEFAULT '{}'::jsonb,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `;

  return { enabled: true };
}
