import { NextResponse } from "next/server";
import { z } from "zod";
import { getDb, initDb } from "@/lib/db";

const eventSchema = z.object({
  eventName: z.string().min(1).max(120),
  payload: z.record(z.string(), z.unknown()).optional(),
});

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  const parsed = eventSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json({ ok: false, error: "Invalid event payload" }, { status: 400 });
  }

  const dbState = await initDb();

  if (!dbState.enabled) {
    return NextResponse.json({ ok: true, stored: false, reason: "DATABASE_URL missing" });
  }

  const sql = getDb();

  if (!sql) {
    return NextResponse.json({ ok: true, stored: false, reason: "DB unavailable" });
  }

  const { eventName, payload } = parsed.data;

  await sql`
    INSERT INTO mission_events (event_name, payload)
    VALUES (${eventName}, ${JSON.stringify(payload ?? {})}::jsonb)
  `;

  return NextResponse.json({ ok: true, stored: true });
}
