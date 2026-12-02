// sound.js — tiny WebAudio blips for the garden's small satisfactions.
// No audio files: every sound is two or three oscillator notes, and the
// whole thing stays silent until the first click unlocks the context.

let ctx = null;

function ac() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, t0, dur, type = 'sine', gain = 0.06) {
  const a = ac();
  if (!a) return;
  const o = a.createOscillator();
  const g = a.createGain();
  o.type = type;
  o.frequency.value = freq;
  g.gain.setValueAtTime(gain, a.currentTime + t0);
  g.gain.exponentialRampToValueAtTime(0.0001, a.currentTime + t0 + dur);
  o.connect(g).connect(a.destination);
  o.start(a.currentTime + t0);
  o.stop(a.currentTime + t0 + dur);
}

export const sfx = {
  plant() { tone(420, 0, 0.09, 'triangle'); tone(620, 0.06, 0.1, 'triangle'); },
  water() { tone(880, 0, 0.07, 'sine', 0.04); tone(660, 0.05, 0.07, 'sine', 0.04); tone(990, 0.1, 0.08, 'sine', 0.04); },
  hoe() { tone(220, 0, 0.06, 'square', 0.035); tone(180, 0.05, 0.07, 'square', 0.03); },
  harvest() { tone(660, 0, 0.08, 'triangle'); tone(880, 0.06, 0.12, 'triangle'); },
  coin() { tone(1180, 0, 0.07, 'square', 0.035); tone(1560, 0.06, 0.12, 'square', 0.035); },
  error() { tone(160, 0, 0.14, 'sawtooth', 0.04); },
  dawn() { tone(523, 0, 0.12, 'triangle'); tone(659, 0.1, 0.12, 'triangle'); tone(784, 0.2, 0.2, 'triangle'); },
};
