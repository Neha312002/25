"use client";

import { AnimatePresence, motion } from "framer-motion";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import GameShell from "@/components/GameShell";
import { allMissionsDone, getProgress } from "@/lib/game-progress";
import { playSound } from "@/lib/sounds";

const FINAL_FEEDBACK_KEY = "devos25-final-feedbacks";
const BIRTHDAY_UNLOCK_AT = new Date("2026-07-13T00:00:00+05:30").getTime();

const rewards = [
  { icon: "👕", label: "Embroidered Shirt", sub: "The brown one. Finally.", color: "#ff8c00" },
  { icon: "⌚", label: "Samsung Watch", sub: "For keeping track of time in style.", color: "#00d9ff" },
  { icon: "🏍️", label: "It's a surprise!!", sub: "Will get it when you meet me.", color: "#ff2d9b" },
  { icon: "🎂", label: "Unlimited Me for life", sub: "i love you Devuuu 😘", color: "#9b1fff" },
];

const messageLines = [
  "Birthdays come once a year,",
  "but people like you don't.",
  "Thank you for every laugh,",
  "every conversation,",
  "every memory,",
  "and every little moment that slowly became important to me.",
  "I know life gets busy.",
  "Work gets stressful.",
  "Days become repetitive.",
  "So I wanted to create something you could come back to,",
  "something that would always remind you how loved and appreciated you are.",
  "I truly hope this birthday brings you peace,",
  "happiness,",
  "success,",
  "and everything your heart wishes for.",
  "And if someday you forget how amazing you are…",
  "just come back to this website.",
  "I'll remind you. ❤️",
];

/* ── tiny floating particle ── */
type Particle = { id: number; x: number; size: number; delay: number; duration: number; color: string };
const COLORS = ["#ff2d9b", "#9b1fff", "#00d9ff", "#ffd600", "#26f2b5", "#ff8c00"];

function useParticles(count: number): Particle[] {
  const [particles] = useState<Particle[]>(() =>
    Array.from({ length: count }, (_, i) => ({
      id: i,
      x: Math.random() * 100,
      size: 4 + Math.random() * 6,
      delay: Math.random() * 4,
      duration: 5 + Math.random() * 6,
      color: COLORS[Math.floor(Math.random() * COLORS.length)],
    }))
  );
  return particles;
}

function getCountdown(targetMs: number, nowMs: number) {
  const remaining = Math.max(0, targetMs - nowMs);
  const totalSec = Math.floor(remaining / 1000);
  const days = Math.floor(totalSec / 86400);
  const hours = Math.floor((totalSec % 86400) / 3600);
  const minutes = Math.floor((totalSec % 3600) / 60);
  const seconds = totalSec % 60;
  return { remaining, days, hours, minutes, seconds };
}

