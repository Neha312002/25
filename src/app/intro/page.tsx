"use client";

import { motion, AnimatePresence } from "framer-motion";
import { useRef, useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { playSound } from "@/lib/sounds";

/* ─── DATA ─── */
const upgrades = [
  { label: "Sleep Module", status: "CRITICAL", note: "Not found. 25 years. Still missing." },
  { label: "Reply Speed", status: "UNSTABLE", note: "Ranges from instant to never." },
  { label: "Shirt Purchase", status: "FAILED", note: "Wants it. Reviews it. Closes tab." },
  { label: "Work-Life Balance", status: "ERROR", note: "Install failed. Reattempt: never." },
  { label: "Common Sense", status: "PARTIAL", note: "10% loaded. Rest is confidence." },
];

const bugs = [
  { code: "BUG-001", msg: "Says 'You should know' when asked anything at all." },
  { code: "BUG-002", msg: "Works weekends. Calls it 'light work'." },
  { code: "BUG-003", msg: "Watches romantic reels for 'research purposes'." },
  { code: "BUG-004", msg: "Delays buying things he clearly wants." },
  { code: "BUG-005", msg: "Busy busy !!. Always!!!." },
];

const scrapbookQuestions = [
  "I know I am special to you, but tell me how much special I am fast fast.",
  "Where do you want to go with me?",
  "What is the most irritating and annoying thing about me?",
  "What's the first thing or word that comes to your mind when you think of me?",
  "Which photo of me is your favorite and why?",
  "When did you realize I became important, or when did you feel you miss her?",
];

const SCRAPBOOK_STORAGE_KEY = "devos25-scrapbook-submissions";

const TOTAL_STEPS = 5;

const slideVariants = {
  enter: { opacity: 0, x: 40 },
  center: { opacity: 1, x: 0 },
  exit: { opacity: 0, x: -40 },
};

function GradientText({ children }: { children: React.ReactNode }) {
  return (
    <span
      style={{
        background: "linear-gradient(135deg, #ff2d9b 0%, #9b1fff 60%, #00d9ff 100%)",
        WebkitBackgroundClip: "text",
        WebkitTextFillColor: "transparent",
        backgroundClip: "text",
      }}
    >
      {children}
    </span>
  );
}

/* ─── STEP 1: Profile card ─── */
function StepProfile({ onNext }: { onNext: () => void }) {
  const cardRef = useRef<HTMLDivElement>(null);
  const [tilt, setTilt] = useState({ x: 0, y: 0 });

  const onMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = cardRef.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const x = ((e.clientX - r.left) / r.width - 0.5) * 14;
    const y = -((e.clientY - r.top) / r.height - 0.5) * 14;
    setTilt({ x, y });
  };

  return (
    <motion.div variants={slideVariants} initial="enter" animate="center" exit="exit"
      transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }} className="space-y-4">

      {/* 3D tilt hero card */}
      <div ref={cardRef} onMouseMove={onMouseMove} onMouseLeave={() => setTilt({ x: 0, y: 0 })}
        style={{
          perspective: "900px",
          cursor: "default",
        }}>
        <motion.div
          animate={{ rotateX: tilt.y, rotateY: tilt.x }}
          transition={{ type: "spring", stiffness: 180, damping: 22 }}
          style={{ transformStyle: "preserve-3d", borderRadius: 20 }}
          className="hud p-5 text-center"
        >
          <p className="section-title">System Announcement</p>
          <motion.div
            className="mx-auto mt-4 flex h-20 w-20 items-center justify-center rounded-full text-4xl"
            style={{ background: "rgba(255,45,155,0.1)", border: "1.5px solid rgba(255,45,155,0.4)" }}
            animate={{ y: [0, -8, 0] }} transition={{ repeat: Infinity, duration: 2.5, ease: "easeInOut" }}
          >
            🦸
          </motion.div>
          <h1 className="mt-4 text-3xl font-black" style={{ fontFamily: "var(--font-display)", letterSpacing: "0.05em" }}>
            <GradientText>DEVANAND v25.0</GradientText>
          </h1>
          <p className="mt-2 text-sm" style={{ color: "rgba(255,255,255,0.5)" }}>
            Successfully launched after 25 years of development.
          </p>

          <div className="mt-5 grid grid-cols-2 gap-2 text-left">
            {[
              ["ORIGIN", "Kolar"],
              ["LEGACY", "Mango Farm"],
              ["RIDER MODE", "Active"],
              ["WORK STATUS", "Extreme"],
              ["SLEEP STATUS", "404 Not Found"],
              ["SPECIAL?", "Obviously yes"],
            ].map(([label, val]) => (
              <div key={label} className="rounded-xl p-3"
                style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.07)" }}>
                <p style={{ fontFamily: "var(--font-display)", fontSize: "0.52rem", color: "var(--neon-pink)", letterSpacing: "0.14em" }}>{label}</p>
                <p className="mt-0.5 text-xs font-semibold" style={{ color: "rgba(255,255,255,0.85)" }}>{val}</p>
              </div>
            ))}
          </div>
        </motion.div>
      </div>

      <button className="btn" onClick={() => { playSound("tap"); onNext(); }} type="button">Continue →</button>
    </motion.div>
  );
}

