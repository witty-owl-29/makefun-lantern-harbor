// Tiny WebAudio synth: a bright chime for a find, a low buzz for a miss,
// a little arpeggio on the win. No audio files, nothing to download.

let audioCtx = null;

function ensureContext() {
  if (!audioCtx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    audioCtx = new AC();
  }
  if (audioCtx.state === "suspended") audioCtx.resume();
  return audioCtx;
}

function tone(freq, startIn, length, type = "sine", volume = 0.16) {
  const ctx = ensureContext();
  if (!ctx) return;
  const t0 = ctx.currentTime + startIn;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  gain.gain.setValueAtTime(0, t0);
  gain.gain.linearRampToValueAtTime(volume, t0 + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + length);
  osc.connect(gain).connect(ctx.destination);
  osc.start(t0);
  osc.stop(t0 + length + 0.05);
}

export function playFindSound(streak) {
  const base = 660 + Math.min(streak, 8) * 55;
  tone(base, 0, 0.16, "sine", 0.18);
  tone(base * 1.5, 0.07, 0.22, "sine", 0.16);
}

export function playMissSound() {
  tone(170, 0, 0.2, "square", 0.07);
  tone(128, 0.05, 0.24, "square", 0.06);
}

export function playHintSound() {
  tone(1046, 0, 0.14, "triangle", 0.13);
  tone(1318, 0.1, 0.18, "triangle", 0.12);
}

export function playWinSound() {
  [523, 659, 784, 1046, 1318].forEach((f, i) => tone(f, i * 0.11, 0.34, "triangle", 0.17));
}

export function playClickSound() {
  tone(880, 0, 0.07, "triangle", 0.08);
}
