import { NextResponse } from "next/server";
import { getDb, initDb } from "@/lib/db";

type EventCountRow = {
  event_name: string;
  total: number;
};

export async function GET() {
  const dbState = await initDb();

  if (!dbState.enabled) {
    return NextResponse.json({ ok: true, enabled: false, counters: [] });
  }

  const sql = getDb();

  if (!sql) {
    return NextResponse.json({ ok: true, enabled: false, counters: [] });
  }

  const rows = (await sql`
    SELECT event_name, COUNT(*)::int AS total
    FROM mission_events
    GROUP BY event_name
    ORDER BY total DESC, event_name ASC
  `) as EventCountRow[];

  return NextResponse.json({ ok: true, enabled: true, counters: rows });
}