/* ─── STEP 2: Upgrade log ─── */
function StepUpgrades({ onNext }: { onNext: () => void }) {
  return (
    <motion.div variants={slideVariants} initial="enter" animate="center" exit="exit"
      transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }} className="space-y-4">
      <div className="hud p-5">
        <p className="section-title">Upgrade Log — v25.0</p>
        <p className="mt-1 text-xs" style={{ color: "rgba(255,255,255,0.4)" }}>
          Scheduled patches that have been pending for years.
        </p>
        <div className="mt-4 space-y-3">
          {upgrades.map((item, i) => (
            <motion.div key={item.label}
              initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1, duration: 0.3 }}
              className="rounded-xl p-3"
              style={{ background: "var(--dark-3)", border: "1px solid var(--border)" }}>
              <div className="flex items-center justify-between gap-2">
                <p className="text-sm font-semibold" style={{ color: "rgba(255,255,255,0.9)" }}>{item.label}</p>
                <span className="rounded-full px-2 py-0.5 text-[0.6rem] font-bold"
                  style={{
                    background: item.status === "CRITICAL" ? "rgba(255,45,94,0.15)" :
                      item.status === "ERROR" ? "rgba(255,45,94,0.12)" :
                        item.status === "FAILED" ? "rgba(255,100,40,0.15)" : "rgba(255,213,0,0.12)",
                    color: item.status === "CRITICAL" || item.status === "ERROR" ? "#ff2d5e" :
                      item.status === "FAILED" ? "#ff8c3a" : "#ffd600",
                    border: `1px solid ${item.status === "CRITICAL" || item.status === "ERROR" ? "rgba(255,45,94,0.35)" :
                      item.status === "FAILED" ? "rgba(255,140,58,0.35)" : "rgba(255,214,0,0.3)"}`,
                    fontFamily: "var(--font-display)",
                    letterSpacing: "0.08em",
                  }}>{item.status}</span>
              </div>
              <p className="mt-1 text-xs" style={{ color: "rgba(255,255,255,0.45)" }}>{item.note}</p>
            </motion.div>
          ))}
        </div>
      </div>
      <button className="btn" onClick={onNext} type="button">Continue →</button>
    </motion.div>
  );
}

