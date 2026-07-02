// Web Audio API sound engine — no external dependencies
let _ctx: AudioContext | null = null;
let _muted = false;
let _unlockListenersBound = false;

function ctx(): AudioContext | null {
  if (typeof window === "undefined") return null;
  if (!_ctx) {
    try { _ctx = new AudioContext(); } catch { return null; }
  }
  return _ctx;
}

function bindMobileUnlockListeners(): void {
  if (typeof window === "undefined" || _unlockListenersBound) return;

  const tryUnlock = () => {
    const ac = ctx();
    if (!ac) return;
    void ac.resume().finally(() => {
      if (ac.state === "running") {
        window.removeEventListener("pointerdown", tryUnlock);
        window.removeEventListener("touchstart", tryUnlock);
        window.removeEventListener("keydown", tryUnlock);
        _unlockListenersBound = false;
      }
    });
  };

  window.addEventListener("pointerdown", tryUnlock, { passive: true });
  window.addEventListener("touchstart", tryUnlock, { passive: true });
  window.addEventListener("keydown", tryUnlock);
  _unlockListenersBound = true;
}

export function initSound(): void {
  if (typeof window === "undefined") return;
  _muted = localStorage.getItem("devos-muted") === "true";
  bindMobileUnlockListeners();
}

export function isMuted(): boolean { return _muted; }

export function toggleMute(): boolean {
  _muted = !_muted;
  if (typeof window !== "undefined") localStorage.setItem("devos-muted", String(_muted));
  return _muted;
}

function tone(freq: number, gain: number, start: number, dur: number, type: OscillatorType = "sine"): void {
  const ac = ctx();
  if (!ac) return;

  const schedule = () => {
    const now = ac.currentTime;
    const osc = ac.createOscillator();
    const g = ac.createGain();
    osc.connect(g);
    g.connect(ac.destination);
    osc.type = type;
    osc.frequency.value = freq;
    g.gain.setValueAtTime(gain, now + start);
    g.gain.exponentialRampToValueAtTime(0.001, now + start + dur);
    osc.start(now + start);
    osc.stop(now + start + dur + 0.01);
  };

  if (ac.state !== "running") {
    void ac.resume().then(schedule).catch(() => {
      // Ignore resume failures; sound will retry on next interaction.
    });
    return;
  }

  schedule();
}

export function playSound(type: "collect" | "wrong" | "levelup" | "tap" | "flip"): void {
  if (_muted) return;
  switch (type) {
    case "collect":
      tone(880, 0.28, 0, 0.06);
      tone(1320, 0.22, 0.06, 0.18);
      break;
    case "wrong":
      tone(180, 0.35, 0, 0.12, "sawtooth");
      tone(120, 0.2, 0.1, 0.18, "sawtooth");
      break;
    case "levelup":
      [440, 554, 659, 880].forEach((f, i) => tone(f, 0.2, i * 0.1, 0.25));
      break;
    case "tap":
      tone(600, 0.1, 0, 0.08);
      break;
    case "flip":
      tone(440, 0.15, 0, 0.05);
      tone(660, 0.12, 0.05, 0.12);
      break;
  }
}
