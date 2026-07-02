// Web Audio API sound engine — no external dependencies
let _ctx: AudioContext | null = null;
let _muted = false;

function ctx(): AudioContext | null {
  if (typeof window === "undefined") return null;
  if (!_ctx) {
    try { _ctx = new AudioContext(); } catch { return null; }
  }
  if (_ctx.state === "suspended") _ctx.resume();
  return _ctx;
}

export function initSound(): void {
  if (typeof window === "undefined") return;
  _muted = localStorage.getItem("devos-muted") === "true";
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
  const osc = ac.createOscillator();
  const g = ac.createGain();
  osc.connect(g);
  g.connect(ac.destination);
  osc.type = type;
  osc.frequency.value = freq;
  g.gain.setValueAtTime(gain, ac.currentTime + start);
  g.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + start + dur);
  osc.start(ac.currentTime + start);
  osc.stop(ac.currentTime + start + dur + 0.01);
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