/* ─── STEP 3: Bug reports ─── */
function StepBugs({ onNext }: { onNext: () => void }) {
  const [acknowledged, setAcknowledged] = useState<Set<string>>(new Set());

  const ack = (code: string) => {
    playSound("tap");
    setAcknowledged((prev) => new Set([...prev, code]));
  };
  const allAcked = acknowledged.size === bugs.length;

  return (
    <motion.div variants={slideVariants} initial="enter" animate="center" exit="exit"
      transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }} className="space-y-4">
      <div className="hud p-5">
        <p className="section-title">Known Bug Reports</p>
        <p className="mt-1 text-xs" style={{ color: "rgba(255,255,255,0.4)" }}>
          Tap each bug to acknowledge it.
        </p>
        <div className="mt-4 space-y-2">
          {bugs.map((bug, i) => {
            const done = acknowledged.has(bug.code);
            return (
              <motion.button key={bug.code} type="button"
                initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.08 }}
                onClick={() => ack(bug.code)}
                className="w-full rounded-xl p-3 text-left transition-all"
                style={{
                  background: done ? "rgba(255,45,155,0.08)" : "var(--dark-3)",
                  border: `1px solid ${done ? "rgba(255,45,155,0.42)" : "var(--border)"}`,
                }}>
                <div className="flex items-start gap-2">
                  <span style={{
                    fontFamily: "var(--font-display)", fontSize: "0.55rem",
                    color: done ? "var(--neon-pink)" : "rgba(255,255,255,0.3)",
                    letterSpacing: "0.1em", marginTop: 2, flexShrink: 0,
                  }}>{done ? "✓ ACK" : bug.code}</span>
                  <p className="text-xs font-medium" style={{ color: done ? "rgba(255,255,255,0.55)" : "rgba(255,255,255,0.85)" }}>
                    {bug.msg}
                  </p>
                </div>
              </motion.button>
            );
          })}
        </div>
        {!allAcked && (
          <p className="mt-3 text-center text-xs" style={{ color: "rgba(255,255,255,0.3)" }}>
            Acknowledge all {bugs.length} bugs to continue.
          </p>
        )}
      </div>
      <button className="btn" onClick={onNext} disabled={!allAcked} type="button">
        All Bugs Acknowledged →
      </button>
    </motion.div>
  );
}

/* ─── STEP 4: Neha's review ─── */
function StepReview({ onNext }: { onNext: () => void }) {
  const [revealed, setRevealed] = useState(false);

  return (
    <motion.div variants={slideVariants} initial="enter" animate="center" exit="exit"
      transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }} className="space-y-4">
      <div className="hud p-5">
        <p className="section-title">Official Review</p>
        <p className="mt-1 text-xs" style={{ color: "rgba(255,255,255,0.4)" }}>
          Independent evaluation by: Neha
        </p>

        <div className="mt-4 rounded-2xl p-4"
          style={{ background: "var(--dark-3)", border: "1px solid var(--border)" }}>
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-full text-lg"
              style={{ background: "rgba(255,45,155,0.12)", border: "1px solid rgba(255,45,155,0.38)" }}>
              N
            </div>
            <div>
              <p className="text-sm font-bold">Neha</p>
              <p className="text-xs" style={{ color: "rgba(255,255,255,0.38)" }}>Verified Friend • 1 review</p>
            </div>
          </div>

          <div className="mt-3 flex gap-1">
            {[1, 2, 3, 4, 5].map((s) => (
              <motion.span key={s}
                initial={{ scale: 0, rotate: -20 }} animate={{ scale: 1, rotate: 0 }}
                transition={{ delay: 0.3 + s * 0.1, type: "spring", stiffness: 260 }}
                style={{ fontSize: "1.1rem" }}>
                ★
              </motion.span>
            ))}
          </div>

          <div className="mt-3 space-y-2 text-sm" style={{ color: "rgba(255,255,255,0.75)", lineHeight: 1.55 }}>
            <p>Doesn&apos;t talk much about Meee. Watches reels at 1 AM and calls it self-improvement/relaxation.</p>
            <p>Sees my messages &quot;in notifications &quot; only instead of just replying.</p>
            <p>Works so much that rest is now a foreign concept.</p>
            {revealed && (
              <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4 }}>
                <p className="mt-2 rounded-xl p-3 text-sm font-semibold"
                  style={{ background: "rgba(255,45,155,0.08)", border: "1px solid rgba(255,45,155,0.32)", color: "rgba(255,220,240,0.95)" }}>
                  And yet, somehow still my favourite person. Part of the best memories. Would not swap for anything.
                </p>
              </motion.div>
            )}
          </div>

          {!revealed && (
            <button type="button"
              className="mt-3 w-full rounded-xl py-2 text-xs font-bold"
              style={{ background: "rgba(255,45,155,0.1)", border: "1px solid rgba(255,45,155,0.35)", color: "rgba(255,150,200,0.9)", fontFamily: "var(--font-display)", letterSpacing: "0.1em" }}
              onClick={() => setRevealed(true)}>
              REVEAL FULL REVIEW
            </button>
          )}
        </div>
      </div>
      <button className="btn" onClick={onNext} type="button">Continue →</button>
    </motion.div>
  );
}

