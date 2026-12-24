// Shared colours and helpers for these scenes.
export { axes, niceMax, stage } from '../../../core/stage3d';

export const COLORS = { electron: '#60a5fa', slit: '#64748b', screen: '#1e3a5f', hit: '#a7f3d0', part: '#475569', wave: '#fde047', other: '#f472b6', chance: '#4ade80', well: '#94a3b8', good: '#4ade80', warn: '#fb923c', muted: '#64748b' };

/** Repeatable scatter between 0 and 1 for particle `i`. */
export const scatter = (i: number, series: number) => {
  const x = Math.sin(i * 12.9898 + series * 78.233) * 43758.5453;
  return x - Math.floor(x);
};
