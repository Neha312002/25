import type { Metadata } from "next";
import { Orbitron, Space_Grotesk } from "next/font/google";
import "./globals.css";

const orbitron = Orbitron({
  subsets: ["latin"],
  weight: ["400", "500", "700", "900"],
  variable: "--font-orbitron",
  display: "swap",
});

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-space",
  display: "swap",
});

export const metadata: Metadata = {
  title: "DEV OS 25.0",
  description: "Interactive birthday mission dashboard",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${orbitron.variable} ${spaceGrotesk.variable}`}>
      <body>
        {/* Ambient gradient orbs */}
        <div aria-hidden="true" style={{ position: "fixed", inset: 0, zIndex: 0, overflow: "hidden", pointerEvents: "none" }}>
          <div style={{ position: "absolute", width: 520, height: 520, borderRadius: "50%", background: "rgba(255,45,155,0.09)", filter: "blur(110px)", top: -220, left: -120, animation: "orbFloat 12s ease-in-out infinite" }} />
          <div style={{ position: "absolute", width: 440, height: 440, borderRadius: "50%", background: "rgba(155,31,255,0.08)", filter: "blur(110px)", bottom: -160, right: -120, animation: "orbFloat 14s ease-in-out infinite reverse" }} />
          <div style={{ position: "absolute", width: 320, height: 320, borderRadius: "50%", background: "rgba(0,217,255,0.06)", filter: "blur(90px)", top: "42%", left: "32%", animation: "orbFloat 9s ease-in-out infinite 5s" }} />
        </div>
        <div style={{ position: "relative", zIndex: 1 }}>{children}</div>
      </body>
    </html>
  );
}