/* ─── STEP 5: Slam Book ─── */
function StepSlamBook({ onNext }: { onNext: () => void }) {
  const [currentQ, setCurrentQ] = useState(0);
  const [answers, setAnswers] = useState<string[]>(() => Array.from({ length: scrapbookQuestions.length }, () => ""));
  const [saved, setSaved] = useState(false);
  const done = currentQ >= scrapbookQuestions.length;

  const currentAnswer = answers[currentQ] ?? "";

  const setCurrentAnswer = (value: string) => {
    setAnswers((prev) => {
      const next = [...prev];
      next[currentQ] = value;
      return next;
    });
  };

  const next = () => {
    if (!currentAnswer.trim()) {
      return;
    }

    if (currentQ < scrapbookQuestions.length - 1) {
      setCurrentQ((p) => p + 1);
    } else {
      setCurrentQ(scrapbookQuestions.length);
    }
  };

  const saveAllAnswers = async () => {
    const questionAnswers = scrapbookQuestions.map((question, index) => ({
      question,
      answer: answers[index]?.trim() ?? "",
    }));

    const payload = {
      id: `sb-${Date.now()}`,
      createdAt: new Date().toISOString(),
      items: questionAnswers,
    };

    if (typeof window !== "undefined") {
      const raw = window.localStorage.getItem(SCRAPBOOK_STORAGE_KEY);
      const previous = raw ? JSON.parse(raw) as Array<unknown> : [];
      const nextSubmissions = Array.isArray(previous) ? [...previous, payload] : [payload];
      window.localStorage.setItem(SCRAPBOOK_STORAGE_KEY, JSON.stringify(nextSubmissions));
    }

    try {
      await fetch("/api/events", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          eventName: "scrapbook_submitted",
          payload,
        }),
      });
    } catch {
      // Keep local storage as source of truth if network/db is unavailable.
    }

    setSaved(true);
  };

  return (
    <motion.div variants={slideVariants} initial="enter" animate="center" exit="exit"
      transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }} className="space-y-4">
      <div className="hud p-5">
        <p className="section-title">Special Scrapbook</p>
        <p className="mt-1 text-xs" style={{ color: "rgba(255,255,255,0.4)" }}>
          No reveal mode now. Type your real answers.
        </p>

        {!done ? (
          <AnimatePresence mode="wait">
            <motion.div key={currentQ}
              initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -16 }}
              transition={{ duration: 0.28 }}
              className="mt-5">
              <p className="text-xs font-bold mb-1" style={{ color: "rgba(255,255,255,0.35)", fontFamily: "var(--font-display)", letterSpacing: "0.12em" }}>
                Q {String(currentQ + 1).padStart(2, "0")} / {String(scrapbookQuestions.length).padStart(2, "0")}
              </p>
              <div className="rounded-xl p-4 mb-3"
                style={{ background: "var(--dark-3)", border: "1px solid var(--border)" }}>
                <p className="text-base font-semibold" style={{ color: "rgba(255,255,255,0.92)" }}>
                  {scrapbookQuestions[currentQ]}
                </p>
              </div>

              <textarea
                value={currentAnswer}
                onChange={(e) => setCurrentAnswer(e.target.value)}
                placeholder="Type your answer here..."
                rows={4}
                style={{
                  width: "100%",
                  resize: "vertical",
                  borderRadius: 12,
                  border: "1px solid rgba(255,255,255,0.12)",
                  background: "rgba(255,255,255,0.04)",
                  color: "rgba(255,255,255,0.9)",
                  padding: "12px",
                  fontSize: "0.85rem",
                  outline: "none",
                }}
              />

              <button type="button" className="btn mt-3" onClick={next} disabled={!currentAnswer.trim()}>
                {currentQ < scrapbookQuestions.length - 1 ? "Next Question →" : "Finish Scrapbook →"}
              </button>
            </motion.div>
          </AnimatePresence>
        ) : (
          <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} className="mt-5 text-center">
            <p className="text-3xl mb-2">📋</p>
            <p className="text-sm font-semibold" style={{ color: "rgba(255,255,255,0.7)" }}>
              Scrapbook complete. Answers received successfully.
            </p>
            <p className="mt-1 text-xs" style={{ color: "rgba(255,255,255,0.35)" }}>
              Scrapbook saved successfully.
            </p>
            {!saved ? (
              <button type="button" className="btn mt-4" onClick={saveAllAnswers}>
                Save Answers
              </button>
            ) : (
              <p className="mt-3 text-xs" style={{ color: "rgba(0,230,118,0.85)", fontFamily: "var(--font-display)", letterSpacing: "0.08em" }}>
                SAVED ✓
              </p>
            )}
          </motion.div>
        )}
      </div>

      {done && (
        <button className="btn" onClick={onNext} type="button" disabled={!saved}>
          Start Missions →
        </button>
      )}
    </motion.div>
  );
}

