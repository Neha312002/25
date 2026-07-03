"use client";

import { AnimatePresence, motion } from "framer-motion";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import GameShell from "@/components/GameShell";
import { completeMission, getProgress } from "@/lib/game-progress";
import { playSound } from "@/lib/sounds";

type TerminalQuestion = {
  prompt: string;
  options: string[];
  answerIndex: number;
};

const questions: TerminalQuestion[] = [
  {
    prompt: "Neha's favourite hobby:",
    options: ["Reading", "Painting", "Cooking", "Dancing"],
    answerIndex: 2,
  },
  {
    prompt: "What is Neha's dream travel destination:",
    options: ["Bali", "Maldives", "Switzerland", "Goa"],
    answerIndex: 1,
  },
  {
    prompt: "Neha's go-to drink:",
    options: ["Lemon soda", "Coffee", "Coke", "Green tea"],
    answerIndex: 2,
  },
  {
    prompt: "Neha's favourite obsession:",
    options: ["Watching series", "Gifting cute things for loved one", "Collecting perfumes", "Travel reels"],
    answerIndex: 1,
  },
  {
    prompt: "Neha's comfort food:",
    options: ["Pasta", "Maggi", "Uppit prepared by herself", "Pizza"],
    answerIndex: 2,
  },
  {
    prompt: "Neha's OCD is:",
    options: ["Everything must be color sorted", "Can't use other washrooms", "No crumbs on table", "Needs perfect symmetry"],
    answerIndex: 1,
  },
  {
    prompt: "Neha's pet name called at home:",
    options: ["Kutty", "Putta", "Chinnu", "Papu"],
    answerIndex: 1,
  },
  {
    prompt: "Neha's favourite dish to eat:",
    options: ["Biryani", "Pani puri", "Pasta", "You"],
    answerIndex: 3,
  },
];

type LogEntry = {
  id: number;
  text: string;
  ok: boolean;
};

type QuizAnswerRecord = {
  prompt: string;
  selectedIndex: number;
  selectedOption: string;
  correctIndex: number;
  correctOption: string;
  isCorrect: boolean;
};

