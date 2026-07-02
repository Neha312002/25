"use client";

import { AnimatePresence, motion } from "framer-motion";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import GameNav from "@/components/GameNav";
import { completeMission } from "@/lib/game-progress";
import { playSound } from "@/lib/sounds";

type PopupCard = { index: number; id: string };

// ─── Data matching the screenshot style ───
const MANGO_CARDS = [
  { icon: "🏍️", note: "Mr Handsome detected!", badge: "NICEEE! 😎", color: "#ffd600" },
  { icon: "📱", note: "Professional 'I didn't see my phone' expert.", badge: "TRUEEE 😂", color: "#9b1fff" },
  { icon: "🔴", note: "One Royal Enfield. One true love. ❤️", badge: "THAT'S RIGHT! 🔥", color: "#ff2d9b" },
  { icon: "👕", note: "Black shirt is your vibe!...And i love it❤️", badge: "YESS SIR! 😤", color: "#00c896" },
  { icon: "🎉", note: "That's our Dev! Happy Birthday !", badge: "MANGO MASTER ⭐⭐⭐⭐⭐", color: "#ffd600" },
];

type MangoNode = {
  id: number;
  x: number;
  y: number;
  ripe: boolean;
  state: "idle" | "flying" | "done";
  flyDx: number;
  flyDy: number;
};

function buildTree(): MangoNode[] {
  // All positions constrained to within the round canopy of Mangotree1.png
  // Safe zone: x=22-78%, y=8-60% (avoids trunk at center-bottom)
  const slots = [
    { x: 48, y: 18 }, // top crown center
    { x: 33, y: 22 }, // upper left
    { x: 63, y: 20 }, // upper right
    { x: 25, y: 36 }, // left mid canopy
    { x: 73, y: 34 }, // right mid canopy
    { x: 38, y: 30 }, // center-left
    { x: 58, y: 28 }, // center-right
    { x: 29, y: 52 }, // lower left inside canopy
    { x: 69, y: 50 }, // lower right inside canopy
    { x: 46, y: 44 }, // center mid
    { x: 35, y: 40 }, // mid-left branch
    { x: 62, y: 42 }, // mid-right branch
  ];
  const shuffled = [...slots].sort(() => Math.random() - 0.5);
  return shuffled.slice(0, 12).map((pos, i) => ({
    id: i + 1, x: pos.x, y: pos.y, ripe: i < 7, state: "idle" as const, flyDx: 0, flyDy: 0,
  }));
}

