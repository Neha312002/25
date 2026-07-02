"use client";

import { AnimatePresence, motion } from "framer-motion";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import GameShell from "@/components/GameShell";
import { completeMission, getProgress } from "@/lib/game-progress";
import { playSound, vibrate } from "@/lib/sounds";

type BombState = "idle" | "cut" | "boom";
type Bomb = { id: number; safe: boolean; state: BombState };

type PopupEvent = {
  id: number;
  type: "correct" | "wrong" | "fail" | "saved";
  title: string;
  body: string;
  emoji: string;
};

// Fixed static layout — 5 safe (true) and 4 danger (false) always in these positions
// Positions are shuffled once here at module level — never random at runtime
const STATIC_SAFE_MAP: boolean[] = [
  true, false, true, false, true,
  false, true, false, true,
];

const correctCards = [
  { title: "Wire Cut!", body: 'Neha says: "Not bad, Mr Hero."', emoji: "✂️" },
  { title: "Safe!", body: "Mission stability holding. Keep going.", emoji: "🟢" },
  { title: "Nice Move!", body: 'Neha: "Almost there, Commander."', emoji: "💪" },
  { title: "Perfect!", body: "Final bomb heartbeat slowing down.", emoji: "💚" },
  { title: "Last One Done!", body: "Chamber going dark... stand by.", emoji: "🏆" },
];

const wrongCards = [
  { title: "Wrong Wire!", body: "Neha got hurt!! Be careful. Mission stability decreased.", emoji: "💥" },
  { title: "Be Careful!", body: "Be careful commander... Neha is counting on you!!", emoji: "⚠️" },
  { title: "FINAL WARNING!", body: "One more mistake and the chamber collapses.", emoji: "🔴" },
];

