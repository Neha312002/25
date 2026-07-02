import { NextResponse } from "next/server";
import { getDb, initDb } from "@/lib/db";

type EventRow = {
  id: number;
  event_name: string;
  payload: unknown;
  created_at: string;
};

type ScrapbookItem = {
  question: string;
  answer: string;
};

type ScrapbookSubmission = {
  id: string;
  createdAt: string;
  items: ScrapbookItem[];
};

type FinalFeedback = {
  id: string;
  createdAt: string;
  feedback: string;
};

function isAuthorized(req: Request): boolean {
  const ownerKey = process.env.OWNER_ACCESS_KEY;
  if (!ownerKey) return false;

  const incoming = req.headers.get("x-owner-key")?.trim();
  return incoming === ownerKey;
}

function toScrapbookSubmission(row: EventRow): ScrapbookSubmission | null {
  const payload = row.payload as Partial<ScrapbookSubmission> | null;
  if (!payload || typeof payload !== "object") return null;

  const items = Array.isArray(payload.items)
    ? payload.items
        .map((item) => {
          if (!item || typeof item !== "object") return null;
          const typed = item as Partial<ScrapbookItem>;
          if (typeof typed.question !== "string") return null;
          if (typeof typed.answer !== "string") return null;
          return { question: typed.question, answer: typed.answer };
        })
        .filter(Boolean) as ScrapbookItem[]
    : [];

  if (items.length === 0) return null;

  return {
    id: typeof payload.id === "string" ? payload.id : `db-${row.id}`,
    createdAt: typeof payload.createdAt === "string" ? payload.createdAt : row.created_at,
    items,
  };
}

function toFinalFeedback(row: EventRow): FinalFeedback | null {
  const payload = row.payload as Partial<FinalFeedback> | null;
  if (!payload || typeof payload !== "object") return null;

  if (typeof payload.feedback !== "string" || !payload.feedback.trim()) {
    return null;
  }

  return {
    id: typeof payload.id === "string" ? payload.id : `db-${row.id}`,
    createdAt: typeof payload.createdAt === "string" ? payload.createdAt : row.created_at,
    feedback: payload.feedback,
  };
}

export async function GET(req: Request) {
  if (!isAuthorized(req)) {
    return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  }

  const dbState = await initDb();
  if (!dbState.enabled) {
    return NextResponse.json({ ok: true, enabled: false, scrapbook: [], feedbacks: [] });
  }

  const sql = getDb();
  if (!sql) {
    return NextResponse.json({ ok: true, enabled: false, scrapbook: [], feedbacks: [] });
  }

  const rows = (await sql`
    SELECT id, event_name, payload, created_at
    FROM mission_events
    WHERE event_name IN ('scrapbook_submitted', 'final_feedback_submitted')
    ORDER BY created_at DESC
    LIMIT 300
  `) as EventRow[];

  const scrapbook: ScrapbookSubmission[] = [];
  const feedbacks: FinalFeedback[] = [];

  for (const row of rows) {
    if (row.event_name === "scrapbook_submitted") {
      const item = toScrapbookSubmission(row);
      if (item) scrapbook.push(item);
      continue;
    }

    if (row.event_name === "final_feedback_submitted") {
      const item = toFinalFeedback(row);
      if (item) feedbacks.push(item);
    }
  }

  return NextResponse.json({
    ok: true,
    enabled: true,
    scrapbook,
    feedbacks,
  });
}
