/** Tiny store the WebGL backdrop reads every frame: colours + motion, set by album pages. */
export type MotionPreset = 'auto' | 'gentle-drift' | 'diagonal-sweep' | 'tidal-pulse' | 'orbital-swirl';
export type AmbientTheme = { a: [number, number, number]; b: [number, number, number]; angle: number; speed: number; freq: number; phase: number; gain: number; swirl: number };

export const SITE_THEME: AmbientTheme = { a: [0.118, 0.533, 0.898], b: [0.22, 0.741, 0.973], angle: 0, speed: 1, freq: 1, phase: 0, gain: 1, swirl: 0 };

let current: AmbientTheme = SITE_THEME;
export const getAmbient = () => current;
/** Freeze the WebGL backdrop while a heavy transition owns the GPU (cassette IN/OUT). */
let paused = false;
export const isAmbientPaused = () => paused;
export const pauseAmbient = (v: boolean) => { paused = v; };
export function setAmbient(t: Partial<AmbientTheme> | null) {
  current = t ? { ...current, ...t } : SITE_THEME;
}

export const hexToRgb = (hex: string): [number, number, number] => {
  const m = /^#?([0-9a-f]{6})$/i.exec(hex.trim());
  if (!m) return SITE_THEME.b;
  const n = parseInt(m[1], 16);
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
};

/** Deterministic per-folder choreography from the slug, optionally steered by a Studio preset. */
export function motionFor(slug: string, preset: MotionPreset = 'auto') {
  let h = 2166136261;
  for (let i = 0; i < slug.length; i++) { h ^= slug.charCodeAt(i); h = Math.imul(h, 16777619); }
  const r = (k: number) => (((h >>> (k * 5)) & 1023) / 1023);
  const base = { angle: r(0) * Math.PI * 2, speed: 0.75 + r(1) * 0.6, freq: 0.85 + r(2) * 0.4, phase: r(3) * 40, swirl: 0 };
  switch (preset) {
    case 'gentle-drift': return { ...base, speed: 0.55, freq: 0.8 };
    case 'diagonal-sweep': return { ...base, angle: Math.PI / 4 + r(0) * 0.3, speed: 1.15, freq: 1 };
    case 'tidal-pulse': return { ...base, angle: Math.PI / 2, speed: 0.9, freq: 1.25 };
    case 'orbital-swirl': return { ...base, speed: 0.85, swirl: 0.35 };
    default: return base;
  }
}
