"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import GameShell from "@/components/GameShell";
import { completeMission, getProgress } from "@/lib/game-progress";
import { playSound } from "@/lib/sounds";

type Pair = {
  id: string;
  image: string;
  message: string;
};

type Card = {
  uid: string;
  pairId: string;
  image: string;
  matched: boolean;
};

const PAIRS: Pair[] = [
  { id: "photo33", image: "/images/photo33.jpg",   message: " our first meet-up spot. Main character entry scene unlocked." },
  { id: "photo22", image: "/images/photo22.jpg",   message: "so many good and okay okay things happened here... full comedy, full drama, still iconic." },
  { id: "photo11", image: "/images/photo11.jpg",   message: " I love riding with you on your bike. Best vibe, best view, best company." },
  { id: "photo44", image: "/images/Photo44.jpeg",  message: "my lovely cute Miro!!!!" },
  { id: "photo55", image: "/images/Photo55.jpeg",  message: " thank you for the tasty mango. My favorite fruit forever." },
  { id: "photo66", image: "/images/photo66.jpeg",  message: "vibing with you hits different 🎵 hope so you remember this day." },
  { id: "photo77", image: "/images/photo77.jpeg",  message: "my forever rose is you 🌹" },
];

function buildDeck(): Card[] {
  const duplicated = PAIRS.flatMap((pair, idx) => [
    { uid: `${pair.id}-a-${idx}`, pairId: pair.id, image: pair.image, matched: false },
    { uid: `${pair.id}-b-${idx}`, pairId: pair.id, image: pair.image, matched: false },
  ]);

  return [...duplicated].sort(() => Math.random() - 0.5);
}

