// Shared colours and helpers for these scenes.
import type { Vec3 } from '../../../core/view3d';

export { axes, niceMax, stage } from '../../../core/stage3d';

export const COLORS = { copper: '#f97316', sulfate: '#4ade80', electron: '#fde047', liquid: '#1d6fd1', water: '#38bdf8', steel: '#cbd5e1', supply: '#475569', wire: '#b45309', hydrogen: '#7dd3fc', oxygen: '#f87171', hair: '#a16207', good: '#4ade80', warn: '#fb923c', muted: '#64748b' };

/** Mix of two "#rrggbb" colours; `share` 0 gives the first. */
export function mix(a: string, b: string, share: number): string {
  const s = Math.min(1, Math.max(0, share));
  const part = (hex: string, i: number) => Number.parseInt(hex.slice(1 + 2 * i, 3 + 2 * i), 16);
  return `#${[0, 1, 2].map((i) => Math.round(part(a, i) * (1 - s) + part(b, i) * s).toString(16).padStart(2, '0')).join('')}`;
}

/** Point at a distance along a path; the distance wraps around. */
export function along(path: Vec3[], share: number): Vec3 {
  const lengths = path.slice(1).map((b, i) => Math.hypot(b[0] - path[i][0], b[1] - path[i][1], b[2] - path[i][2]));
  let rest = (((share % 1) + 1) % 1) * lengths.reduce((sum, l) => sum + l, 0);
  let i = 0;
  while (i < lengths.length - 1 && rest > lengths[i]) { rest -= lengths[i]; i += 1; }
  const f = rest / lengths[i];
  return [0, 1, 2].map((k) => path[i][k] + f * (path[i + 1][k] - path[i][k])) as unknown as Vec3;
}

/** Repeatable scatter between 0 and 1 for particle `i`. */
export const scatter = (i: number, series: number) => {
  const x = Math.sin(i * 12.9898 + series * 78.233) * 43758.5453;
  return x - Math.floor(x);
};
