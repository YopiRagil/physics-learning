// Shared colours for these scenes.
export { axes, niceMax, stage } from '../../../core/stage3d';

export const COLORS = { glass: '#e0f2fe', metal: '#94a3b8', base: '#475569', light: '#fde68a', heat: '#ef4444', blue: '#3b82f6', yellow: '#facc15', red: '#f87171', good: '#4ade80', warn: '#fb923c', muted: '#64748b' };
/** Repeatable scatter between 0 and 1 for particle `i`. */
export const scatter = (i: number, series: number) => {
  const x = Math.sin(i * 12.9898 + series * 78.233) * 43758.5453;
  return x - Math.floor(x);
};
