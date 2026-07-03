"use client";

import { motion } from "framer-motion";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { resetProgress } from "@/lib/game-progress";
import { initSound, isMuted, playSound, startBootHum, stopBootHum, toggleMute, unlockSound } from "@/lib/sounds";

type BootLine =
  | { kind: "text"; text: string; color?: string }
  | { kind: "bar"; label: string; pct: number; barColor: string };

const bootLines: BootLine[] = [
  { kind: "text", text: "$ devanandctl boot --target HUMAN_CORE --age 25", color: "#7ce8ff" },
  { kind: "text", text: "Neural signature verified... OK" },
  { kind: "bar", label: "Kind Heart Matrix", pct: 100, barColor: "#00e676" },
  { kind: "bar", label: "Emotional Maturity", pct: 80, barColor: "#00d9ff" },
  { kind: "bar", label: "Work Stress Buffer", pct: 100, barColor: "#ff5252" },
  { kind: "bar", label: "Common Sense Kernel", pct: 10, barColor: "#ffd600" },
  { kind: "text", text: "Boot chain complete. Devanand v25 ready for mission launch.", color: "#00d9ff" },
];

export default function BootPage() {
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [glitch, setGlitch] = useState(false);
  const [typedChars, setTypedChars] = useState(0);
  const [activeBarPct, setActiveBarPct] = useState(0);
  const [launchingOut, setLaunchingOut] = useState(false);
  const [audioEnabled, setAudioEnabled] = useState(false);

  useEffect(() => {
    resetProgress();
    initSound();

    return () => {
      stopBootHum();
    };
  }, []);

  const enableBootAudio = () => {
    if (audioEnabled) return;
    if (isMuted()) toggleMute();
    unlockSound();
    startBootHum();
    playSound("typing-tick");
    setAudioEnabled(true);
  };

  useEffect(() => {
    if (!audioEnabled) return;
    if (step > bootLines.length - 1) return;
    const line = bootLines[step];

    if (line.kind === "text") {
      setActiveBarPct(0);
      setTypedChars(0);
      const typing = window.setInterval(() => {
        setTypedChars((prev) => {
          const next = prev + 1;
          if (next % 7 === 0) {
            playSound("typing-tick");
          }
          if (next >= line.text.length) {
            window.clearInterval(typing);
            window.setTimeout(() => setStep((s) => Math.min(s + 1, bootLines.length)), 240);
            return line.text.length;
          }
          return next;
        });
      }, 20);

      return () => window.clearInterval(typing);
    }

    setTypedChars(0);
    setActiveBarPct(0);
    playSound("scanner-sweep");
    const barTimer = window.setInterval(() => {
      setActiveBarPct((prev) => {
        const increment = Math.max(1, Math.ceil(line.pct / 32));
        const next = Math.min(prev + increment, line.pct);

        if (Math.floor(next / 8) > Math.floor(prev / 8)) {
          playSound("bar-tick");
        }

        if (Math.floor(next / 25) > Math.floor(prev / 25)) {
          playSound("bar-checkpoint");
        }

        if (next >= line.pct) {
          window.clearInterval(barTimer);
          window.setTimeout(() => setStep((s) => Math.min(s + 1, bootLines.length)), 240);
        }
        return next;
      });
    }, 22);

    return () => window.clearInterval(barTimer);
  }, [step, audioEnabled]);

  const isReady = step >= bootLines.length;

  const launchHuman = () => {
    if (!isReady || launchingOut || !audioEnabled) return;
    setLaunchingOut(true);
    unlockSound();
    stopBootHum(150);
    playSound("electric-charge");
    window.setTimeout(() => playSound("launch-whoosh"), 140);
    window.setTimeout(() => router.push("/intro"), 360);
  };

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
          TERMINAL v25.0.1 — DEVANAND BOOT LOADER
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
          DEVANAND // OS 25.0
        </motion.h1>

        {/* biometric profile panel */}
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.18, duration: 0.35 }}
          style={{ marginBottom: 20 }}
        >
          <div style={{
            borderRadius: 14,
            border: "1px solid rgba(0,217,255,0.24)",
            background: "linear-gradient(180deg, rgba(0,217,255,0.08), rgba(255,255,255,0.02))",
            padding: 10,
            position: "relative",
            overflow: "hidden",
          }}>
            <div style={{
              display: "flex",
              justifyContent: "space-between",
              marginBottom: 8,
              fontFamily: "var(--font-display)",
              fontSize: "0.54rem",
              letterSpacing: "0.11em",
              color: "rgba(255,255,255,0.74)",
            }}>
              <span>DEVANAND PROFILE SCAN</span>
              <span style={{ color: "#00d9ff" }}>LOCKED</span>
            </div>
            <div style={{
              position: "relative",
              borderRadius: 10,
              overflow: "hidden",
              border: "1px solid rgba(255,255,255,0.12)",
              height: 126,
              background: "radial-gradient(circle at 50% 45%, rgba(0,217,255,0.16), rgba(0,0,0,0.42) 64%)",
            }}>
              <Image
                src="/images/dev.jpg"
                alt="Devanand profile"
                width={440}
                height={220}
                style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "center 20%" }}
              />
              <div style={{
                position: "absolute",
                inset: 0,
                background: "linear-gradient(180deg, rgba(0,0,0,0.22), rgba(0,0,0,0.38))",
                pointerEvents: "none",
                zIndex: 1,
              }} />
              <motion.div
                animate={{ y: [0, 116, 0] }}
                transition={{ duration: 3.2, repeat: Infinity, ease: "linear" }}
                style={{
                  position: "absolute",
                  left: 0,
                  right: 0,
                  height: 4,
                  background: "linear-gradient(90deg, transparent, rgba(90,239,255,1), rgba(0,217,255,1), rgba(90,239,255,1), transparent)",
                  boxShadow: "0 0 14px rgba(0,217,255,0.95), 0 0 24px rgba(0,217,255,0.55)",
                  mixBlendMode: "screen",
                  zIndex: 3,
                }}
              />
              <motion.div
                animate={{ y: [-8, 108, -8] }}
                transition={{ duration: 3.2, repeat: Infinity, ease: "linear", delay: 0.12 }}
                style={{
                  position: "absolute",
                  left: 0,
                  right: 0,
                  height: 1.5,
                  background: "linear-gradient(90deg, transparent, rgba(145,246,255,0.8), transparent)",
                  boxShadow: "0 0 10px rgba(145,246,255,0.7)",
                  mixBlendMode: "screen",
                  zIndex: 3,
                  opacity: 0.85,
                }}
              />
              <div style={{
                position: "absolute",
                inset: 0,
                background: "repeating-linear-gradient(to bottom, transparent 0 2px, rgba(0,217,255,0.05) 2px 3px)",
                pointerEvents: "none",
                zIndex: 2,
              }} />
              <div style={{
                position: "absolute",
                bottom: 8,
                left: 10,
                right: 10,
                display: "flex",
                justifyContent: "space-between",
                fontFamily: "var(--font-display)",
                fontSize: "0.48rem",
                letterSpacing: "0.09em",
                color: "rgba(255,255,255,0.62)",
              }}>
                <span>ID: DEVANAND-25</span>
                <span>PULSE: STABLE</span>
                <span>TRUST: HIGH</span>
              </div>
            </div>
          </div>
        </motion.div>

        {!audioEnabled && (
          <motion.button
            type="button"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            whileTap={{ scale: 0.98 }}
            onClick={enableBootAudio}
            style={{
              width: "100%",
              marginBottom: 14,
              borderRadius: 12,
              border: "1px solid rgba(0,217,255,0.4)",
              background: "rgba(0,217,255,0.08)",
              color: "#7ce8ff",
              padding: "11px 12px",
              fontFamily: "var(--font-display)",
              fontSize: "0.62rem",
              letterSpacing: "0.11em",
            }}
          >
            Tap to Load OS
          </motion.button>
        )}

        <div style={{ display: "flex", flexDirection: "column", gap: 14, opacity: audioEnabled ? 1 : 0.72 }}>
          {bootLines.slice(0, Math.min(step + 1, bootLines.length)).map((line, i) => (
            <motion.div
              key={`${i}-${line.kind === "bar" ? line.label : line.text}`}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.3 }}
            >
              {line.kind === "bar" ? (
                <div>
                  <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
                    <span style={{ fontFamily: "var(--font-display)", fontSize: "0.66rem", letterSpacing: "0.08em", color: "rgba(255,255,255,0.7)" }}>
                      &gt; Loading {line.label}...
                    </span>
                    <span style={{ fontFamily: "var(--font-display)", fontSize: "0.66rem", fontWeight: 700, color: line.barColor }}>
                      {i === step ? activeBarPct : line.pct}%
                    </span>
                  </div>
                  <div style={{ height: 7, borderRadius: 999, background: "rgba(255,255,255,0.06)", overflow: "hidden" }}>
                    <motion.div
                      initial={{ width: "0%" }}
                      animate={{ width: `${i === step ? activeBarPct : line.pct}%` }}
                      transition={{ duration: 0.14, ease: "linear" }}
                      style={{
                        height: "100%",
                        borderRadius: 999,
                        background: line.barColor,
                        boxShadow: `0 0 10px ${line.barColor}99`,
                        backgroundImage: "repeating-linear-gradient(135deg, rgba(255,255,255,0.24) 0 8px, rgba(255,255,255,0.04) 8px 16px)",
                      }}
                    />
                  </div>
                </div>
              ) : (
                <p style={{
                  fontFamily: "var(--font-display)", fontSize: "0.72rem", letterSpacing: "0.06em",
                  color: line.color ?? "rgba(255,255,255,0.65)",
                  fontWeight: line.color === "#00d9ff" ? 700 : 400,
                }}>
                  &gt; {i === step ? line.text.slice(0, typedChars) : line.text}
                  {i === step && (
                    <motion.span
                      animate={{ opacity: [1, 0, 1] }}
                      transition={{ duration: 0.75, repeat: Infinity, ease: "linear" }}
                    >
                      █
                    </motion.span>
                  )}
                </p>
              )}
            </motion.div>
          ))}
        </div>

        <motion.button
          whileHover={{ y: -2, boxShadow: "0 0 28px rgba(0,217,255,0.4)" }}
          whileTap={{ scale: 0.97 }}
          className="btn mt-7"
          disabled={!audioEnabled || !isReady || launchingOut}
          onClick={launchHuman}
          type="button"
          style={{
            border: "1px solid rgba(0,217,255,0.5)",
            background: audioEnabled && isReady && !launchingOut ? "rgba(0,217,255,0.08)" : "transparent",
            color: audioEnabled && isReady && !launchingOut ? "#00d9ff" : "rgba(255,255,255,0.25)",
          }}
        >
          {launchingOut ? "[ Charging Launch... ]" : "[ Launch Human ]"}
        </motion.button>
      </section>
    </main>
  );
}