/* ─── MAIN PAGE ─── */
const STAR_POSITIONS = [
  { x: 8, y: 12 }, { x: 23, y: 5 }, { x: 41, y: 18 }, { x: 67, y: 8 }, { x: 82, y: 22 },
  { x: 15, y: 35 }, { x: 55, y: 30 }, { x: 73, y: 45 }, { x: 90, y: 15 }, { x: 38, y: 55 },
  { x: 5, y: 68 }, { x: 28, y: 75 }, { x: 50, y: 62 }, { x: 78, y: 72 }, { x: 95, y: 50 },
  { x: 18, y: 88 }, { x: 44, y: 80 }, { x: 60, y: 92 }, { x: 85, y: 85 }, { x: 12, y: 52 },
  { x: 32, y: 42 }, { x: 66, y: 60 }, { x: 88, y: 38 }, { x: 48, y: 95 }, { x: 70, y: 28 },
  { x: 22, y: 20 }, { x: 58, y: 10 }, { x: 76, y: 55 }, { x: 35, y: 65 }, { x: 92, y: 78 },
];

const INTRO_PARTICLES = [
  { x: 10, y: 14, s: 3 }, { x: 19, y: 28, s: 2 }, { x: 31, y: 18, s: 2 }, { x: 44, y: 24, s: 3 },
  { x: 57, y: 16, s: 2 }, { x: 68, y: 30, s: 3 }, { x: 80, y: 22, s: 2 }, { x: 88, y: 34, s: 3 },
  { x: 14, y: 52, s: 2 }, { x: 26, y: 60, s: 3 }, { x: 38, y: 49, s: 2 }, { x: 52, y: 58, s: 3 },
  { x: 64, y: 48, s: 2 }, { x: 76, y: 62, s: 3 }, { x: 90, y: 54, s: 2 }, { x: 22, y: 78, s: 3 },
  { x: 40, y: 82, s: 2 }, { x: 58, y: 76, s: 3 }, { x: 74, y: 86, s: 2 }, { x: 86, y: 74, s: 3 },
];