export default function ExcuseMissionPage() {
  const router = useRouter();
  const [index, setIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [done, setDone] = useState(false);
  const [feedback, setFeedback] = useState("Awaiting query input...");
  const [log, setLog] = useState<LogEntry[]>([]);
  const [selections, setSelections] = useState<number[]>([]);

  useEffect(() => {
    const progress = getProgress();
    if (!progress.dots) {
      router.push("/missions/dots");
    }
  }, [router]);

  const answer = (selected: number) => {
    if (done) {
      return;
    }

    const isCorrect = selected === questions[index].answerIndex;
    const nextScore = isCorrect ? score + 1 : score;
    const nextIndex = index + 1;
    const nextSelections = [...selections, selected];

    playSound(isCorrect ? "quiz-correct" : "quiz-wrong");

    if (nextIndex >= questions.length) {
      window.setTimeout(() => playSound(nextScore >= 5 ? "mission-complete" : "wrong"), 350);
    }

    setFeedback(isCorrect ? "ACCESS GRANTED" : "INCORRECT MEMORY");
    setLog((prev) => {
      const entry: LogEntry = {
        id: nextIndex,
        text: `Query ${index + 1}: ${isCorrect ? "ACCESS GRANTED" : "INCORRECT MEMORY"}`,
        ok: isCorrect,
      };
      return [...prev, entry].slice(-6);
    });

    setScore(nextScore);
    setSelections(nextSelections);
    setIndex(nextIndex);

    if (nextIndex >= questions.length) {
      setDone(true);
      if (nextScore >= 5) {
        completeMission("excuse");
      }

      const answerRecords: QuizAnswerRecord[] = questions.map((question, qIndex) => {
        const selectedIndex = nextSelections[qIndex] ?? -1;
        const safeSelectedIndex = selectedIndex >= 0 ? selectedIndex : 0;
        return {
          prompt: question.prompt,
          selectedIndex,
          selectedOption: question.options[safeSelectedIndex] ?? "Not answered",
          correctIndex: question.answerIndex,
          correctOption: question.options[question.answerIndex],
          isCorrect: selectedIndex === question.answerIndex,
        };
      });

      const payload = {
        id: `quiz-${Date.now()}`,
        createdAt: new Date().toISOString(),
        totalQuestions: questions.length,
        answeredCount: answerRecords.filter((item) => item.selectedIndex >= 0).length,
        rightCount: nextScore,
        wrongCount: questions.length - nextScore,
        pass: nextScore >= 5,
        answers: answerRecords,
      };

      void fetch("/api/events", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          eventName: "neha_quiz_submitted",
          payload,
        }),
      }).catch(() => {
        // Keep local mission flow unaffected if network/db write fails.
      });
    }
  };

  const answered = Math.min(index, questions.length);
  const progressPercent = (answered / questions.length) * 100;
  const current = questions[Math.min(index, questions.length - 1)];

  return (
    <GameShell
      title="Mission 3: Accessing Neha Database..."
      subtitle="8 security prompts. Minimum 5 correct to decrypt database."
    >
      <motion.section
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35 }}
        className="hud terminal-surface mb-4 p-4 text-sm"
        style={{
          background: "linear-gradient(180deg, rgba(0,13,22,0.92), rgba(1,6,12,0.96))",
          border: "1px solid rgba(0,217,255,0.26)",
          boxShadow: "0 8px 28px rgba(0,217,255,0.1), inset 0 0 0 1px rgba(255,255,255,0.03)",
        }}
      >
        <p
          style={{
            fontFamily: "var(--font-display)",
            fontSize: "0.58rem",
            letterSpacing: "0.18em",
            color: "rgba(0,217,255,0.78)",
          }}
        >
          NEHA.DATABASE :: ENCRYPTION-BYPASS
        </p>

        <div className="mt-3" style={{ height: 8, borderRadius: 999, background: "rgba(255,255,255,0.07)", overflow: "hidden" }}>
          <div
            style={{
              width: `${progressPercent}%`,
              height: "100%",
              borderRadius: 999,
              background: "linear-gradient(90deg,#00d9ff,#26f2b5)",
              boxShadow: "0 0 16px rgba(0,217,255,0.45)",
              transition: "width 260ms ease",
            }}
          />
        </div>

        <div className="mt-3" style={{ display: "grid", gridTemplateColumns: "repeat(3, minmax(0, 1fr))", gap: 8 }}>
          <div className="terminal-chip">
            <p style={{ fontFamily: "var(--font-display)", fontSize: "0.5rem", letterSpacing: "0.12em", color: "rgba(255,255,255,0.45)" }}>QUERY</p>
            <p style={{ color: "#c9f7ff", marginTop: 2 }}>{Math.min(index + 1, questions.length)}/{questions.length}</p>
          </div>
          <div className="terminal-chip">
            <p style={{ fontFamily: "var(--font-display)", fontSize: "0.5rem", letterSpacing: "0.12em", color: "rgba(255,255,255,0.45)" }}>CORRECT</p>
            <p style={{ color: "#26f2b5", marginTop: 2 }}>{score}</p>
          </div>
          <div className="terminal-chip">
            <p style={{ fontFamily: "var(--font-display)", fontSize: "0.5rem", letterSpacing: "0.12em", color: "rgba(255,255,255,0.45)" }}>STATUS</p>
            <AnimatePresence mode="wait">
              <motion.p
                key={feedback}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.2 }}
                style={{ color: feedback === "ACCESS GRANTED" ? "#26f2b5" : feedback === "INCORRECT MEMORY" ? "#ff6a7b" : "#9fd8e0", marginTop: 2 }}
              >
                {feedback}
              </motion.p>
            </AnimatePresence>
          </div>
        </div>
      </motion.section>

      <motion.section
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.05, duration: 0.35 }}
        className="hud terminal-surface mb-4 p-4 text-sm"
        style={{
          background: "radial-gradient(circle at top, rgba(0,217,255,0.12), rgba(0,0,0,0) 45%), rgba(5,8,16,0.88)",
          border: "1px solid rgba(0,217,255,0.18)",
        }}
      >
        {done ? (
          <>
            <p className="section-title">Terminal Summary</p>
            <p className="mt-2" style={{ color: "rgba(255,255,255,0.82)" }}>Validation score: {score}/8</p>
            <p className="mt-2" style={{ color: score >= 5 ? "#26f2b5" : "#ff6a7b" }}>
              {score >= 5
                ? "Database decrypted. Status: You know Neha surprisingly well."
                : "Decryption failed. Minimum 5 correct answers required."}
            </p>

            <div className="mt-4" style={{ display: "grid", gap: 10 }}>
              {questions.map((question, qIndex) => {
                const selectedIndex = selections[qIndex] ?? -1;
                const isCorrect = selectedIndex === question.answerIndex;
                const selectedText = selectedIndex >= 0 ? question.options[selectedIndex] : "Not answered";
                const correctText = question.options[question.answerIndex];

                return (
                  <div
                    key={`review-${qIndex}`}
                    style={{
                      borderRadius: 12,
                      border: `1px solid ${isCorrect ? "rgba(38,242,181,0.35)" : "rgba(255,106,123,0.35)"}`,
                      background: isCorrect ? "rgba(38,242,181,0.08)" : "rgba(255,106,123,0.08)",
                      padding: "10px 11px",
                    }}
                  >
                    <p style={{ color: "#d9f7ff", fontWeight: 600, fontSize: "0.82rem" }}>
                      Q{qIndex + 1}. {question.prompt}
                    </p>
                    <p className="mt-1" style={{ color: "rgba(255,255,255,0.8)", fontSize: "0.76rem" }}>
                      Your answer: {selectedText}
                    </p>
                    {!isCorrect && (
                      <p className="mt-1" style={{ color: "#9fffe2", fontSize: "0.76rem" }}>
                        Correct answer: {correctText}
                      </p>
                    )}
                    <p className="mt-1" style={{ color: isCorrect ? "#26f2b5" : "#ff6a7b", fontFamily: "var(--font-display)", fontSize: "0.62rem", letterSpacing: "0.08em" }}>
                      {isCorrect ? "RIGHT" : "WRONG"}
                    </p>
                  </div>
                );
              })}
            </div>
          </>
        ) : (
          <>
            <p className="section-title">Live Query</p>
            <p className="terminal-prompt mt-2" style={{ color: "#84e8ff" }}>
              &gt; QUERY_{index + 1}: {current.prompt}
              <span className="terminal-caret" />
            </p>
            <div className="mt-3 grid gap-2">
              {current.options.map((opt, optIndex) => (
                <motion.button
                  key={opt}
                  className="btn text-left"
                  onClick={() => answer(optIndex)}
                  type="button"
                  whileHover={{ y: -1 }}
                  whileTap={{ scale: 0.985 }}
                  style={{
                    border: "1px solid rgba(0,217,255,0.25)",
                    background: "linear-gradient(180deg, rgba(0,217,255,0.08), rgba(0,0,0,0.18))",
                    color: "#e8fdff",
                  }}
                >
                  [{String.fromCharCode(65 + optIndex)}] {opt}
                </motion.button>
              ))}
            </div>
          </>
        )}
      </motion.section>

      <motion.section
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1, duration: 0.35 }}
        className="hud terminal-surface mb-4 p-4 text-sm"
        style={{
          background: "rgba(5,10,18,0.86)",
          border: "1px solid rgba(255,255,255,0.08)",
        }}
      >
        <p className="section-title">Recent Access Logs</p>
        <div className="mt-3" style={{ display: "grid", gap: 6 }}>
          {log.length === 0 ? (
            <p style={{ color: "rgba(255,255,255,0.45)" }}>No logs yet. Start answering to initialize terminal output.</p>
          ) : (
            log.map((entry) => (
              <p key={entry.id} className="terminal-log-line" style={{ color: entry.ok ? "#26f2b5" : "#ff6a7b", fontFamily: "var(--font-display)", fontSize: "0.64rem", letterSpacing: "0.06em" }}>
                {entry.text}
              </p>
            ))
          )}
        </div>
      </motion.section>

      <div className="grid grid-cols-3 gap-2">
        <Link className="btn text-center" href="/hub">Hub</Link>
        <button
          className="btn"
          onClick={() => {
            setIndex(0);
            setScore(0);
            setDone(false);
            setFeedback("Awaiting query input...");
            setLog([]);
            setSelections([]);
          }}
          type="button"
        >
          Retry
        </button>
        <button className="btn" disabled={!done || score < 5} onClick={() => router.push("/missions/ride")} type="button">
          Next
        </button>
      </div>
    </GameShell>
  );
}
