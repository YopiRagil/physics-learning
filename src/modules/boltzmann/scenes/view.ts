// Shared colors for the Boltzmann scenes.
export { axes, niceMax, stage } from '../../../core/stage3d';

export const COLORS = { cold: '#38bdf8', warm: '#fb923c', hot: '#f87171', packet: '#fde047', step: '#475569', slab: '#334155', curve: '#c084fc', good: '#4ade80', warn: '#fb923c' };
export const LEVEL_COLORS = ['#38bdf8', '#4ade80', '#a3e635', '#fde047', '#fbbf24', '#fb923c', '#f87171', '#f472b6', '#c084fc', '#818cf8'];
/** Smooth 0..1 ramp. */
export const ease = (t: number): number => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t));
