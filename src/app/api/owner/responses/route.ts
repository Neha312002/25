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

type QuizAnswer = {
  prompt: string;
  selectedIndex: number;
  selectedOption: string;
  correctIndex: number;
  correctOption: string;
  isCorrect: boolean;
};

type QuizSubmission = {
  id: string;
  createdAt: string;
  totalQuestions: number;
  answeredCount: number;
  rightCount: number;
  wrongCount: number;
  pass: boolean;
  answers: QuizAnswer[];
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

function toQuizSubmission(row: EventRow): QuizSubmission | null {
  const payload = row.payload as Partial<QuizSubmission> | null;
  if (!payload || typeof payload !== "object") return null;

  const answers = Array.isArray(payload.answers)
    ? payload.answers
        .map((item) => {
          if (!item || typeof item !== "object") return null;
          const typed = item as Partial<QuizAnswer>;
          if (typeof typed.prompt !== "string") return null;
          if (typeof typed.selectedOption !== "string") return null;
          if (typeof typed.correctOption !== "string") return null;
          if (typeof typed.selectedIndex !== "number") return null;
          if (typeof typed.correctIndex !== "number") return null;
          if (typeof typed.isCorrect !== "boolean") return null;

          return {
            prompt: typed.prompt,
            selectedIndex: typed.selectedIndex,
            selectedOption: typed.selectedOption,
            correctIndex: typed.correctIndex,
            correctOption: typed.correctOption,
            isCorrect: typed.isCorrect,
          };
        })
        .filter(Boolean) as QuizAnswer[]
    : [];

  if (answers.length === 0) return null;

  const totalQuestions = typeof payload.totalQuestions === "number" ? payload.totalQuestions : answers.length;
  const answeredCount = typeof payload.answeredCount === "number" ? payload.answeredCount : answers.filter((a) => a.selectedIndex >= 0).length;
  const rightCount = typeof payload.rightCount === "number" ? payload.rightCount : answers.filter((a) => a.isCorrect).length;
  const wrongCount = typeof payload.wrongCount === "number" ? payload.wrongCount : Math.max(0, totalQuestions - rightCount);

  return {
    id: typeof payload.id === "string" ? payload.id : `db-${row.id}`,
    createdAt: typeof payload.createdAt === "string" ? payload.createdAt : row.created_at,
    totalQuestions,
    answeredCount,
    rightCount,
    wrongCount,
    pass: typeof payload.pass === "boolean" ? payload.pass : rightCount >= 5,
    answers,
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
    WHERE event_name IN ('scrapbook_submitted', 'final_feedback_submitted', 'neha_quiz_submitted')
    ORDER BY created_at DESC
    LIMIT 300
  `) as EventRow[];

  const scrapbook: ScrapbookSubmission[] = [];
  const feedbacks: FinalFeedback[] = [];
  const quizzes: QuizSubmission[] = [];

  for (const row of rows) {
    if (row.event_name === "scrapbook_submitted") {
      const item = toScrapbookSubmission(row);
      if (item) scrapbook.push(item);
      continue;
    }

    if (row.event_name === "final_feedback_submitted") {
      const item = toFinalFeedback(row);
      if (item) feedbacks.push(item);
      continue;
    }

    if (row.event_name === "neha_quiz_submitted") {
      const item = toQuizSubmission(row);
      if (item) quizzes.push(item);
    }
  }

  return NextResponse.json({
    ok: true,
    enabled: true,
    scrapbook,
    feedbacks,
    quizzes,
  });
}
