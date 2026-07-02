"use client";

import { motion } from "framer-motion";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { resetProgress } from "@/lib/game-progress";

type BootLine = { text: string; pct?: number; barColor?: string };

const bootLines: BootLine[] = [
  { text: "Initializing Dev v25.0..." },
  { text: "Kind Heart", pct: 100, barColor: "#00e676" },
  { text: "Emotional Maturity", pct: 80, barColor: "#00d9ff" },
  { text: "Work Stress", pct: 100, barColor: "#ff5252" },
  { text: "Common Sense", pct: 10, barColor: "#ffd600" },
  { text: "SYSTEM READY.", barColor: "#00d9ff" },
];

export default function BootPage() {
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [glitch, setGlitch] = useState(false);

  useEffect(() => {
    resetProgress();
  }, []);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setStep((prev) => {
        if (prev >= bootLines.length - 1) {
          window.clearInterval(timer);
          return prev;
        }
        return prev + 1;
      });
    }, 620);
    return () => window.clearInterval(timer);
  }, []);

  // glitch effect on title
  useEffect(() => {
    const t = window.setInterval(() => {
      setGlitch(true);
      window.setTimeout(() => setGlitch(false), 120);
    }, 3200);
    return () => window.clearInterval(t);
  }, []);

  return (
    <main style={{
      minHeight: "100dvh", display: "flex", alignItems: "center", justifyContent: "center",
      background: "#030308",
      backgroundImage: "radial-gradient(rgba(255,255,255,0.025) 1px, transparent 1px)",
      backgroundSize: "22px 22px",
      padding: "16px",
    }}>
      {/* ambient orbs */}
      <div style={{ position: "fixed", inset: 0, pointerEvents: "none", zIndex: 0, overflow: "hidden" }}>
        <motion.div animate={{ scale: [1, 1.2, 1], opacity: [0.12, 0.22, 0.12] }}
          transition={{ duration: 7, repeat: Infinity }}
          style={{ position: "absolute", top: "-15%", right: "-10%", width: 320, height: 320, borderRadius: "50%", background: "radial-gradient(circle, rgba(0,217,255,0.25), transparent 70%)" }} />
        <motion.div animate={{ scale: [1, 1.15, 1], opacity: [0.1, 0.18, 0.1] }}
          transition={{ duration: 9, repeat: Infinity, delay: 3 }}
          style={{ position: "absolute", bottom: "-10%", left: "-8%", width: 280, height: 280, borderRadius: "50%", background: "radial-gradient(circle, rgba(255,45,155,0.22), transparent 70%)" }} />
      </div>

      <section style={{
        position: "relative", zIndex: 1,
        width: "100%", maxWidth: 440,
        borderRadius: 24,
        background: "rgba(4,6,12,0.95)",
        border: "1px solid rgba(0,217,255,0.18)",
        boxShadow: "0 0 60px rgba(0,217,255,0.08), 0 0 0 1px rgba(255,255,255,0.03) inset",
        backdropFilter: "blur(20px)",
        padding: "28px 24px 24px",
        overflow: "hidden",
      }}>
        {/* scanline */}
        <div style={{ position: "absolute", inset: 0, background: "repeating-linear-gradient(to bottom, transparent, transparent 2px, rgba(0,217,255,0.025) 2px, rgba(0,217,255,0.025) 3px)", pointerEvents: "none" }} />

        {/* top glow bar */}
        <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 2, background: "linear-gradient(90deg, transparent, #00d9ff, transparent)" }} />

        <p style={{ fontFamily: "var(--font-display)", fontSize: "0.54rem", letterSpacing: "0.22em", color: "rgba(0,217,255,0.65)", marginBottom: 6 }}>
          TERMINAL v25.0.1 — HUMAN BOOT LOADER
        </p>

        <motion.h1
          style={{
            fontFamily: "var(--font-display)", fontWeight: 900, letterSpacing: "0.06em",
            fontSize: "clamp(1.5rem, 6vw, 2rem)", lineHeight: 1,
            background: "linear-gradient(135deg,#ff2d9b,#9b1fff,#00d9ff)",
            WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", backgroundClip: "text",
            marginBottom: 20,
            filter: glitch ? "blur(1.5px)" : "none",
            transform: glitch ? "translateX(2px)" : "translateX(0)",
            transition: "filter 0.06s, transform 0.06s",
          }}
        >
          DEV // OS 25.0
        </motion.h1>

        {/* avatar */}
        <motion.div
          initial={{ scale: 0, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ delay: 0.2, type: "spring", stiffness: 200, damping: 18 }}
          style={{ display: "flex", justifyContent: "center", marginBottom: 22 }}
        >
          <div style={{ position: "relative" }}>
            {[1, 2].map((ring) => (
              <motion.div key={ring}
                animate={{ scale: [1, 1.5 + ring * 0.2], opacity: [0.4, 0] }}
                transition={{ duration: 2, delay: ring * 0.6, repeat: Infinity, ease: "easeOut" }}
                style={{
                  position: "absolute", inset: 0, borderRadius: "50%",
                  border: "1.5px solid rgba(0,217,255,0.5)", pointerEvents: "none",
                }}
              />
            ))}
            <div style={{
              width: 92, height: 92, borderRadius: "50%", overflow: "hidden",
              border: "2px solid rgba(0,217,255,0.5)",
              boxShadow: "0 0 24px rgba(0,217,255,0.35)",
            }}>
              <Image src="/images/dev.jpg" alt="Dev" width={92} height={92} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
            </div>
          </div>
        </motion.div>

        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          {bootLines.slice(0, step + 1).map((line, i) => (
            <motion.div key={`${i}-${line.text}`} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.3 }}>
              {line.pct != null ? (
                <div>
                  <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
                    <span style={{ fontFamily: "var(--font-display)", fontSize: "0.66rem", letterSpacing: "0.08em", color: "rgba(255,255,255,0.7)" }}>
                      &gt; Loading {line.text}...
                    </span>
                    <span style={{ fontFamily: "var(--font-display)", fontSize: "0.66rem", fontWeight: 700, color: line.barColor }}>
                      {line.pct}%
                    </span>
                  </div>
                  <div style={{ height: 7, borderRadius: 999, background: "rgba(255,255,255,0.06)", overflow: "hidden" }}>
                    <motion.div
                      initial={{ width: "0%" }} animate={{ width: `${line.pct}%` }}
                      transition={{ duration: 1, ease: "easeOut", delay: 0.1 }}
                      style={{ height: "100%", borderRadius: 999, background: line.barColor, boxShadow: `0 0 10px ${line.barColor}99` }}
                    />
                  </div>
                </div>
              ) : (
                <p style={{
                  fontFamily: "var(--font-display)", fontSize: "0.72rem", letterSpacing: "0.06em",
                  color: line.barColor ?? "rgba(255,255,255,0.65)",
                  fontWeight: line.barColor === "#00d9ff" ? 700 : 400,
                }}>
                  &gt; {line.text}
                </p>
              )}
            </motion.div>
          ))}
        </div>

        <motion.button
          whileHover={{ y: -2, boxShadow: "0 0 28px rgba(0,217,255,0.4)" }}
          whileTap={{ scale: 0.97 }}
          className="btn mt-7"
          disabled={step < bootLines.length - 1}
          onClick={() => router.push("/intro")}
          type="button"
          style={{
            border: "1px solid rgba(0,217,255,0.5)",
            background: step >= bootLines.length - 1 ? "rgba(0,217,255,0.08)" : "transparent",
            color: step >= bootLines.length - 1 ? "#00d9ff" : "rgba(255,255,255,0.25)",
          }}
        >
          [ Launch Human ]
        </motion.button>
      </section>
    </main>
  );
}
