"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import GameShell from "@/components/GameShell";
import { completeMission, getProgress } from "@/lib/game-progress";
import { playSound } from "@/lib/sounds";

type Item = { id: string; label: string; needed: boolean; emoji: string; slot: string };

const items: Item[] = [
  { id: "brown_shirt", label: "Brown Shirt",    needed: true,  emoji: "👕", slot: "shirt" },
  { id: "watch",       label: "Samsung Watch",  needed: true,  emoji: "⌚", slot: "watch" },
  { id: "jeans",       label: "Jeans",          needed: true,  emoji: "👖", slot: "jeans" },
  { id: "shoes",       label: "Shoes",          needed: true,  emoji: "👟", slot: "shoes" },
  { id: "helmet",      label: "Helmet",         needed: true,  emoji: "🪖", slot: "helmet" },
  { id: "sunglasses",  label: "Sunglasses",     needed: false, emoji: "🕶️", slot: "extra" },
  { id: "tie",         label: "Office Tie",     needed: false, emoji: "👔", slot: "extra" },
  { id: "scarf",       label: "Winter Scarf",   needed: false, emoji: "🧣", slot: "extra" },
];

export default function DressMissionPage() {
  const router = useRouter();
  const [picked, setPicked] = useState<Record<string, boolean>>({});
  const [status, setStatus] = useState("Pick the 5 correct outfit items.");

  useEffect(() => {
    const progress = getProgress();
    if (!progress.excuse) {
      router.push("/missions/excuse");
    }
  }, [router]);

  const neededDone = useMemo(() => {
    return items.filter((item) => item.needed).every((item) => picked[item.id]);
  }, [picked]);

  const wrongCount = useMemo(() => {
    return items.filter((item) => !item.needed && picked[item.id]).length;
  }, [picked]);

  const toggleItem = (item: Item) => {
    setPicked((prev) => {
      const nextPicked = { ...prev, [item.id]: !prev[item.id] };
      const nextNeededDone = items.filter((entry) => entry.needed).every((entry) => nextPicked[entry.id]);
      const nextWrongCount = items.filter((entry) => !entry.needed && nextPicked[entry.id]).length;

      if (nextNeededDone && nextWrongCount === 0) {
        completeMission("dress");
        playSound("levelup");
        setStatus("Birthday outfit ready. Ride mission unlocked.");
      } else if (!item.needed) {
        playSound("wrong");
        setStatus("Careful. That item is not part of the birthday look.");
      } else {
        playSound("tap");
        setStatus("Good pick. Keep building the birthday outfit.");
      }

      return nextPicked;
    });
  };

  return (
    <GameShell
      title="Mission 4: Dress Dev"
      subtitle="Build the birthday look: brown shirt, Samsung watch, jeans, shoes, helmet."
    >
      {/* Visual Avatar */}
      <section className="hud mb-4 p-4 text-center">
        <p className="section-title mb-3">Preview</p>
        <div style={{ display: "inline-flex", flexDirection: "column", alignItems: "center", gap: 2 }}>
          <div style={{ fontSize: "1.6rem" }}>{picked["helmet"] ? "🪖" : "😐"}</div>
          <div style={{ fontSize: "1.8rem", position: "relative" }}>
            {picked["watch"] ? <span style={{ position: "absolute", left: -28, top: 4, fontSize: "1.1rem" }}>⌚</span> : null}
            {picked["brown_shirt"] ? "👕" : "🫥"}
          </div>
          <div style={{ fontSize: "1.8rem" }}>{picked["jeans"] ? "👖" : "▬▬"}</div>
          <div style={{ fontSize: "1.6rem" }}>{picked["shoes"] ? "👟" : "  "}</div>
        </div>
        <p style={{ marginTop: 10, fontSize: "0.72rem", color: neededDone && wrongCount === 0 ? "#00e676" : "rgba(255,255,255,0.45)" }}>
          {neededDone && wrongCount === 0 ? "🎉 Birthday Outfit Ready!" : status}
        </p>
        <p style={{ fontSize: "0.65rem", color: "rgba(255,255,255,0.3)", marginTop: 4 }}>
          Items: {items.filter((item) => item.needed && picked[item.id]).length}/5
        </p>
      </section>

      {/* Item selector */}
      <section className="hud mb-4 p-4">
        <p className="section-title mb-3">Wardrobe</p>
        <div className="grid grid-cols-2 gap-2">
          {items.map((item) => (
            <button
              key={item.id}
              className={`dress-item ${picked[item.id] ? "dress-item-picked" : ""}`}
              onClick={() => toggleItem(item)}
              type="button"
              style={{ display: "flex", alignItems: "center", gap: 8 }}
            >
              <span style={{ fontSize: "1.2rem" }}>{item.emoji}</span>
              <span>{item.label}</span>
            </button>
          ))}
        </div>
      </section>

      <div className="grid grid-cols-3 gap-2">
        <Link className="btn text-center" href="/hub">Hub</Link>
        <button className="btn" onClick={() => setPicked({})} type="button">Reset</button>
        <button className="btn" disabled={!neededDone || wrongCount > 0} onClick={() => router.push("/missions/ride")} type="button">
          Next
        </button>
      </div>
    </GameShell>
  );
}
