import Link from "next/link";
import type { ReactNode } from "react";
import GameNav from "@/components/GameNav";

type GameShellProps = {
  title: string;
  subtitle?: string;
  children: ReactNode;
  showHubLink?: boolean;
};

export default function GameShell({ title, subtitle, children, showHubLink = true }: GameShellProps) {
  return (
    <div style={{ minHeight: "100dvh", fontFamily: "var(--font-body)", color: "#fff" }}>
      <GameNav />
      <main style={{ maxWidth: 520, margin: "0 auto", padding: "14px 14px 80px" }}>
        {/* Page header */}
        <div style={{ padding: "18px 20px", borderRadius: 22, background: "rgba(255,255,255,0.025)", border: "1px solid rgba(255,255,255,0.07)", backdropFilter: "blur(18px)", marginBottom: 14, position: "relative" }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8, marginBottom: 8 }}>
            <p style={{ fontFamily: "var(--font-display)", fontSize: "0.55rem", letterSpacing: "0.2em",
              background: "linear-gradient(135deg,#ff2d9b,#9b1fff,#00d9ff)", WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent", backgroundClip: "text" }}>
              DEV OS 25.0
            </p>
            {showHubLink && (
              <Link href="/hub" style={{ fontFamily: "var(--font-display)", fontSize: "0.52rem", letterSpacing: "0.12em", color: "rgba(255,255,255,0.35)", padding: "4px 10px", borderRadius: 999, border: "1px solid rgba(255,255,255,0.07)", textDecoration: "none" }}>
                ← HUB
              </Link>
            )}
          </div>
          <h1 style={{ fontFamily: "var(--font-display)", fontSize: "1.3rem", fontWeight: 900, letterSpacing: "0.04em", lineHeight: 1.15, marginBottom: subtitle ? 6 : 0 }}>
            {title}
          </h1>
          {subtitle && (
            <p style={{ fontSize: "0.72rem", color: "rgba(255,255,255,0.4)", lineHeight: 1.5 }}>{subtitle}</p>
          )}
        </div>
        {children}
      </main>
    </div>
  );
}