export default function MangoMissionPage() {
  const router = useRouter();
  const popupIdRef = useRef(0);
  // Start empty to avoid SSR/client Math.random() mismatch; populate after mount
  const [mangoes, setMangoes] = useState<MangoNode[]>([]);

  useEffect(() => {
    const t = window.setTimeout(() => setMangoes(buildTree()), 0);
    return () => window.clearTimeout(t);
  }, []);
  const [collectedCount, setCollectedCount] = useState(0);
  const [toast, setToast] = useState("Tap the glowing mangoes 🥭 to collect them!");
  const [wrongId, setWrongId] = useState<number | null>(null);
  const [popupCard, setPopupCard] = useState<PopupCard | null>(null);
  const [miniCards, setMiniCards] = useState<PopupCard[]>([]);
  const [expandedMiniId, setExpandedMiniId] = useState<string | null>(null);

  const done = collectedCount >= 5;

  const minimizePopup = (card: PopupCard) => {
    setPopupCard(null);
    setMiniCards((prev) => [...prev, card]);
  };

  const tapMango = (mango: MangoNode, e: React.MouseEvent<HTMLButtonElement>) => {
    if (mango.state !== "idle") return;

    if (!mango.ripe) {
      setWrongId(mango.id);
      setToast("NAA NAA... wrong mango! Not yet time to pluck. 🍏");      playSound("wrong");      window.setTimeout(() => setWrongId(null), 400);
      return;
    }

    // Calculate exact pixel offset from mango center → basket center
    const mangoEl = e.currentTarget;
    const basketEl = document.getElementById("mg-basket-target");
    let flyDx = 0;
    let flyDy = 220;
    if (mangoEl && basketEl) {
      const mr = mangoEl.getBoundingClientRect();
      const br = basketEl.getBoundingClientRect();
      flyDx = (br.left + br.width / 2) - (mr.left + mr.width / 2);
      flyDy = (br.top + br.height / 2) - (mr.top + mr.height / 2);
    }

    setMangoes((prev) => prev.map((m) => m.id === mango.id ? { ...m, state: "flying", flyDx, flyDy } : m));

    // Capture card index now before async update
    const cardIndex = collectedCount;

    window.setTimeout(() => {
      setMangoes((prev) => prev.map((m) => m.id === mango.id ? { ...m, state: "done" } : m));
      setCollectedCount((prev) => {
        const next = Math.min(prev + 1, 5);
        playSound(next >= 5 ? "levelup" : "collect");
        setToast(next >= 5 ? "🎉 Basket complete! All 5 unlocked." : MANGO_CARDS[next - 1]?.note ?? "Mango collected!");
        if (next >= 5) completeMission("mango");
        return next;
      });

      // Show popup card for the mango that just landed
      if (cardIndex >= 0 && cardIndex < MANGO_CARDS.length) {
        popupIdRef.current += 1;
        const cardId = `popup-${cardIndex}-${popupIdRef.current}`;
        const newCard: PopupCard = { index: cardIndex, id: cardId };
        setPopupCard(newCard);
        // Auto-minimize after 3s
        window.setTimeout(() => {
          setPopupCard((cur) => {
            if (cur?.id === cardId) {
              setMiniCards((prev) => [...prev, newCard]);
              return null;
            }
            return cur;
          });
        }, 3000);
      }
    }, 680);
  };

  const resetGame = () => {
    setMangoes(buildTree());
    setCollectedCount(0);
    setPopupCard(null);
    setMiniCards([]);
    setExpandedMiniId(null);
    setToast("New tree loaded. Tap the glowing mangoes! 🥭");
  };

  return (
    <div style={{ minHeight: "100dvh", background: "#000", fontFamily: "var(--font-body)", color: "#fff" }}>
      <GameNav />

      {/* ── Main game layout ── */}
      <div className="mg-layout">

        {/* LEFT PANEL */}
        <div className="mg-left">
          <Link href="/hub" style={{ display: "inline-flex", alignItems: "center", gap: 6, fontSize: "0.7rem", color: "rgba(255,255,255,0.4)", fontFamily: "var(--font-display)", letterSpacing: "0.1em", marginBottom: 20 }}>
            ← BACK TO GAMES
          </Link>

          <h1 className="mg-title">MANGO<br />COLLECTOR</h1>

          <p style={{ fontSize: "0.82rem", color: "rgba(255,255,255,0.55)", lineHeight: 1.6, marginBottom: 24 }}>
            Collect all 5 ripe mangoes and discover something special about Dev! 🥭
          </p>

          <p style={{ fontFamily: "var(--font-display)", fontSize: "0.58rem", letterSpacing: "0.18em", color: "rgba(255,255,255,0.35)", marginBottom: 8 }}>
            PROGRESS
          </p>
          <p style={{ fontFamily: "var(--font-display)", fontSize: "2.4rem", fontWeight: 900, color: "#ffd600", lineHeight: 1, marginBottom: 10 }}>
            {collectedCount} <span style={{ fontSize: "1rem", color: "rgba(255,255,255,0.3)" }}>/ 5</span>
          </p>
          <div style={{ height: 8, borderRadius: 999, background: "rgba(255,255,255,0.08)", overflow: "hidden", marginBottom: 24 }}>
            <motion.div animate={{ width: `${(collectedCount / 5) * 100}%` }} transition={{ duration: 0.5 }}
              style={{ height: "100%", borderRadius: 999, background: "linear-gradient(90deg,#ffd600,#ff8c00)", boxShadow: "0 0 12px #ffd60066" }} />
          </div>

          <p style={{ fontSize: "0.8rem", color: collectedCount > 0 ? "#ffd600" : "rgba(255,255,255,0.4)", fontStyle: "italic", lineHeight: 1.5 }}>
            {toast}
          </p>

          <div style={{ display: "flex", gap: 8, marginTop: 20, flexWrap: "wrap" }}>
            <button onClick={resetGame} type="button"
              style={{ padding: "8px 14px", borderRadius: 10, border: "1px solid rgba(255,255,255,0.12)", background: "transparent", color: "rgba(255,255,255,0.4)", fontSize: "0.68rem", fontFamily: "var(--font-display)", letterSpacing: "0.1em", cursor: "pointer" }}>
              NEW TREE
            </button>
            <button disabled={!done} onClick={() => router.push("/missions/dots")} type="button"
              style={{ padding: "8px 14px", borderRadius: 10, border: `1px solid ${done ? "rgba(255,214,0,0.5)" : "rgba(255,255,255,0.08)"}`, background: done ? "rgba(255,214,0,0.1)" : "transparent", color: done ? "#ffd600" : "rgba(255,255,255,0.22)", fontSize: "0.68rem", fontFamily: "var(--font-display)", letterSpacing: "0.1em", cursor: done ? "pointer" : "not-allowed" }}>
              NEXT MISSION →
            </button>
          </div>
        </div>

        {/* CENTER – tree scene */}
        <div className="mg-tree-wrap">
          <div className="mg-tree-scene">
            {/* Real mango tree PNG — mix-blend-mode removes white background */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/Mangotree1.png"
              alt="Mango tree"
              style={{
                position: "absolute",
                inset: 0,
                width: "100%",
                height: "100%",
                objectFit: "contain",
                objectPosition: "center bottom",
                userSelect: "none",
                pointerEvents: "none",
                mixBlendMode: "multiply",
              }}
            />

            {/* Mangoes overlaid on tree */}
            {mangoes.filter((m) => m.state !== "done").map((mango) => (
              <motion.button key={mango.id} type="button"
                className={`mg-mango ${mango.ripe ? "mg-mango-ripe" : "mg-mango-raw"} ${wrongId === mango.id ? "mg-mango-wrong" : ""}`}
                style={{ left: `${mango.x}%`, top: `${mango.y}%` }}
                animate={mango.state === "flying"
                  ? { x: mango.flyDx, y: mango.flyDy, scale: 0.25, opacity: 0, rotate: 720 }
                  : { x: 0, y: 0, scale: 1, opacity: 1, rotate: 0 }}
                transition={{ duration: 0.65, ease: [0.4, 0, 0.2, 1] }}
                onClick={(e) => tapMango(mango, e)}
              >
                {mango.ripe ? "🥭" : "🍏"}
              </motion.button>
            ))}

            {/* Basket — bigger and attractive, id used for fly-to targeting */}
            <div id="mg-basket-target" className="mg-basket">
              <span style={{ fontSize: "2.6rem", lineHeight: 1 }}>🧺</span>
              <span style={{ fontFamily: "var(--font-display)", fontSize: "0.65rem", fontWeight: 700, color: "#ffd600", letterSpacing: "0.1em" }}>
                {collectedCount}/5
              </span>
            </div>

            {/* Hint bar */}
            <div className="mg-hint">
              💡 HINT: TAP THE GLOWING MANGOES INTO THE BASKET!
            </div>
          </div>
        </div>

        {/* RIGHT PANEL */}
        <div className="mg-right">
          <h3 style={{ fontFamily: "var(--font-display)", fontSize: "0.65rem", letterSpacing: "0.18em", color: "#ffd600", marginBottom: 16 }}>
            HOW TO PLAY
          </h3>
          {[
            { icon: "🥭", text: "Tap the ripe mangoes to collect them into the basket." },
            { icon: "⭐", text: "Each mango reveals something special about Dev." },
            { icon: "🏆", text: "Collect all 5 to complete the mission!" },
          ].map((item) => (
            <div key={item.text} style={{ display: "flex", gap: 10, marginBottom: 14, alignItems: "flex-start" }}>
              <span style={{ fontSize: "1.1rem", flexShrink: 0 }}>{item.icon}</span>
              <p style={{ fontSize: "0.78rem", color: "rgba(255,255,255,0.62)", lineHeight: 1.55 }}>{item.text}</p>
            </div>
          ))}
        </div>
      </div>

      {/* ── Bottom message cards ── */}
      <div className="mg-cards-section">
        <h2 className="mg-cards-title">★ MANGOES &amp; MESSAGES ★</h2>
        <div className="mg-cards-grid">
          {MANGO_CARDS.map((card, i) => {
            const unlocked = i < collectedCount;
            const isLast = i === 4;
            return (
              <motion.div key={i}
                className={`mg-card ${unlocked ? "mg-card-unlocked" : "mg-card-locked"} ${isLast && unlocked ? "mg-card-final" : ""}`}
                initial={false}
                animate={unlocked ? { scale: 1, opacity: 1 } : { scale: 0.97, opacity: 0.4 }}
                transition={{ duration: 0.3 }}>
                <p className="mg-card-label">{i + 1} OF 5</p>
                <motion.p className="mg-card-emoji"
                  animate={unlocked ? { scale: [1, 1.2, 1], rotate: [0, -8, 8, 0] } : {}}
                  transition={{ duration: 0.5, delay: 0.1 }}>
                  {unlocked ? "🥭" : "🔒"}
                </motion.p>
                <p className="mg-card-note">{unlocked ? card.note : "???"}</p>
                <p className="mg-card-icon">{unlocked ? card.icon : "-"}</p>
                <div className="mg-card-badge" style={{ background: unlocked ? card.color + "22" : "transparent", borderColor: unlocked ? card.color + "55" : "transparent" }}>
                  <span style={{ color: unlocked ? card.color : "rgba(255,255,255,0.25)" }}>
                    {unlocked ? card.badge : "LOCKED"}
                  </span>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>

    {/* ── Full popup card ── */}
    <AnimatePresence>
      {popupCard && (() => {
        const card = MANGO_CARDS[popupCard.index];
        return (
          <motion.div key={popupCard.id}
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            style={{ position: "fixed", inset: 0, zIndex: 200, display: "flex", alignItems: "center", justifyContent: "center", padding: 20, background: "rgba(0,0,0,0.6)", backdropFilter: "blur(6px)" }}
            onClick={() => minimizePopup(popupCard)}>
            <motion.div
              initial={{ scale: 0.75, y: 30, opacity: 0 }}
              animate={{ scale: 1, y: 0, opacity: 1 }}
              exit={{ scale: 0.5, y: -80, x: 120, opacity: 0, transition: { duration: 0.45, ease: [0.4, 0, 0.2, 1] } }}
              transition={{ type: "spring", stiffness: 320, damping: 26 }}
              onClick={(e) => e.stopPropagation()}
              style={{ borderRadius: 28, padding: "32px 28px 24px", background: "rgba(8,8,12,0.97)", border: `2px solid ${card.color}55`, boxShadow: `0 12px 60px ${card.color}35, 0 0 0 1px rgba(255,255,255,0.05) inset`, maxWidth: 320, width: "100%", textAlign: "center" }}>
              <motion.p style={{ fontSize: "4rem", lineHeight: 1, marginBottom: 8 }}
                animate={{ scale: [1, 1.15, 1], rotate: [0, -8, 8, 0] }}
                transition={{ duration: 0.5, delay: 0.2 }}>🥭</motion.p>
              <p style={{ fontFamily: "var(--font-display)", fontSize: "0.52rem", color: card.color, letterSpacing: "0.22em", marginBottom: 10 }}>
                {popupCard.index + 1} OF 5 UNLOCKED
              </p>
              <p style={{ fontSize: "1rem", fontWeight: 700, color: "#fff", lineHeight: 1.45, marginBottom: 10 }}>{card.note}</p>
              <p style={{ fontSize: "1.6rem", marginBottom: 14 }}>{card.icon}</p>
              <div style={{ display: "inline-block", padding: "7px 18px", borderRadius: 999, background: card.color + "22", border: `1px solid ${card.color}55`, color: card.color, fontSize: "0.72rem", fontWeight: 700, fontFamily: "var(--font-display)", letterSpacing: "0.08em", marginBottom: 18 }}>
                {card.badge}
              </div>
              <p style={{ fontSize: "0.58rem", color: "rgba(255,255,255,0.25)", fontFamily: "var(--font-display)", letterSpacing: "0.12em" }}>TAP ANYWHERE TO MINIMIZE</p>
            </motion.div>
          </motion.div>
        );
      })()}
    </AnimatePresence>

    {/* ── Mini cards tray (top-right) ── */}
    <div style={{ position: "fixed", top: 58, right: 10, zIndex: 190, display: "flex", flexDirection: "column", gap: 6, alignItems: "flex-end" }}>
      {miniCards.map((mini) => (
        <motion.button key={mini.id} type="button"
          initial={{ scale: 0, x: 50, opacity: 0 }} animate={{ scale: 1, x: 0, opacity: 1 }}
          transition={{ type: "spring", stiffness: 280, damping: 22 }}
          onClick={() => setExpandedMiniId(mini.id)}
          style={{ width: 46, height: 46, borderRadius: "50%", border: `2px solid ${MANGO_CARDS[mini.index].color}70`, background: MANGO_CARDS[mini.index].color + "18", backdropFilter: "blur(8px)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "1.4rem", cursor: "pointer", boxShadow: `0 3px 12px ${MANGO_CARDS[mini.index].color}30` }}>
          🥭
        </motion.button>
      ))}
    </div>

    {/* ── Expanded mini card overlay ── */}
    <AnimatePresence>
      {expandedMiniId && (() => {
        const mini = miniCards.find((m) => m.id === expandedMiniId);
        if (!mini) return null;
        const card = MANGO_CARDS[mini.index];
        return (
          <motion.div key={expandedMiniId}
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            style={{ position: "fixed", inset: 0, zIndex: 200, display: "flex", alignItems: "center", justifyContent: "center", padding: 20, background: "rgba(0,0,0,0.6)", backdropFilter: "blur(6px)" }}
            onClick={() => setExpandedMiniId(null)}>
            <motion.div
              initial={{ scale: 0.6, x: 120, y: -60, opacity: 0 }}
              animate={{ scale: 1, x: 0, y: 0, opacity: 1 }}
              exit={{ scale: 0.6, x: 120, y: -60, opacity: 0 }}
              transition={{ type: "spring", stiffness: 300, damping: 26 }}
              onClick={(e) => e.stopPropagation()}
              style={{ borderRadius: 28, padding: "32px 28px 24px", background: "rgba(8,8,12,0.97)", border: `2px solid ${card.color}55`, boxShadow: `0 12px 60px ${card.color}35`, maxWidth: 320, width: "100%", textAlign: "center" }}>
              <p style={{ fontSize: "4rem", lineHeight: 1, marginBottom: 8 }}>🥭</p>
              <p style={{ fontFamily: "var(--font-display)", fontSize: "0.52rem", color: card.color, letterSpacing: "0.22em", marginBottom: 10 }}>
                {mini.index + 1} OF 5
              </p>
              <p style={{ fontSize: "1rem", fontWeight: 700, color: "#fff", lineHeight: 1.45, marginBottom: 10 }}>{card.note}</p>
              <p style={{ fontSize: "1.6rem", marginBottom: 14 }}>{card.icon}</p>
              <div style={{ display: "inline-block", padding: "7px 18px", borderRadius: 999, background: card.color + "22", border: `1px solid ${card.color}55`, color: card.color, fontSize: "0.72rem", fontWeight: 700, fontFamily: "var(--font-display)", letterSpacing: "0.08em", marginBottom: 18 }}>
                {card.badge}
              </div>
              <p style={{ fontSize: "0.58rem", color: "rgba(255,255,255,0.25)", fontFamily: "var(--font-display)", letterSpacing: "0.12em" }}>TAP ANYWHERE TO CLOSE</p>
            </motion.div>
          </motion.div>
        );
      })()}
    </AnimatePresence>
    </div>
  );
}
