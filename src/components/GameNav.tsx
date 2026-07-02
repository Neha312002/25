"use client";

import { useEffect, useState } from "react";
import { initSound, isMuted, toggleMute, unlockSound } from "@/lib/sounds";

export default function GameNav() {
  const [muted, setMuted] = useState(false);

  useEffect(() => {
    initSound();
    const timer = window.setTimeout(() => setMuted(isMuted()), 0);
    return () => window.clearTimeout(timer);
  }, []);

  const handleMute = () => {
    const next = toggleMute();
    setMuted(next);
  };
  return (
    <nav
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        padding: "10px 14px",
        background: "rgba(0,0,0,0.98)",
        borderBottom: "1px solid rgba(255,255,255,0.07)",
        position: "sticky",
        top: 0,
        zIndex: 50,
        gap: 8,
      }}
    >
      <div style={{ flexShrink: 0 }}>
        <p
          style={{
            fontFamily: "var(--font-display)",
            fontSize: "0.72rem",
            fontWeight: 900,
            background: "linear-gradient(135deg,#ff2d9b,#9b1fff,#00d9ff)",
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
            backgroundClip: "text",
            lineHeight: 1,
          }}
        >
          DEV OS 25.0
        </p>
        <p style={{ fontSize: "0.46rem", color: "rgba(255,255,255,0.28)", fontFamily: "var(--font-display)", letterSpacing: "0.12em", marginTop: 2 }}>
          Birthday Edition
        </p>
      </div>

      <div style={{ display: "flex", alignItems: "center", gap: 6, flexShrink: 0 }}>
        {/* Sound toggle */}
        <button
          type="button"
          onClick={handleMute}
          onPointerDown={() => unlockSound()}
          title={muted ? "Unmute" : "Mute"}
          style={{
            width: 28, height: 28, borderRadius: "50%",
            border: "1px solid rgba(255,255,255,0.12)",
            background: "rgba(255,255,255,0.04)",
            display: "flex", alignItems: "center", justifyContent: "center",
            fontSize: "0.85rem", cursor: "pointer", flexShrink: 0,
          }}
        >
          {muted ? "🔇" : "🔊"}
        </button>
      </div>
    </nav>
  );
}