export default function IntroPage() {
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [launching, setLaunching] = useState(false);

  const next = () => {
    if (step < TOTAL_STEPS - 1) {
      setStep((s) => s + 1);
    } else {
      // rocket launch then navigate
      playSound("electric-charge");
      window.setTimeout(() => playSound("launch-whoosh"), 120);
      setLaunching(true);
    }
  };

  // Navigate after rocket animation finishes
  useEffect(() => {
    if (!launching) return;
    const t = window.setTimeout(() => router.push("/hub"), 2600);
    return () => window.clearTimeout(t);
  }, [launching, router]);

  const steps = [
    <StepProfile key="profile" onNext={next} />,
    <StepUpgrades key="upgrades" onNext={next} />,
    <StepBugs key="bugs" onNext={next} />,
    <StepReview key="review" onNext={next} />,
    <StepSlamBook key="slambook" onNext={next} />,
  ];

  return (
    <main className="game-shell pb-20" style={{ position: "relative" }}>
      {/* Animated ambient background */}
      <div style={{ position: "fixed", inset: 0, pointerEvents: "none", zIndex: 0, overflow: "hidden" }}>
        <motion.div
          animate={{ x: [0, 20, -8, 0], y: [0, -20, 12, 0], opacity: [0.18, 0.28, 0.2, 0.18] }}
          transition={{ duration: 15, repeat: Infinity, ease: "easeInOut" }}
          style={{
            position: "absolute",
            width: 320,
            height: 320,
            top: "-12%",
            right: "-12%",
            borderRadius: "50%",
            background: "radial-gradient(circle, rgba(0,217,255,0.22), transparent 68%)",
          }}
        />
        <motion.div
          animate={{ x: [0, -16, 6, 0], y: [0, 14, -10, 0], opacity: [0.16, 0.24, 0.16] }}
          transition={{ duration: 17, repeat: Infinity, ease: "easeInOut", delay: 1.2 }}
          style={{
            position: "absolute",
            width: 280,
            height: 280,
            bottom: "-10%",
            left: "-10%",
            borderRadius: "50%",
            background: "radial-gradient(circle, rgba(255,45,155,0.2), transparent 68%)",
          }}
        />

        {INTRO_PARTICLES.map((p, i) => (
          <motion.div
            key={`intro-particle-${i}`}
            animate={{ y: [0, -10, 0], opacity: [0.15, 0.55, 0.15], scale: [1, 1.2, 1] }}
            transition={{ duration: 2.8 + (i % 5) * 0.5, repeat: Infinity, delay: i * 0.08, ease: "easeInOut" }}
            style={{
              position: "absolute",
              left: `${p.x}%`,
              top: `${p.y}%`,
              width: p.s,
              height: p.s,
              borderRadius: "50%",
              background: i % 2 === 0 ? "rgba(0,217,255,0.8)" : "rgba(255,45,155,0.8)",
              boxShadow: i % 2 === 0 ? "0 0 8px rgba(0,217,255,0.75)" : "0 0 8px rgba(255,45,155,0.75)",
            }}
          />
        ))}

        <motion.div
          animate={{ y: ["-100%", "100%"] }}
          transition={{ duration: 7, repeat: Infinity, ease: "linear" }}
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            height: "20%",
            background: "linear-gradient(to bottom, transparent, rgba(0,217,255,0.05), transparent)",
          }}
        />
      </div>

      {/* Step indicator */}
      <div className="mb-4 flex items-center justify-between gap-2 px-1 pt-2" style={{ position: "relative", zIndex: 1 }}>
        <motion.p
          className="section-title"
          animate={{ opacity: [0.75, 1, 0.75] }}
          transition={{ duration: 2.4, repeat: Infinity, ease: "easeInOut" }}
        >
          Dev Profile — Intro
        </motion.p>
        <div className="flex gap-1.5">
          {Array.from({ length: TOTAL_STEPS }).map((_, i) => (
            <motion.div
              key={i}
              className="h-1.5 rounded-full"
              animate={{
                width: i === step ? 20 : 6,
                opacity: i <= step ? 1 : 0.55,
                scale: i === step ? [1, 1.08, 1] : 1,
              }}
              transition={{ duration: i === step ? 1.1 : 0.24, repeat: i === step ? Infinity : 0, ease: "easeInOut" }}
              style={{
                background: i <= step
                  ? "linear-gradient(90deg,#ff2d9b,#9b1fff)"
                  : "rgba(255,255,255,0.12)",
                boxShadow: i === step ? "0 0 12px rgba(255,45,155,0.55)" : "none",
              }}
            />
          ))}
        </div>
      </div>

      <div style={{ position: "relative", zIndex: 1 }}>
        <AnimatePresence mode="wait">
          {steps[step]}
        </AnimatePresence>
      </div>

      {/* ── ROCKET LAUNCH OVERLAY ── */}
      <AnimatePresence>
        {launching && (
          <motion.div
            key="rocket-launch"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            style={{
              position: "fixed", inset: 0, zIndex: 999,
              background: "#000",
              display: "flex", flexDirection: "column",
              alignItems: "center", justifyContent: "center",
              overflow: "hidden",
            }}
          >
            {/* Stars */}
            {STAR_POSITIONS.map((star, i) => (
              <motion.div key={i}
                initial={{ opacity: 0 }}
                animate={{ opacity: [0, 1, 0] }}
                transition={{ duration: 0.8, delay: i * 0.05, repeat: Infinity }}
                style={{
                  position: "absolute",
                  left: `${star.x}%`,
                  top: `${star.y}%`,
                  width: 2, height: 2,
                  borderRadius: "50%",
                  background: "#fff",
                  pointerEvents: "none",
                }}
              />
            ))}

            {/* Rocket */}
            <motion.div
              initial={{ y: 60, opacity: 0, scale: 0.8 }}
              animate={{ y: [60, 20, -window.innerHeight * 1.5], opacity: [0, 1, 1, 0], scale: [0.8, 1.1, 0.7] }}
              transition={{ duration: 2.2, ease: [0.2, 0, 0.8, 1], times: [0, 0.15, 1] }}
              style={{ position: "relative", display: "flex", flexDirection: "column", alignItems: "center", gap: 0 }}
            >
              {/* Rocket body */}
              <div style={{ fontSize: "5rem", lineHeight: 1, filter: "drop-shadow(0 0 20px rgba(255,140,0,0.9)) drop-shadow(0 0 40px rgba(255,45,155,0.6))" }}>
                🚀
              </div>

              {/* Flame */}
              <motion.div
                animate={{ scaleY: [1, 1.6, 0.8, 1.4, 1], opacity: [1, 0.8, 1] }}
                transition={{ duration: 0.18, repeat: Infinity }}
                style={{ marginTop: -8, fontSize: "2.2rem", lineHeight: 1 }}>
                🔥
              </motion.div>

              {/* Smoke trail */}
              {Array.from({ length: 8 }, (_, i) => (
                <motion.div key={i}
                  initial={{ opacity: 0.6, scale: 0.4, y: 0 }}
                  animate={{ opacity: 0, scale: 2.5, y: 60 + i * 20 }}
                  transition={{ duration: 1.2, delay: i * 0.1, repeat: Infinity, repeatDelay: 0.2 }}
                  style={{
                    position: "absolute",
                    top: "100%",
                    width: 18 + i * 4,
                    height: 18 + i * 4,
                    borderRadius: "50%",
                    background: `rgba(${160 + i * 8},${100 + i * 8},${60 + i * 8},0.45)`,
                    pointerEvents: "none",
                  }}
                />
              ))}
            </motion.div>

            {/* Launch text */}
            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: [0, 1, 1, 0], y: [20, 0, 0, -20] }}
              transition={{ duration: 2.2, times: [0, 0.2, 0.8, 1] }}
              style={{
                position: "absolute", bottom: "22%",
                fontFamily: "var(--font-display)", fontSize: "0.78rem",
                letterSpacing: "0.22em", color: "#fff",
                textShadow: "0 0 20px rgba(255,140,0,0.8)",
              }}
            >
              LAUNCHING MISSIONS...
            </motion.p>

            {/* Ground blast ring */}
            <motion.div
              initial={{ scale: 0, opacity: 0.9 }}
              animate={{ scale: [0, 3.5], opacity: [0.9, 0] }}
              transition={{ duration: 0.7, delay: 0.1 }}
              style={{
                position: "absolute", bottom: "28%",
                width: 80, height: 80, borderRadius: "50%",
                border: "3px solid rgba(255,140,0,0.9)",
                boxShadow: "0 0 30px rgba(255,140,0,0.6)",
                pointerEvents: "none",
              }}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </main>
  );
}
