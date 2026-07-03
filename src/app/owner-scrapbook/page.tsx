"use client";

import { useState } from "react";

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

export default function OwnerScrapbookPage() {
  const [ownerKey, setOwnerKey] = useState("");
  const [submissions, setSubmissions] = useState<ScrapbookSubmission[]>([]);
  const [feedbacks, setFeedbacks] = useState<FinalFeedback[]>([]);
  const [quizzes, setQuizzes] = useState<QuizSubmission[]>([]);
  const [status, setStatus] = useState<"idle" | "loading" | "ok" | "error">("idle");
  const [error, setError] = useState("");

  const loadResponses = async () => {
    if (!ownerKey.trim()) {
      setStatus("error");
      setError("Enter owner access key first.");
      return;
    }

    setStatus("loading");
    setError("");

    try {
      const res = await fetch("/api/owner/responses", {
        method: "GET",
        headers: {
          "x-owner-key": ownerKey.trim(),
        },
      });

      const data = await res.json();

      if (!res.ok || !data.ok) {
        setStatus("error");
        setError(data?.error === "Unauthorized" ? "Invalid owner key." : "Unable to load responses.");
        return;
      }

      setSubmissions(Array.isArray(data.scrapbook) ? data.scrapbook : []);
      setFeedbacks(Array.isArray(data.feedbacks) ? data.feedbacks : []);
      setQuizzes(Array.isArray(data.quizzes) ? data.quizzes : []);
      setStatus("ok");
    } catch {
      setStatus("error");
      setError("Network error while loading responses.");
    }
  };

  return (
    <main className="game-shell pb-20">
      <section className="hud p-5 mb-4">
        <p className="section-title">Private Owner View</p>
        <p className="mt-2 text-sm" style={{ color: "rgba(255,255,255,0.62)" }}>
          Enter owner key to read scrapbook answers and final feedback.
        </p>

        <div className="mt-3" style={{ display: "grid", gap: 10 }}>
          <input
            type="password"
            value={ownerKey}
            onChange={(e) => setOwnerKey(e.target.value)}
            placeholder="Owner access key"
            style={{
              width: "100%",
              borderRadius: 12,
              border: "1px solid rgba(255,255,255,0.12)",
              background: "rgba(255,255,255,0.04)",
              color: "rgba(255,255,255,0.9)",
              padding: "11px 12px",
              fontSize: "0.85rem",
              outline: "none",
            }}
          />
          <button type="button" className="btn" onClick={loadResponses}>
            {status === "loading" ? "Loading..." : "Load Private Responses"}
          </button>
          {status === "error" ? (
            <p className="text-xs" style={{ color: "#ff6a7b" }}>{error}</p>
          ) : null}
          {status === "ok" ? (
            <p className="text-xs" style={{ color: "rgba(0,230,118,0.85)", fontFamily: "var(--font-display)", letterSpacing: "0.08em" }}>ACCESS GRANTED</p>
          ) : null}
        </div>
      </section>

      <section className="hud p-5 mb-4">
        <p className="section-title">Scrapbook Answers</p>
        {status !== "ok" ? (
          <p className="mt-3 text-sm" style={{ color: "rgba(255,255,255,0.45)" }}>Unlock private access to view submissions.</p>
        ) : submissions.length === 0 ? (
          <p className="mt-3 text-sm" style={{ color: "rgba(255,255,255,0.45)" }}>No scrapbook submissions yet.</p>
        ) : (
          <div className="mt-3 space-y-4">
            {[...submissions].reverse().map((entry) => (
              <div
                key={entry.id}
                className="rounded-xl p-4"
                style={{ border: "1px solid rgba(255,255,255,0.1)", background: "rgba(255,255,255,0.03)" }}
              >
                <p style={{ fontFamily: "var(--font-display)", fontSize: "0.58rem", letterSpacing: "0.1em", color: "rgba(255,255,255,0.4)" }}>
                  {new Date(entry.createdAt).toLocaleString()}
                </p>
                <div className="mt-3 space-y-3">
                  {entry.items.map((item, index) => (
                    <div key={`${entry.id}-${index}`}>
                      <p className="text-xs" style={{ color: "rgba(255,200,230,0.9)", fontFamily: "var(--font-display)", letterSpacing: "0.05em" }}>
                        Q{index + 1}: {item.question}
                      </p>
                      <p className="text-sm mt-1" style={{ color: "rgba(255,255,255,0.86)", lineHeight: 1.6 }}>
                        {item.answer || "-"}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      <section className="hud p-5">
        <p className="section-title">Neha Database Quiz Attempts</p>
        {status !== "ok" ? (
          <p className="mt-3 text-sm" style={{ color: "rgba(255,255,255,0.45)" }}>Unlock private access to view quiz attempts.</p>
        ) : quizzes.length === 0 ? (
          <p className="mt-3 text-sm" style={{ color: "rgba(255,255,255,0.45)" }}>No quiz attempts yet.</p>
        ) : (
          <div className="mt-3 space-y-3">
            {[...quizzes].reverse().map((quiz) => (
              <div key={quiz.id} className="rounded-xl p-3" style={{ border: "1px solid rgba(255,255,255,0.1)", background: "rgba(255,255,255,0.03)" }}>
                <p style={{ fontFamily: "var(--font-display)", fontSize: "0.56rem", letterSpacing: "0.1em", color: "rgba(255,255,255,0.4)" }}>
                  {new Date(quiz.createdAt).toLocaleString()}
                </p>
                <p className="mt-1 text-sm" style={{ color: "rgba(255,255,255,0.9)" }}>
                  Answered: {quiz.answeredCount}/{quiz.totalQuestions} | Right: {quiz.rightCount} | Wrong: {quiz.wrongCount}
                </p>
                <p className="text-xs" style={{ color: quiz.pass ? "rgba(0,230,118,0.9)" : "#ff6a7b", fontFamily: "var(--font-display)", letterSpacing: "0.07em" }}>
                  {quiz.pass ? "PASS" : "FAIL"}
                </p>

                <div className="mt-2" style={{ display: "grid", gap: 8 }}>
                  {quiz.answers.map((answer, idx) => (
                    <div
                      key={`${quiz.id}-${idx}`}
                      style={{
                        borderRadius: 10,
                        border: `1px solid ${answer.isCorrect ? "rgba(0,230,118,0.35)" : "rgba(255,106,123,0.35)"}`,
                        background: answer.isCorrect ? "rgba(0,230,118,0.06)" : "rgba(255,106,123,0.06)",
                        padding: "8px 10px",
                      }}
                    >
                      <p className="text-xs" style={{ color: "rgba(255,255,255,0.85)", fontWeight: 600 }}>Q{idx + 1}. {answer.prompt}</p>
                      <p className="text-xs mt-1" style={{ color: "rgba(255,255,255,0.7)" }}>
                        Selected: {answer.selectedOption}
                      </p>
                      {!answer.isCorrect && (
                        <p className="text-xs mt-1" style={{ color: "#9fffe2" }}>
                          Correct: {answer.correctOption}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      <section className="hud p-5 mt-4">
        <p className="section-title">Final Gift Feedback</p>
        {status !== "ok" ? (
          <p className="mt-3 text-sm" style={{ color: "rgba(255,255,255,0.45)" }}>Unlock private access to view feedback.</p>
        ) : feedbacks.length === 0 ? (
          <p className="mt-3 text-sm" style={{ color: "rgba(255,255,255,0.45)" }}>No final-page feedback yet.</p>
        ) : (
          <div className="mt-3 space-y-3">
            {[...feedbacks].reverse().map((item) => (
              <div key={item.id} className="rounded-xl p-3" style={{ border: "1px solid rgba(255,255,255,0.1)", background: "rgba(255,255,255,0.03)" }}>
                <p style={{ fontFamily: "var(--font-display)", fontSize: "0.56rem", letterSpacing: "0.1em", color: "rgba(255,255,255,0.4)" }}>
                  {new Date(item.createdAt).toLocaleString()}
                </p>
                <p className="mt-1 text-sm" style={{ color: "rgba(255,255,255,0.86)", lineHeight: 1.6 }}>
                  {item.feedback}
                </p>
              </div>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
