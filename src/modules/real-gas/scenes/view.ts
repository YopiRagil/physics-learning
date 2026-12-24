// Shared colours and helpers for these scenes.
export { axes, niceMax, stage } from '../../../core/stage3d';

export const COLORS = { n2: '#60a5fa', co2: '#a78bfa', he: '#fbbf24', wall: '#64748b', piston: '#94a3b8', rod: '#475569', pull: '#4ade80', size: '#fb923c', liquid: '#0ea5e9', gas: '#7dd3fc', hot: '#ef4444', cold: '#2563eb', metal: '#475569', good: '#4ade80', warn: '#fb923c', muted: '#64748b' };

/** Repeatable scatter between 0 and 1 for particle `i`. */
export const scatter = (i: number, series: number) => {
  const x = Math.sin(i * 12.9898 + series * 78.233) * 43758.5453;
  return x - Math.floor(x);
};

/** Mix of two "#rrggbb" colours; 0 gives the first and 1 the second. */
export const mix = (from: string, to: string, part: number) => {
  const p = Math.max(0, Math.min(1, part));
  const at = (hex: string, i: number) => Number.parseInt(hex.slice(i, i + 2), 16);
  return `#${[1, 3, 5].map((i) => Math.round(at(from, i) + (at(to, i) - at(from, i)) * p).toString(16).padStart(2, '0')).join('')}`;
};