export default function DotsMissionPage() {
  const router = useRouter();
  const popupCounterRef = useRef(0);
  const [bombs, setBombs] = useState<Bomb[]>([]);
  const [defused, setDefused] = useState(0);
  const [mistakes, setMistakes] = useState(0);
  const [flash, setFlash] = useState<"hurt" | "boom" | "saved" | null>(null);
  const [shake, setShake] = useState(false);
  const [completed, setCompleted] = useState(false);
  const [failed, setFailed] = useState(false);
  const [popup, setPopup] = useState<PopupEvent | null>(null);

  useEffect(() => {
    const progress = getProgress();
    if (!progress.mango) router.push("/missions/mango");
    const t = window.setTimeout(() => {
      setBombs(STATIC_SAFE_MAP.map((safe, i) => ({ id: i + 1, safe, state: "idle" })));
    }, 0);
    return () => window.clearTimeout(t);
  }, [router]);

  const showPopup = (event: Omit<PopupEvent, "id">) => {
    popupCounterRef.current += 1;
    setPopup({ ...event, id: popupCounterRef.current });
    window.setTimeout(() => setPopup(null), 2000);
  };

  const triggerShake = (mode: "hurt" | "boom") => {
    setFlash(mode);
    setShake(true);
    window.setTimeout(() => setShake(false), 440);
    window.setTimeout(() => setFlash(null), 740);
  };

  const hitBomb = (bomb: Bomb) => {
    if (completed || failed || bomb.state !== "idle") return;

    if (bomb.safe) {
      const next = defused + 1;
      playSound(next >= 5 ? "mission-complete" : "bomb-defuse");
      setBombs((prev) => prev.map((b) => (b.id === bomb.id ? { ...b, state: "cut" } : b)));
      setDefused(next);
      const card = correctCards[next - 1] ?? correctCards[0];
      showPopup({ type: "correct", title: card.title, body: card.body, emoji: card.emoji });

      if (next >= 5) {
        setFlash("saved");
        window.setTimeout(() => {
          completeMission("dots");
          setCompleted(true);
          setPopup(null);
          showPopup({ type: "saved", emoji: "👧💖", title: "Mission Completed", body: "You saved Neha." });
        }, 3000);
      }
    } else {
      const next = mistakes + 1;
      playSound(next >= 3 ? "bomb-explode" : "wrong");
      vibrate(next >= 3 ? [80, 60, 120, 60, 180] : [60, 40, 80]);
      setMistakes(next);
      setBombs((prev) => prev.map((b) => (b.id === bomb.id ? { ...b, state: "boom" } : b)));
      const card = wrongCards[Math.min(next - 1, wrongCards.length - 1)];
      if (next >= 3) {
        triggerShake("boom");
        showPopup({ type: "fail", emoji: "💥", title: "Mission Failed", body: "Neha is still waiting. Retry." });
        window.setTimeout(() => setFailed(true), 600);
      } else {
        triggerShake("hurt");
        showPopup({ type: "wrong", emoji: card.emoji, title: card.title, body: card.body });
      }
    }
  };

  const reset = () => {
    setBombs(STATIC_SAFE_MAP.map((safe, i) => ({ id: i + 1, safe, state: "idle" })));
    setDefused(0);
    setMistakes(0);
    setFlash(null);
    setShake(false);
    setCompleted(false);
    setFailed(false);
    setPopup(null);
  };

  return (
    <GameShell
      title="Mission 2: Save Neha"
      subtitle="Neha is trapped inside a bomb chamber. Defuse 5 bombs. You only get 3 mistakes."
    >
      {/* Status bar */}
      <section className="hud mb-4 p-4">
        <p className="section-title mb-3">Emergency Transmission</p>
        <p className="text-sm text-rose-300 mb-1">Alert!! Neha is trapped inside a bomb chamber.</p>
        <p className="text-xs mb-4" style={{ color: "rgba(255,255,255,0.45)" }}>
          The commander Dev... the mission starts NOWWW.
        </p>
        <div className="grid grid-cols-2 gap-2">
          <div className="rounded-xl p-3" style={{ border: "1px solid rgba(255,255,255,0.09)", background: "rgba(255,255,255,0.035)" }}>
            <p style={{ fontFamily: "var(--font-display)", fontSize: "0.54rem", letterSpacing: "0.18em", color: "rgba(255,255,255,0.35)" }}>DEFUSED</p>
            <p style={{ fontFamily: "var(--font-display)", fontSize: "1.6rem", fontWeight: 900, color: "#00e676" }}>{defused}/5</p>
          </div>
          <div className="rounded-xl p-3" style={{ border: "1px solid rgba(255,255,255,0.09)", background: "rgba(255,255,255,0.035)" }}>
            <p style={{ fontFamily: "var(--font-display)", fontSize: "0.54rem", letterSpacing: "0.18em", color: "rgba(255,255,255,0.35)" }}>MISTAKES</p>
            <p style={{ fontFamily: "var(--font-display)", fontSize: "1.6rem", fontWeight: 900, color: "#ff3f54" }}>{mistakes}/3</p>
          </div>
        </div>
      </section>

      {/* Bomb chamber */}
      <section className={`hud mb-4 p-4 ${shake ? "bomb-shake" : ""}`}>
        <div className="bomb-scene">
          <div className={`bomb-overlay ${flash === "hurt" ? "bomb-overlay-hurt" : flash === "boom" ? "bomb-overlay-boom" : flash === "saved" ? "bomb-overlay-saved" : ""}`} />

          {/* Neha */}
          <div className="bomb-neha-panel">
            <div className={`bomb-neha-avatar ${completed ? "bomb-neha-avatar-safe" : flash === "hurt" || flash === "boom" ? "bomb-neha-avatar-hurt" : ""}`}>
              {completed ? "👧💖" : failed ? "😵" : "😨"}
            </div>
            <p className="bomb-neha-name">Neha</p>
            <p className="bomb-neha-state">
              {completed ? "Saved ✓" : failed ? "Still waiting..." : "Inside chamber"}
            </p>
          </div>

          {/* Bombs grid */}
          <div className="bomb-grid">
            {bombs.map((bomb) => (
              <motion.button
                key={bomb.id}
                type="button"
                className={`bomb-node ${bomb.state === "cut" ? "bomb-node-cut" : bomb.state === "boom" ? "bomb-node-boom" : ""}`}
                whileTap={bomb.state === "idle" ? { scale: 0.94 } : {}}
                onClick={() => hitBomb(bomb)}
                disabled={completed || failed || bomb.state !== "idle"}
              >
                <span className="bomb-wire bomb-wire-red" />
                <span className="bomb-wire bomb-wire-blue" />
                <span className="bomb-wire bomb-wire-yellow" />
                <span className="bomb-core">
                  {bomb.state === "cut" ? "✂️" : bomb.state === "boom" ? "💥" : "💣"}
                </span>
              </motion.button>
            ))}
          </div>
        </div>
      </section>

      {/* Navigation */}
      <div className="grid grid-cols-3 gap-2">
        <Link className="btn text-center" href="/hub">Hub</Link>
        <button className="btn" onClick={reset} type="button">Retry</button>
        <button className="btn" disabled={!completed} onClick={() => router.push("/missions/excuse")} type="button">
          Next
        </button>
      </div>

      {/* Click popup overlay */}
      <AnimatePresence>
        {popup && (
          <motion.div
            key={popup.id}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            style={{ position: "fixed", inset: 0, zIndex: 200, display: "flex", alignItems: "center", justifyContent: "center", padding: 24, pointerEvents: "none" }}
          >
            <motion.div
              initial={{ scale: 0.82, y: 18, opacity: 0 }}
              animate={{ scale: 1, y: 0, opacity: 1 }}
              exit={{ scale: 0.88, y: -12, opacity: 0 }}
              transition={{ type: "spring", stiffness: 340, damping: 28 }}
              style={{
                borderRadius: 24,
                padding: "26px 28px 22px",
                textAlign: "center",
                maxWidth: 300,
                width: "100%",
                pointerEvents: "none",
                backdropFilter: "blur(14px)",
                background: popup.type === "correct" || popup.type === "saved"
                  ? "rgba(0,20,10,0.94)"
                  : "rgba(20,4,4,0.94)",
                border: popup.type === "correct" || popup.type === "saved"
                  ? "1.5px solid rgba(0,230,118,0.45)"
                  : "1.5px solid rgba(255,45,94,0.48)",
                boxShadow: popup.type === "correct" || popup.type === "saved"
                  ? "0 8px 40px rgba(0,230,118,0.18)"
                  : "0 8px 40px rgba(255,45,94,0.22)",
              }}
            >
              <p style={{ fontSize: "3.2rem", lineHeight: 1, marginBottom: 10 }}>{popup.emoji}</p>
              <p style={{ fontFamily: "var(--font-display)", fontSize: "0.78rem", fontWeight: 700, letterSpacing: "0.14em",
                color: popup.type === "correct" || popup.type === "saved" ? "#00e676" : "#ff3f54",
                marginBottom: 8 }}>
                {popup.title}
              </p>
              <p style={{ fontSize: "0.82rem", color: "rgba(255,255,255,0.72)", lineHeight: 1.5 }}>{popup.body}</p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </GameShell>
  );
}
