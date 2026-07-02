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
    }, 500);

    return () => window.clearInterval(timer);
  }, []);

  return (
    <main className="game-shell flex items-center justify-center">
      <section className="hud scan-line w-full p-6">
        <p className="section-title">Terminal v25.0.1 — Human Boot Loader</p>
        <h1
          className="mt-3 text-2xl font-black leading-tight"
          style={{ fontFamily: "var(--font-display)", letterSpacing: "0.05em" }}
        >
          DEV//OS 25.0
        </h1>

        <div
          className="mt-4"
          style={{
            width: 86,
            height: 86,
            marginInline: "auto",
            borderRadius: 999,
            overflow: "hidden",
            border: "2px solid rgba(0,217,255,0.55)",
            boxShadow: "0 0 20px rgba(0,217,255,0.28)",
          }}
        >
          <Image src="/images/dev.jpg" alt="Dev" width={86} height={86} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
        </div>

        <div className="mt-5 space-y-4">
          {bootLines.slice(0, step + 1).map((line, i) => (
            <motion.div
              key={`${i}-${line.text}`}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3 }}
            >
              {line.pct != null ? (
                <div>
                  <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
                    <span style={{ fontFamily: "var(--font-display)", fontSize: "0.7rem", letterSpacing: "0.08em", color: "rgba(255,255,255,0.72)" }}>
                      &gt; Loading {line.text}...
                    </span>
                    <span style={{ fontFamily: "var(--font-display)", fontSize: "0.7rem", fontWeight: 700, color: line.barColor }}>
                      {line.pct}%
                    </span>
                  </div>
                  <div style={{ height: 6, borderRadius: 999, background: "rgba(255,255,255,0.07)", overflow: "hidden" }}>
                    <motion.div
                      initial={{ width: "0%" }}
                      animate={{ width: `${line.pct}%` }}
                      transition={{ duration: 0.9, ease: "easeOut", delay: 0.1 }}
                      style={{ height: "100%", borderRadius: 999, background: line.barColor, boxShadow: `0 0 8px ${line.barColor}88` }}
                    />
                  </div>
                </div>
              ) : (
                <p style={{
                  fontFamily: "var(--font-display)", fontSize: "0.78rem",
                  letterSpacing: "0.06em",
                  color: line.barColor ?? "rgba(255,255,255,0.72)",
                  fontWeight: line.barColor === "#00d9ff" ? 700 : 400,
                }}>
                  &gt; {line.text}
                </p>
              )}
            </motion.div>
          ))}
        </div>

        <button
          className="btn mt-7"
          disabled={step < bootLines.length - 1}
          onClick={() => router.push("/intro")}
          type="button"
        >
          [ Launch Human ]
        </button>
      </section>
    </main>
  );
}
