"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import GameShell from "@/components/GameShell";
import { completeMission, getProgress } from "@/lib/game-progress";

export default function BossMissionPage() {
  const router = useRouter();
  const [clicks, setClicks] = useState(0);
  const [status, setStatus] = useState("Final warning: do NOT click the button.");

  useEffect(() => {
    const progress = getProgress();
    if (!progress.ride) {
      router.push("/missions/ride");
    }
  }, [router]);

  const clickBoss = () => {
    const next = clicks + 1;
    setClicks(next);

    if (next === 1) {
      completeMission("boss");
      setStatus("I knew you would click. Welcome to Final Level.");
      return;
    }

    setStatus("Button clicked again. Chaos level rising.");
  };

  return (
    <GameShell
      title="Mission 6: Final Boss"
      subtitle="A giant button says DO NOT CLICK. You know what to do."
    >
      <section className="hud mb-4 p-4 text-sm text-center">
        <p className="section-title">Boss Arena</p>
        <p className="mt-2 text-cyan-100">{status}</p>

        <button className="boss-btn mt-4" onClick={clickBoss} type="button">
          DO NOT CLICK
        </button>

        <p className="mt-3">Clicks: {clicks}</p>
      </section>

      <div className="grid grid-cols-2 gap-2">
        <Link className="btn text-center" href="/hub">Hub</Link>
        <button className="btn" disabled={clicks < 1} onClick={() => router.push("/final")} type="button">
          Open Final Message
        </button>
      </div>
    </GameShell>
  );
}