export default function FinalPage() {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [allowed] = useState(() => allMissionsDone(getProgress()));
  const [nowMs, setNowMs] = useState(() => Date.now());
  const [revealed, setRevealed] = useState<number[]>([]);
  const [giftFeedback, setGiftFeedback] = useState("");
  const [feedbackSaved, setFeedbackSaved] = useState(false);
  const [showConfetti, setShowConfetti] = useState(false);
  const [musicPlaying, setMusicPlaying] = useState(false);
  const [musicNeedsTap, setMusicNeedsTap] = useState(false);
  const particles = useParticles(22);
  const birthdayReached = nowMs >= BIRTHDAY_UNLOCK_AT;
  const countdown = getCountdown(BIRTHDAY_UNLOCK_AT, nowMs);

  useEffect(() => {
    const t = window.setTimeout(() => setShowConfetti(true), 600);
    return () => window.clearTimeout(t);
  }, []);

  useEffect(() => {
    const timer = window.setInterval(() => setNowMs(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    if (!allowed) return;
    const audio = audioRef.current;
    if (!audio) return;

    audio.volume = 0.5;
    audio.loop = false;

    void audio.play().then(() => {
      setMusicPlaying(true);
      setMusicNeedsTap(false);
    }).catch(() => {
      setMusicPlaying(false);
      setMusicNeedsTap(true);
    });

    return () => {
      audio.pause();
      audio.currentTime = 0;
    };
  }, [allowed]);

  const toggleMusic = async () => {
    const audio = audioRef.current;
    if (!audio) return;

    if (musicPlaying) {
      audio.pause();
      setMusicPlaying(false);
      return;
    }

    try {
      await audio.play();
      setMusicPlaying(true);
      setMusicNeedsTap(false);
    } catch {
      setMusicPlaying(false);
      setMusicNeedsTap(true);
    }
  };

  const revealReward = (i: number) => {
    if (!revealed.includes(i)) {
      playSound("sparkle");
      setRevealed((prev) => [...prev, i]);
    }
  };

  const saveFeedback = async () => {
    const text = giftFeedback.trim();
    if (!text) return;
    const payload = {
      id: `fb-${Date.now()}`,
      createdAt: new Date().toISOString(),
      feedback: text,
    };
    if (typeof window !== "undefined") {
      const raw = window.localStorage.getItem(FINAL_FEEDBACK_KEY);
      const previous = raw ? JSON.parse(raw) as Array<unknown> : [];
      const next = Array.isArray(previous) ? [...previous, payload] : [payload];
      window.localStorage.setItem(FINAL_FEEDBACK_KEY, JSON.stringify(next));
    }
    try {
      await fetch("/api/events", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ eventName: "final_feedback_submitted", payload }),
      });
    } catch { /* local fallback */ }
    setFeedbackSaved(true);
  };

  if (!allowed) {
    return (
      <GameShell title="Access Denied" subtitle="Complete all 4 missions to unlock this page.">
        <section className="hud p-4 text-sm">
          <p className="mt-2" style={{ color: "rgba(255,255,255,0.45)" }}>All 4 missions must be completed first.</p>
          <Link className="btn mt-4 inline-block text-center" href="/hub">Go to Dashboard</Link>
        </section>
      </GameShell>
    );
  }

  if (!birthdayReached) {
    return (
      <GameShell title="Birthday Locked" subtitle="Final page unlocks only on 13 July 2026.">
        <section className="hud p-4 text-sm">
          <p className="mt-2" style={{ color: "rgba(255,255,255,0.82)", lineHeight: 1.6 }}>
            All missions are complete. Nice work.
          </p>
          <p style={{ color: "rgba(255,255,255,0.55)", marginTop: 8 }}>
            Countdown: {countdown.days}d {String(countdown.hours).padStart(2, "0")}h {String(countdown.minutes).padStart(2, "0")}m {String(countdown.seconds).padStart(2, "0")}s
          </p>
          <Link className="btn mt-4 inline-block text-center" href="/hub">Back to Hub</Link>
        </section>
      </GameShell>
    );
  }

  return (
    <main style={{ minHeight: "100dvh", background: "#030308", fontFamily: "var(--font-body)", color: "#fff", overflowX: "hidden" }}>
      <audio ref={audioRef} src="/images/birthday.mp3" preload="auto" />

      <button
        type="button"
        onClick={toggleMusic}
        style={{
          position: "fixed",
          top: 14,
          right: 14,
          zIndex: 5,
          borderRadius: 999,
          border: "1px solid rgba(255,255,255,0.18)",
          background: "rgba(0,0,0,0.45)",
          color: musicPlaying ? "#26f2b5" : "rgba(255,255,255,0.78)",
          padding: "8px 12px",
          fontSize: "0.7rem",
          fontFamily: "var(--font-display)",
          letterSpacing: "0.08em",
          cursor: "pointer",
          backdropFilter: "blur(8px)",
        }}
        title={musicPlaying ? "Pause birthday music" : "Play birthday music"}
      >
        {musicPlaying ? "♫ MUSIC ON" : musicNeedsTap ? "▶ PLAY MUSIC" : "♫ MUSIC"}
      </button>

      {/* ── Ambient background orbs ── */}
      <div style={{ position: "fixed", inset: 0, pointerEvents: "none", zIndex: 0, overflow: "hidden" }}>
        <motion.div animate={{ scale: [1, 1.18, 1], opacity: [0.18, 0.3, 0.18] }} transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
          style={{ position: "absolute", top: "-10%", left: "-10%", width: 380, height: 380, borderRadius: "50%", background: "radial-gradient(circle, rgba(255,45,155,0.28), transparent 70%)" }} />
        <motion.div animate={{ scale: [1, 1.14, 1], opacity: [0.14, 0.24, 0.14] }} transition={{ duration: 10, repeat: Infinity, ease: "easeInOut", delay: 2 }}
          style={{ position: "absolute", bottom: "5%", right: "-12%", width: 340, height: 340, borderRadius: "50%", background: "radial-gradient(circle, rgba(155,31,255,0.26), transparent 70%)" }} />
        <motion.div animate={{ scale: [1, 1.1, 1], opacity: [0.1, 0.2, 0.1] }} transition={{ duration: 7, repeat: Infinity, ease: "easeInOut", delay: 4 }}
          style={{ position: "absolute", top: "40%", left: "30%", width: 260, height: 260, borderRadius: "50%", background: "radial-gradient(circle, rgba(0,217,255,0.18), transparent 70%)" }} />
      </div>

      {/* ── Floating particles ── */}
      <AnimatePresence>
        {showConfetti && particles.map((p) => (
          <motion.div key={p.id}
            initial={{ y: "110vh", x: `${p.x}vw`, opacity: 0, rotate: 0 }}
            animate={{ y: "-10vh", opacity: [0, 0.9, 0.9, 0], rotate: 360 }}
            transition={{ duration: p.duration, delay: p.delay, ease: "linear", repeat: Infinity, repeatDelay: p.delay }}
            style={{
              position: "fixed", width: p.size, height: p.size, borderRadius: "50%",
              background: p.color, boxShadow: `0 0 ${p.size * 2}px ${p.color}`,
              pointerEvents: "none", zIndex: 1,
            }}
          />
        ))}
      </AnimatePresence>

      <div style={{ position: "relative", zIndex: 2, maxWidth: 480, margin: "0 auto", padding: "0 14px 80px" }}>

        {/* ── HERO ── */}
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.6 }}
          style={{ paddingTop: 36, paddingBottom: 36, textAlign: "center" }}>

          {/* Mission badge */}
          <motion.div initial={{ opacity: 0, y: -12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2, duration: 0.5 }}
            style={{ display: "inline-flex", alignItems: "center", gap: 8, padding: "6px 18px", borderRadius: 999,
              background: "rgba(0,217,255,0.08)", border: "1px solid rgba(0,217,255,0.3)", marginBottom: 22 }}>
            <motion.span animate={{ scale: [1, 1.3, 1] }} transition={{ duration: 1.2, repeat: Infinity }}>✅</motion.span>
            <span style={{ fontFamily: "var(--font-display)", fontSize: "0.58rem", letterSpacing: "0.18em", color: "#00d9ff" }}>
              MISSION 25 — COMPLETE
            </span>
          </motion.div>

          {/* Glowing avatar */}
          <motion.div initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ delay: 0.3, type: "spring", stiffness: 180, damping: 18 }}
            style={{ position: "relative", display: "inline-block", marginBottom: 22 }}>
            {/* Pulse rings */}
            {[1, 2, 3].map((ring) => (
              <motion.div key={ring}
                animate={{ scale: [1, 1.6 + ring * 0.2], opacity: [0.35, 0] }}
                transition={{ duration: 2, delay: ring * 0.55, repeat: Infinity, ease: "easeOut" }}
                style={{
                  position: "absolute", inset: 0, borderRadius: "50%",
                  border: `1.5px solid rgba(255,45,155,${0.5 - ring * 0.1})`,
                  pointerEvents: "none",
                }}
              />
            ))}
            <div style={{
              width: 116, height: 116, borderRadius: "50%", overflow: "hidden",
              border: "3px solid transparent",
              backgroundImage: "linear-gradient(#030308,#030308), linear-gradient(135deg,#ff2d9b,#9b1fff,#00d9ff)",
              backgroundOrigin: "border-box",
              backgroundClip: "padding-box, border-box",
              boxShadow: "0 0 40px rgba(255,45,155,0.45), 0 0 80px rgba(155,31,255,0.2)",
            }}>
              <Image src="/images/dev.jpg" alt="Dev photo" width={116} height={116} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
            </div>
          </motion.div>

          {/* Title */}
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.45, duration: 0.55 }}>
            <motion.p style={{ fontFamily: "var(--font-display)", fontSize: "0.62rem", letterSpacing: "0.22em",
              color: "rgba(255,255,255,0.45)", marginBottom: 10 }}>
              🎉 BIRTHDAY UNLOCKED
            </motion.p>
            <h1 style={{ fontFamily: "var(--font-display)", fontSize: "clamp(2rem, 8vw, 2.8rem)", fontWeight: 900,
              lineHeight: 1.1, letterSpacing: "0.04em",
              background: "linear-gradient(135deg,#ff2d9b 0%,#9b1fff 50%,#00d9ff 100%)",
              WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", backgroundClip: "text",
              marginBottom: 8 }}>
              Happy 25th<br />Birthday, Dev
            </h1>
            <motion.div style={{ display: "flex", justifyContent: "center", gap: 6, fontSize: "1.8rem", marginTop: 10 }}>
              {["🎂", "🎊", "🎁", "🎈", "✨"].map((e, i) => (
                <motion.span key={i}
                  animate={{ y: [0, -10, 0], rotate: [0, i % 2 === 0 ? 15 : -15, 0] }}
                  transition={{ duration: 1.8 + i * 0.2, repeat: Infinity, delay: i * 0.22, ease: "easeInOut" }}>
                  {e}
                </motion.span>
              ))}
            </motion.div>
          </motion.div>
        </motion.div>

        {/* ── GIFTS ── */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.55, duration: 0.5 }}
          style={{ borderRadius: 24, border: "1px solid rgba(255,255,255,0.07)", background: "rgba(255,255,255,0.025)",
            backdropFilter: "blur(20px)", padding: "22px 18px", marginBottom: 16 }}>
          <p style={{ fontFamily: "var(--font-display)", fontSize: "0.58rem", letterSpacing: "0.2em",
            background: "linear-gradient(90deg,#ff2d9b,#9b1fff)", WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent", backgroundClip: "text", marginBottom: 4 }}>
            REWARDS UNLOCKED
          </p>
          <p style={{ fontSize: "0.72rem", color: "rgba(255,255,255,0.38)", marginBottom: 16 }}>Tap each gift to reveal it</p>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
            {rewards.map((reward, i) => {
              const open = revealed.includes(i);
              return (
                <motion.button key={reward.label} type="button"
                  onClick={() => revealReward(i)}
                  whileHover={{ y: -3 }}
                  whileTap={{ scale: 0.95 }}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.65 + i * 0.1, duration: 0.4 }}
                  style={{
                    borderRadius: 20, padding: "18px 14px", textAlign: "left", cursor: "pointer",
                    background: open
                      ? `linear-gradient(135deg, ${reward.color}18, ${reward.color}08)`
                      : "rgba(255,255,255,0.03)",
                    border: `1px solid ${open ? reward.color + "55" : "rgba(255,255,255,0.08)"}`,
                    boxShadow: open ? `0 0 20px ${reward.color}22` : "none",
                    transition: "all 0.3s",
                    position: "relative",
                    overflow: "hidden",
                  }}>
                  {open && (
                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                      style={{ position: "absolute", inset: 0, background: `radial-gradient(circle at 30% 30%, ${reward.color}12, transparent 60%)`, pointerEvents: "none" }} />
                  )}
                  <AnimatePresence mode="wait">
                    {open ? (
                      <motion.div key="open" initial={{ opacity: 0, scale: 0.7, rotate: -20 }} animate={{ opacity: 1, scale: 1, rotate: 0 }} transition={{ type: "spring", stiffness: 280, damping: 18 }}>
                        <p style={{ fontSize: "2.2rem", lineHeight: 1, marginBottom: 10 }}>{reward.icon}</p>
                        <p style={{ fontSize: "0.76rem", fontWeight: 700, color: "#fff", lineHeight: 1.35, marginBottom: 4 }}>{reward.label}</p>
                        <p style={{ fontSize: "0.65rem", color: "rgba(255,255,255,0.45)", lineHeight: 1.4 }}>{reward.sub}</p>
                      </motion.div>
                    ) : (
                      <motion.div key="closed" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                        <motion.p style={{ fontSize: "2.2rem", lineHeight: 1, marginBottom: 10 }}
                          animate={{ rotate: [0, -8, 8, -4, 4, 0] }}
                          transition={{ duration: 1.5, repeat: Infinity, repeatDelay: 2 }}>
                          🎁
                        </motion.p>
                        <p style={{ fontSize: "0.68rem", color: "rgba(255,255,255,0.28)", fontFamily: "var(--font-display)", letterSpacing: "0.08em" }}>
                          TAP TO OPEN
                        </p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.button>
              );
            })}
          </div>
        </motion.div>

        {/* ── LETTER ── */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.75, duration: 0.6 }}
          style={{
            borderRadius: 24, marginBottom: 16, overflow: "hidden",
            border: "1px solid rgba(255,45,155,0.2)",
            boxShadow: "0 0 60px rgba(255,45,155,0.08)",
          }}>
          {/* Letter header bar */}
          <div style={{
            padding: "16px 20px 14px",
            background: "linear-gradient(135deg, rgba(255,45,155,0.12), rgba(155,31,255,0.08))",
            borderBottom: "1px solid rgba(255,45,155,0.15)",
          }}>
            <p style={{ fontFamily: "var(--font-display)", fontSize: "0.58rem", letterSpacing: "0.2em",
              background: "linear-gradient(90deg,#ff2d9b,#9b1fff)", WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent", backgroundClip: "text" }}>
              FROM SOMEONE WHO PAYS ATTENTION
            </p>
          </div>

          <div style={{ padding: "22px 20px 24px", background: "rgba(8,4,14,0.96)", backdropFilter: "blur(20px)" }}>
            {/* Quote block */}
            <div style={{
              borderLeft: "3px solid rgba(255,45,155,0.6)",
              paddingLeft: 16, marginBottom: 24,
              background: "rgba(255,45,155,0.04)",
              borderRadius: "0 12px 12px 0",
              padding: "14px 14px 14px 18px",
            }}>
              {messageLines.map((line, i) => (
                <motion.p key={i}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.9 + i * 0.07, duration: 0.4 }}
                  style={{
                    fontSize: "0.84rem", lineHeight: 1.75,
                    color: i === messageLines.length - 1 ? "rgba(255,180,220,0.95)" : "rgba(255,255,255,0.78)",
                    fontWeight: i === messageLines.length - 1 ? 600 : 400,
                    fontStyle: "italic",
                  }}>
                  {line}
                </motion.p>
              ))}
            </div>

            {/* Closing note */}
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 2.4, duration: 0.8 }}>
              {/* Cute greeting card */}
              <div style={{
                borderRadius: 20, overflow: "hidden",
                background: "linear-gradient(135deg, rgba(255,45,155,0.13), rgba(155,31,255,0.1), rgba(0,217,255,0.07))",
                border: "1px solid rgba(255,45,155,0.35)",
                boxShadow: "0 0 40px rgba(255,45,155,0.12)",
              }}>
                {/* Top decorative strip */}
                <div style={{
                  height: 5,
                  background: "linear-gradient(90deg, #ff2d9b, #9b1fff, #00d9ff, #ff2d9b)",
                  backgroundSize: "200% 100%",
                  animation: "gradientShift 3s linear infinite",
                }} />

                <div style={{ padding: "22px 20px 20px", textAlign: "center" }}>
                  {/* Emoji row */}
                  <div style={{ fontSize: "1.9rem", letterSpacing: "0.12em", marginBottom: 16 }}>
                    {["🌸", "🎂", "✨", "🎊", "💖"].map((e, i) => (
                      <motion.span key={i}
                        animate={{ y: [0, -6, 0], scale: [1, 1.15, 1] }}
                        transition={{ duration: 1.6, delay: i * 0.18, repeat: Infinity, ease: "easeInOut" }}
                        style={{ display: "inline-block" }}>
                        {e}
                      </motion.span>
                    ))}
                  </div>

                  {/* Main wish */}
                  <p style={{
                    fontFamily: "var(--font-display)", fontWeight: 900,
                    fontSize: "clamp(1.1rem, 5vw, 1.45rem)", letterSpacing: "0.04em",
                    lineHeight: 1.3, marginBottom: 12,
                    background: "linear-gradient(135deg,#ff2d9b,#9b1fff,#00d9ff)",
                    WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", backgroundClip: "text",
                  }}>
                    Happy 25th Birthday,<br />Dev! 🎉
                  </p>

                  {/* Sweet note */}
                  <p style={{
                    fontSize: "0.88rem", lineHeight: 1.75,
                    color: "rgba(255,220,240,0.9)", fontStyle: "italic",
                    marginBottom: 18,
                  }}>
                    Wishing you a year full of joy,<br />
                    good rides, great food,<br />
                    and all the sleep you&apos;ve been missing. 🌙
                  </p>

                  {/* Signature */}
                  <div style={{
                    display: "inline-block",
                    padding: "10px 22px",
                    borderRadius: 999,
                    background: "rgba(255,45,155,0.12)",
                    border: "1px solid rgba(255,45,155,0.4)",
                  }}>
                    <p style={{ fontSize: "0.78rem", fontWeight: 700, color: "rgba(255,200,230,0.95)" }}>
                      With love — Neha ❤️
                    </p>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </motion.div>

        {/* ── FEEDBACK ── */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.9, duration: 0.5 }}
          style={{
            borderRadius: 24, border: "1px solid rgba(0,217,255,0.2)",
            background: "rgba(0,8,16,0.9)", backdropFilter: "blur(20px)", marginBottom: 20,
            overflow: "hidden",
          }}>
          <div style={{ padding: "16px 20px 14px", borderBottom: "1px solid rgba(0,217,255,0.1)",
            background: "linear-gradient(135deg, rgba(0,217,255,0.06), transparent)" }}>
            <p style={{ fontFamily: "var(--font-display)", fontSize: "0.58rem", letterSpacing: "0.2em", color: "rgba(0,217,255,0.8)" }}>
              DEVELOPER FEEDBACK CONSOLE
            </p>
          </div>
          <div style={{ padding: "18px 20px 22px" }}>
            <p style={{ fontSize: "0.84rem", color: "rgba(255,255,255,0.7)", lineHeight: 1.6, marginBottom: 4 }}>
              Final mission: DEVANAND OS 25.0 completed successfully.
            </p>
            <p style={{ fontSize: "0.84rem", color: "rgba(255,255,255,0.7)", lineHeight: 1.6, marginBottom: 4 }}>
              Before exiting the system, please leave feedback for the developer.
            </p>
            <p style={{ fontSize: "0.84rem", color: "rgba(255,190,220,0.9)", fontStyle: "italic", marginBottom: 14 }}>
              How was the special gift? Brief in your words, make it funny da.
            </p>
            <textarea
              value={giftFeedback}
              onChange={(e) => { setGiftFeedback(e.target.value); if (feedbackSaved) setFeedbackSaved(false); }}
              placeholder="Example: Gift was dangerous... now I have to act sweet for 2 business years."
              rows={4}
              style={{
                width: "100%", resize: "vertical", borderRadius: 14,
                border: "1px solid rgba(0,217,255,0.2)", background: "rgba(0,217,255,0.05)",
                color: "rgba(255,255,255,0.9)", padding: "12px 14px", fontSize: "0.85rem", outline: "none",
              }}
            />
            <motion.button type="button"
              whileHover={{ y: -2 }}
              whileTap={{ scale: 0.97 }}
              onClick={saveFeedback}
              disabled={!giftFeedback.trim()}
              style={{
                marginTop: 12, width: "100%", padding: "14px", borderRadius: 14,
                fontFamily: "var(--font-display)", fontSize: "0.7rem", fontWeight: 700,
                letterSpacing: "0.12em", cursor: giftFeedback.trim() ? "pointer" : "not-allowed",
                border: `1px solid ${giftFeedback.trim() ? "rgba(0,217,255,0.5)" : "rgba(255,255,255,0.08)"}`,
                background: giftFeedback.trim() ? "rgba(0,217,255,0.1)" : "transparent",
                color: giftFeedback.trim() ? "#00d9ff" : "rgba(255,255,255,0.25)",
                transition: "all 0.2s",
              }}>
              SUBMIT FEEDBACK
            </motion.button>
            {feedbackSaved ? (
              <motion.p initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }}
                style={{ marginTop: 10, fontSize: "0.68rem", color: "rgba(0,230,118,0.86)",
                  fontFamily: "var(--font-display)", letterSpacing: "0.1em", textAlign: "center" }}>
                ✓ FEEDBACK SAVED — THANK YOU
              </motion.p>
            ) : null}
          </div>
        </motion.div>

        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.1, duration: 0.5 }}>
          <Link href="/hub" style={{
            display: "block", width: "100%", padding: "14px", borderRadius: 14, textAlign: "center",
            fontFamily: "var(--font-display)", fontSize: "0.7rem", fontWeight: 700, letterSpacing: "0.14em",
            border: "1px solid rgba(255,255,255,0.1)", background: "rgba(255,255,255,0.03)",
            color: "rgba(255,255,255,0.45)",
          }}>
            ← REPLAY ALL MISSIONS
          </Link>
        </motion.div>

      </div>
    </main>
  );
}
