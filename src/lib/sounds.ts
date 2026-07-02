// Web Audio API sound engine — no external dependencies
let _ctx: AudioContext | null = null;
let _muted = false;
let _unlockListenersBound = false;

function ctx(): AudioContext | null {
  if (typeof window === "undefined") return null;
  if (!_ctx) {
    try {
      const AC = window.AudioContext || (window as Window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AC) return null;
      _ctx = new AC();
    } catch {
      return null;
    }
  }
  return _ctx;
}

export function unlockSound(): void {
  const ac = ctx();
  if (!ac) return;

  const afterResume = () => {
    // Prime the audio graph with a near-silent oscillator to satisfy iOS unlock behavior.
    try {
      const osc = ac.createOscillator();
      const gain = ac.createGain();
      gain.gain.value = 0.0001;
      osc.frequency.value = 1;
      osc.connect(gain);
      gain.connect(ac.destination);
      osc.start();
      osc.stop(ac.currentTime + 0.01);
    } catch {
      // No-op if priming fails.
    }
  };

  if (ac.state !== "running") {
    void ac.resume().then(afterResume).catch(() => {
      // Ignore resume failures; next gesture can retry.
    });
    return;
  }

  afterResume();
}

function bindMobileUnlockListeners(): void {
  if (typeof window === "undefined" || _unlockListenersBound) return;

  const tryUnlock = () => {
    unlockSound();
    const ac = ctx();
    if (!ac) return;
    if (ac.state === "running") {
      if (ac.state === "running") {
        window.removeEventListener("pointerdown", tryUnlock);
        window.removeEventListener("touchstart", tryUnlock);
        window.removeEventListener("click", tryUnlock);
        window.removeEventListener("keydown", tryUnlock);
        _unlockListenersBound = false;
      }
    }
  };

  window.addEventListener("pointerdown", tryUnlock, { passive: true });
  window.addEventListener("touchstart", tryUnlock, { passive: true });
  window.addEventListener("click", tryUnlock, { passive: true });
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

export type SoundType =
  | "collect"
  | "wrong"
  | "levelup"
  | "tap"
  | "flip"
  | "quiz-correct"
  | "quiz-wrong"
  | "match"
  | "no-match"
  | "bomb-defuse"
  | "bomb-explode"
  | "sparkle"
  | "mission-complete";

export function playSound(type: SoundType): void {
  if (_muted) return;
  switch (type) {
    // ── existing ──────────────────────────────────────────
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

    // ── new ───────────────────────────────────────────────
    // Quiz correct — cheerful two-note blip
    case "quiz-correct":
      tone(660, 0.2, 0, 0.08);
      tone(990, 0.22, 0.09, 0.18);
      break;

    // Quiz wrong — low sawtooth rejection buzz
    case "quiz-wrong":
      tone(220, 0.28, 0, 0.09, "sawtooth");
      tone(150, 0.22, 0.08, 0.16, "sawtooth");
      break;

    // Memory match — sparkly rising triad
    case "match":
      tone(880,  0.18, 0,    0.12);
      tone(1108, 0.15, 0.06, 0.18);
      tone(1320, 0.12, 0.12, 0.22);
      break;

    // No match — soft low thud
    case "no-match":
      tone(160, 0.15, 0, 0.16, "triangle");
      break;

    // Bomb defuse — mechanical click + relief tone
    case "bomb-defuse":
      tone(1400, 0.14, 0,    0.04, "square");
      tone(440,  0.18, 0.05, 0.1);
      tone(660,  0.15, 0.14, 0.16);
      break;

    // Bomb explode — harsh descending burst
    case "bomb-explode":
      tone(140, 0.42, 0,    0.06, "sawtooth");
      tone(90,  0.35, 0.05, 0.14, "sawtooth");
      tone(60,  0.25, 0.15, 0.24, "sawtooth");
      break;

    // Sparkle — high twinkling sequence (gift reveals / final page)
    case "sparkle":
      [1760, 2093, 2637, 2093, 1760].forEach((f, i) =>
        tone(f, 0.1, i * 0.07, 0.12)
      );
      break;

    // Mission complete — triumphant fanfare
    case "mission-complete":
      [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.22, i * 0.12, 0.3));
      tone(1175, 0.25, 0.5, 0.55);
      break;
  }
}

/**
 * Trigger haptic vibration.
 * Works natively on Android (Chrome/Firefox/Samsung).
 * iOS Safari does not support navigator.vibrate — it silently no-ops.
 */
export function vibrate(pattern: number | number[]): void {
  if (typeof navigator !== "undefined" && typeof navigator.vibrate === "function") {
    try {
      navigator.vibrate(pattern);
    } catch {
      // Ignore — vibration not supported or blocked by browser policy.
    }
  }
}