export default function RideMissionPage() {
  const router = useRouter();
  const [cards, setCards] = useState<Card[]>([]);
  const [flipped, setFlipped] = useState<string[]>([]);
  const [moves, setMoves] = useState(0);
  const [popupMessage, setPopupMessage] = useState<string | null>(null);
  const [showFinalPopup, setShowFinalPopup] = useState(false);
  const [status, setStatus] = useState("Flip two cards and match all memories.");

  useEffect(() => {
    const progress = getProgress();
    if (!progress.excuse) {
      router.push("/missions/excuse");
    }

    const t = window.setTimeout(() => setCards(buildDeck()), 0);
    return () => window.clearTimeout(t);
  }, [router]);

  const matchedCount = useMemo(() => cards.filter((card) => card.matched).length / 2, [cards]);
  const completed = matchedCount === PAIRS.length && cards.length > 0;
  const checking = flipped.length === 2;

  useEffect(() => {
    if (flipped.length !== 2) {
      return;
    }

    const [firstId, secondId] = flipped;
    const first = cards.find((card) => card.uid === firstId);
    const second = cards.find((card) => card.uid === secondId);

    if (!first || !second) {
      return;
    }

    const isMatch = first.pairId === second.pairId;

    const timer = window.setTimeout(() => {
      if (isMatch) {
        playSound("match");
        setCards((prev) => prev.map((card) => (
          card.pairId === first.pairId ? { ...card, matched: true } : card
        )));
        const pair = PAIRS.find((entry) => entry.id === first.pairId);
        setPopupMessage(pair?.message ?? "Memory unlocked.");
        setStatus("Match found. Memory unlocked.");
      } else {
        playSound("no-match");
        setStatus("Not a match. Try another pair.");
      }

      setFlipped([]);
    }, isMatch ? 380 : 720);

    return () => window.clearTimeout(timer);
  }, [cards, flipped]);

  useEffect(() => {
    if (completed) {
      completeMission("ride");
      playSound("mission-complete");
      setPopupMessage(null);
      const t = window.setTimeout(() => setShowFinalPopup(true), 600);
      return () => window.clearTimeout(t);
    }
  }, [completed]);

  const statusText = completed ? "All memories matched. Final page unlocked in Hub." : status;

  const canFlip = (card: Card) => {
    if (popupMessage) return false;
    if (checking) return false;
    if (card.matched) return false;
    if (flipped.includes(card.uid)) return false;
    if (flipped.length >= 2) return false;
    return true;
  };

  const isFaceUp = (card: Card) => card.matched || flipped.includes(card.uid);

  const flipCard = (card: Card) => {
    if (!canFlip(card)) {
      return;
    }

    playSound("flip");
    setFlipped((prev) => [...prev, card.uid]);

    if (flipped.length === 1) {
      setMoves((prev) => prev + 1);
    }
  };

  const resetGame = () => {
    setCards(buildDeck());
    setFlipped([]);
    setMoves(0);
    setPopupMessage(null);
    setShowFinalPopup(false);
    setStatus("Flip two cards and match all memories.");
  };

  return (
    <GameShell
      title="Mission 4: Memory Puzzle"
      subtitle="14 cards, 7 image pairs. Match every pair to unlock final page."
    >
      <section className="hud mb-4 p-4 text-sm">
        <p className="section-title">Memory Console</p>
        <div className="mt-3 grid grid-cols-3 gap-2">
          <div className="memory-chip">
            <p className="memory-chip-label">Pairs</p>
            <p className="memory-chip-value">{matchedCount}/{PAIRS.length}</p>
          </div>
          <div className="memory-chip">
            <p className="memory-chip-label">Moves</p>
            <p className="memory-chip-value">{moves}</p>
          </div>
          <div className="memory-chip">
            <p className="memory-chip-label">Status</p>
            <p className="memory-chip-value">{completed ? "Done" : "Live"}</p>
          </div>
        </div>
        <p className="mt-3" style={{ color: "rgba(255,255,255,0.65)" }}>{statusText}</p>
      </section>

      <section className="hud mb-4 p-4 text-sm">
        <p className="section-title">Memory Board</p>
        <div className="memory-grid mt-3">
          {cards.map((card) => {
            const faceUp = isFaceUp(card);

            return (
              <button
                key={card.uid}
                type="button"
                className={`memory-card ${faceUp ? "memory-card-flipped" : ""}`}
                onClick={() => flipCard(card)}
                disabled={!canFlip(card)}
              >
                <span className="memory-card-inner">
                  <span className="memory-card-front">?</span>
                  <span className="memory-card-back">
                    <Image src={card.image} alt="Memory card image" fill sizes="(max-width: 480px) 20vw, 90px" />
                  </span>
                </span>
              </button>
            );
          })}
        </div>
      </section>

      <div className="grid grid-cols-3 gap-2">
        <Link className="btn text-center" href="/hub">Hub</Link>
        <button className="btn" onClick={resetGame} type="button">Retry</button>
        <button className="btn" disabled={!completed} onClick={() => router.push("/hub")} type="button">
          Back to Hub
        </button>
      </div>

      {popupMessage ? (
        <div className="memory-popup-wrap" role="dialog" aria-modal="true">
          <div className="memory-popup">
            <button
              type="button"
              className="memory-popup-close"
              onClick={() => setPopupMessage(null)}
              aria-label="Close memory message"
            >
              ×
            </button>
            <p className="section-title">Memory Unlocked</p>
            <p className="memory-popup-text">{popupMessage}</p>
          </div>
        </div>
      ) : null}

      {showFinalPopup ? (
        <div className="memory-popup-wrap" role="dialog" aria-modal="true">
          <div className="memory-popup">
            <button
              type="button"
              className="memory-popup-close"
              onClick={() => setShowFinalPopup(false)}
              aria-label="Close mission complete message"
            >
              ×
            </button>
            <p className="section-title">Mission Completed</p>
            <p className="memory-popup-text">
              I just wanted to see your inner child, so I made these cool little games for you.
              Hope you had fun, da. Back to Hub now, final page is unlocked.
            </p>
            <div className="mt-4">
              <button className="btn" onClick={() => router.push("/hub")} type="button">
                Back to Hub
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </GameShell>
  );
}
