"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import GameNav from "@/components/GameNav";
import { allMissionsDone, defaultProgress, getProgress, resetProgress } from "@/lib/game-progress";
import { playSound } from "@/lib/sounds";
import type { GameProgress } from "@/lib/game-progress";

const MISSIONS: Array<{
  id: keyof GameProgress;
  num: string;
  icon: string;
  title: string;
  desc: string;
  href: string;
  color: string;
}> = [
  { id: "mango",  num: "01", icon: "🥭", title: "Mango Collector",   desc: "Collect 5 ripe mangoes from the Kolar tree",  href: "/missions/mango",   color: "#ffd600" },
  { id: "dots",   num: "02", icon: "🎯", title: "Save Neha",           desc: "Tap red only. Blue dots are traps.",           href: "/missions/dots",    color: "#ff3f54" },
  { id: "excuse", num: "03", icon: "🧠", title: "Neha Database",      desc: "Answer 8 terminal checks. Need 5 correct.",     href: "/missions/excuse",  color: "#00d9ff" },
  { id: "ride",   num: "04", icon: "🧩", title: "Memory Puzzle",      desc: "Match 5 image pairs and unlock memory notes",   href: "/missions/ride",    color: "#ff8c00" },
];

export default function HubPage() {
  // Start with defaultProgress (matches server render), then load real progress client-side
  const [progress, setProgress] = useState<GameProgress>(defaultProgress);

  useEffect(() => {
    const t = window.setTimeout(() => setProgress(getProgress()), 0);
    return () => window.clearTimeout(t);
  }, []);
  const doneCount = useMemo(
    () => MISSIONS.reduce((count, mission) => count + (progress[mission.id] ? 1 : 0), 0),
    [progress]
  );
  const unlockedFinal = allMissionsDone(progress);

  const getHref = (mission: typeof MISSIONS[0], index: number) => {
    if (index === 0) return mission.href;
    return progress[MISSIONS[index - 1].id] ? mission.href : MISSIONS[index - 1].href;
  };

  const isLocked = (index: number) => index > 0 && !progress[MISSIONS[index - 1].id];

  return (
    <div style={{ minHeight: "100dvh", fontFamily: "var(--font-body)", color: "#fff" }}>
      <GameNav />
      <div style={{ maxWidth: 520, margin: "0 auto", padding: "16px 14px 80px" }}>

        {/* ── Hero card ── */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}
          style={{ padding: "22px 20px", borderRadius: 24, background: "rgba(255,255,255,0.025)", border: "1px solid rgba(255,255,255,0.07)", backdropFilter: "blur(20px)", marginBottom: 14 }}>

          <p style={{ fontFamily: "var(--font-display)", fontSize: "0.56rem", letterSpacing: "0.2em",
            background: "linear-gradient(135deg,#ff2d9b,#9b1fff,#00d9ff)", WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent", backgroundClip: "text", marginBottom: 6 }}>
            MISSION CONTROL
          </p>
          <h1 style={{ fontFamily: "var(--font-display)", fontSize: "1.7rem", fontWeight: 900, letterSpacing: "0.04em", lineHeight: 1.1, marginBottom: 16 }}>
            DEV OS 25.0
          </h1>

          <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 18 }}>
            {[["⚡","Age","25"],["🏍️","Rider","Active"],["😴","Sleep","Missing"],["☕","Chai","Critical"]].map(([ic, lb, vl]) => (
              <div key={lb} style={{ borderRadius: 12, border: "1px solid rgba(255,255,255,0.07)", background: "rgba(255,255,255,0.03)", padding: "7px 12px", backdropFilter: "blur(8px)" }}>
                <p style={{ fontSize: "0.52rem", color: "rgba(255,255,255,0.32)", fontFamily: "var(--font-display)", letterSpacing: "0.1em", marginBottom: 2 }}>{ic} {lb}</p>
                <p style={{ fontSize: "0.78rem", fontWeight: 700, color: "rgba(255,255,255,0.9)" }}>{vl}</p>
              </div>
            ))}
          </div>

          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 8 }}>
            <p style={{ fontFamily: "var(--font-display)", fontSize: "0.54rem", letterSpacing: "0.16em", color: "rgba(255,255,255,0.32)" }}>OVERALL PROGRESS</p>
            <p style={{ fontFamily: "var(--font-display)", fontSize: "0.78rem", fontWeight: 700,
              background: "linear-gradient(90deg,#ff2d9b,#9b1fff)", WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent", backgroundClip: "text" }}>
              {doneCount} / 4
            </p>
          </div>
          <div style={{ height: 6, borderRadius: 999, background: "rgba(255,255,255,0.06)", overflow: "hidden" }}>
            <motion.div
              initial={{ width: 0 }} animate={{ width: `${(doneCount / 4) * 100}%` }}
              transition={{ duration: 0.8, ease: "easeOut" }}
              style={{ height: "100%", borderRadius: 999, background: "linear-gradient(90deg,#ff2d9b,#9b1fff)", boxShadow: "0 0 12px rgba(255,45,155,0.5)" }}
            />
          </div>
        </motion.div>

        {/* ── Mission list ── */}
        <p style={{ fontFamily: "var(--font-display)", fontSize: "0.54rem", letterSpacing: "0.2em", color: "rgba(255,255,255,0.28)", marginBottom: 10, paddingLeft: 2 }}>
          MISSIONS
        </p>

        <div style={{ display: "flex", flexDirection: "column", gap: 8, marginBottom: 16 }}>
          {MISSIONS.map((mission, index) => {
            const done = Boolean(progress[mission.id]);
            const locked = isLocked(index);
            const href = getHref(mission, index);

            return (
              <motion.div key={mission.id}
                initial={{ opacity: 0, x: -16 }} animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.07, duration: 0.35 }}>
                <Link href={href} style={{ display: "block", textDecoration: "none" }} onClick={() => playSound("tap")}>
                  <motion.div
                    whileTap={{ scale: 0.98 }}
                    style={{
                      display: "flex", alignItems: "center", gap: 14,
                      padding: "14px 16px", borderRadius: 20,
                      background: done ? `${mission.color}0d` : "rgba(255,255,255,0.02)",
                      border: `1px solid ${done ? mission.color + "40" : "rgba(255,255,255,0.07)"}`,
                      backdropFilter: "blur(12px)",
                      opacity: locked ? 0.4 : 1,
                      transition: "all 0.2s",
                    }}>
                    {/* Icon box */}
                    <div style={{
                      width: 52, height: 52, borderRadius: 16, flexShrink: 0,
                      background: `${mission.color}14`, border: `1px solid ${mission.color}30`,
                      display: "flex", alignItems: "center", justifyContent: "center",
                      fontSize: locked ? "1.1rem" : "1.5rem",
                    }}>
                      {locked ? "🔒" : mission.icon}
                    </div>

                    {/* Text */}
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ display: "flex", alignItems: "baseline", gap: 6, marginBottom: 3 }}>
                        <span style={{ fontFamily: "var(--font-display)", fontSize: "0.5rem", color: mission.color, letterSpacing: "0.1em" }}>{mission.num}</span>
                        <span style={{ fontFamily: "var(--font-display)", fontSize: "0.82rem", fontWeight: 700, color: "#fff", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                          {mission.title}
                        </span>
                      </div>
                      <p style={{ fontSize: "0.7rem", color: "rgba(255,255,255,0.4)", marginBottom: 8, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                        {mission.desc}
                      </p>
                      <span style={{
                        display: "inline-block",
                        fontSize: "0.52rem", fontFamily: "var(--font-display)", letterSpacing: "0.1em",
                        padding: "3px 10px", borderRadius: 999,
                        background: done ? `${mission.color}20` : locked ? "rgba(255,255,255,0.04)" : `${mission.color}12`,
                        border: `1px solid ${done ? mission.color + "55" : locked ? "rgba(255,255,255,0.07)" : mission.color + "32"}`,
                        color: done ? mission.color : locked ? "rgba(255,255,255,0.22)" : "rgba(255,255,255,0.75)",
                      }}>
                        {done ? "✓ COMPLETE" : locked ? "🔒 LOCKED" : "▶  PLAY NOW"}
                      </span>
                    </div>

                    <span style={{ color: done ? mission.color : "rgba(255,255,255,0.16)", fontSize: "1rem", flexShrink: 0 }}>
                      {done ? "✓" : "›"}
                    </span>
                  </motion.div>
                </Link>
              </motion.div>
            );
          })}
        </div>

        {/* ── Final unlock ── */}
        {unlockedFinal ? (
          <motion.div initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.4 }}>
            <Link href="/final" style={{ display: "block", textDecoration: "none" }}>
              <div style={{ padding: "20px", borderRadius: 22, textAlign: "center",
                background: "linear-gradient(135deg,rgba(255,45,155,0.12),rgba(155,31,255,0.1))",
                border: "1px solid rgba(255,45,155,0.4)", backdropFilter: "blur(12px)" }}>
                <p style={{ fontSize: "2rem", marginBottom: 6 }}>🎂</p>
                <p style={{ fontFamily: "var(--font-display)", fontSize: "0.78rem", letterSpacing: "0.12em", color: "#fff", marginBottom: 4 }}>
                  ALL MISSIONS COMPLETE
                </p>
                <p style={{ fontSize: "0.72rem", color: "rgba(255,255,255,0.5)" }}>
                  Tap to open final birthday page →
                </p>
              </div>
            </Link>
          </motion.div>
        ) : (
          <div style={{ padding: "14px", borderRadius: 16, background: "rgba(255,255,255,0.015)", border: "1px solid rgba(255,255,255,0.05)", textAlign: "center" }}>
            <p style={{ fontSize: "0.7rem", color: "rgba(255,255,255,0.28)" }}>
              Complete all 4 missions to unlock the final birthday page 🎁
            </p>
          </div>
        )}

        <button onClick={() => { resetProgress(); setProgress(getProgress()); }} type="button"
          style={{ display: "block", width: "100%", marginTop: 14, padding: "10px", borderRadius: 12, border: "none", background: "transparent", color: "rgba(255,255,255,0.18)", fontFamily: "var(--font-display)", fontSize: "0.54rem", letterSpacing: "0.14em", cursor: "pointer" }}>
          RESET PROGRESS
        </button>
      </div>
    </div>
  );
}
