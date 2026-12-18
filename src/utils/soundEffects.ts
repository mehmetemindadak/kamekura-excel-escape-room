const KEY = 'kamekura_sound_v1';

let ctx: AudioContext | null = null;
let enabled = localStorage.getItem(KEY) !== 'off';

export const isSoundOn = () => enabled;
export const setSoundOn = (v: boolean) => {
  enabled = v;
  localStorage.setItem(KEY, v ? 'on' : 'off');
};

function ac(): AudioContext | null {
  if (!enabled) return null;
  try {
    const Ctor = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!ctx) ctx = new Ctor();
    if (ctx.state === 'suspended') void ctx.resume();
    return ctx;
  } catch {
    return null;
  }
}

function tone(c: AudioContext, freq: number, start: number, dur: number, type: OscillatorType, vol: number, endFreq?: number) {
  const o = c.createOscillator();
  const g = c.createGain();
  o.type = type;
  const t0 = c.currentTime + start;
  o.frequency.setValueAtTime(freq, t0);
  if (endFreq) o.frequency.exponentialRampToValueAtTime(endFreq, t0 + dur);
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(vol, t0 + 0.008);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  o.connect(g).connect(c.destination);
  o.start(t0);
  o.stop(t0 + dur + 0.02);
}

/** Double metallic click-clack followed by C5 -> E5 -> G5 -> B5 */
export function playUnlockSound() {
  const c = ac();
  if (!c) return;
  tone(c, 2400, 0, 0.03, 'square', 0.12, 1200);
  tone(c, 700, 0, 0.05, 'triangle', 0.15, 300);
  tone(c, 1800, 0.1, 0.03, 'square', 0.12, 900);
  tone(c, 500, 0.1, 0.07, 'triangle', 0.18, 200);
  [523.25, 659.25, 783.99, 987.77].forEach((f, i) => {
    tone(c, f, 0.26 + i * 0.11, 0.25, 'sine', 0.2);
    tone(c, f * 2, 0.26 + i * 0.11, 0.2, 'triangle', 0.05);
  });
}

/** Short, dull, low lock-rejected buzz */
export function playErrorSound() {
  const c = ac();
  if (!c) return;
  tone(c, 140, 0, 0.22, 'sawtooth', 0.18, 70);
  tone(c, 90, 0.02, 0.26, 'square', 0.1, 55);
}

/** Richer celebration chord for the final vault */
export function playVictorySound() {
  const c = ac();
  if (!c) return;
  playUnlockSound();
  const base = 0.75;
  [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => tone(c, f, base + i * 0.09, 0.4, 'sine', 0.18));
  [261.63, 329.63, 392, 523.25, 659.25, 783.99, 1046.5].forEach((f) => {
    tone(c, f, base + 0.45, 1.5, 'sine', 0.12);
    tone(c, f * 2, base + 0.45, 1.2, 'triangle', 0.04);
  });
  tone(c, 130.81, base + 0.45, 1.6, 'sine', 0.2);
}
