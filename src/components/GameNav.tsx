"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { initSound, isMuted, toggleMute } from "@/lib/sounds";

const navItems = [
  { label: "HOME", emoji: "🏠", href: "/hub" },
  { label: "GAMES", emoji: "🎮", href: "/hub" },
  { label: "MEMORIES", emoji: "📸", href: "/intro" },
  { label: "FILES", emoji: "📁", href: "/hub" },
  { label: "GIFTS", emoji: "🎁", href: "/final" },
  { label: "AVENGERS", emoji: "⚡", href: "/hub" },
];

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

      <div style={{ display: "flex", gap: 0, overflowX: "auto", flex: 1, justifyContent: "center", scrollbarWidth: "none" }}>
        {navItems.map((item) => (
          <Link
            key={item.label}
            href={item.href}
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: 2,
              padding: "4px 8px",
              borderRadius: 8,
              textDecoration: "none",
              color: "rgba(255,255,255,0.42)",
              fontSize: "0.44rem",
              fontFamily: "var(--font-display)",
              letterSpacing: "0.1em",
              flexShrink: 0,
            }}
          >
            <span style={{ fontSize: "0.9rem" }}>{item.emoji}</span>
            {item.label}
          </Link>
        ))}
      </div>

      <div style={{ display: "flex", alignItems: "center", gap: 6, flexShrink: 0 }}>
        {/* Sound toggle */}
        <button
          type="button"
          onClick={handleMute}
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
        {/* Avatar */}
        <div style={{
          width: 30, height: 30, borderRadius: "50%",
          background: "linear-gradient(135deg,#ff2d9b,#9b1fff)",
          display: "flex", alignItems: "center", justifyContent: "center",
          fontSize: "0.85rem", flexShrink: 0,
        }}>
          🦸
        </div>
      </div>
    </nav>
  );
}
