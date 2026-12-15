// Synthesised sound for Mirror Market: no audio files, only WebAudio.
// A soft marimba-like chime for finds, a dull buzz for misses, and a
// little arpeggio when a scene is cleared.

let audioContext = null;
let muted = false;

export function setMuted(value) {
  muted = value;
}

export function isMuted() {
  return muted;
}

function ensureContext() {
  if (muted) return null;
  if (!audioContext) {
    const Ctor = window.AudioContext || window.webkitAudioContext;
    if (!Ctor) return null;
    audioContext = new Ctor();
  }
  if (audioContext.state === 'suspended') audioContext.resume();
  return audioContext;
}

function tone(freq, startOffset, duration, type, volume, glideTo) {
  const ctx = ensureContext();
  if (!ctx) return;
  const t0 = ctx.currentTime + startOffset;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (glideTo) osc.frequency.exponentialRampToValueAtTime(glideTo, t0 + duration);
  gain.gain.setValueAtTime(0, t0);
  gain.gain.linearRampToValueAtTime(volume, t0 + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + duration);
  osc.connect(gain).connect(ctx.destination);
  osc.start(t0);
  osc.stop(t0 + duration + 0.05);
}

export function playFindSound(streak = 1) {
  const base = 660 + Math.min(streak, 8) * 45;
  tone(base, 0, 0.28, 'sine', 0.22);
  tone(base * 1.5, 0.07, 0.34, 'sine', 0.18);
  tone(base * 2, 0.14, 0.4, 'triangle', 0.12);
}

export function playMissSound() {
  tone(180, 0, 0.22, 'sawtooth', 0.07, 120);
  tone(90, 0, 0.22, 'square', 0.05, 70);
}

export function playHintSound() {
  tone(1180, 0, 0.5, 'sine', 0.1, 1560);
  tone(1760, 0.12, 0.45, 'sine', 0.07);
}

export function playTickSound() {
  tone(980, 0, 0.07, 'square', 0.045);
}

export function playSceneClearSound() {
  const notes = [523.25, 659.25, 783.99, 1046.5, 1318.5];
  notes.forEach((freq, i) => tone(freq, i * 0.11, 0.55, 'triangle', 0.16));
}

export function playVictorySound() {
  const notes = [523.25, 659.25, 783.99, 1046.5, 783.99, 1046.5, 1318.5, 1568];
  notes.forEach((freq, i) => tone(freq, i * 0.14, 0.7, 'triangle', 0.17));
  tone(261.63, 0, 1.4, 'sine', 0.1);
}

export function playClickSound() {
  tone(740, 0, 0.08, 'triangle', 0.08);
}
