// Shared colours for these scenes.
export { axes, niceMax, stage } from '../../../core/stage3d';

export const COLORS = { left: '#38bdf8', right: '#f97316', total: '#4ade80', wall: '#e2e8f0', heat: '#facc15', good: '#4ade80', warn: '#fb923c', muted: '#64748b' };

/** Blue when cold, orange-red when hot; `share` runs 0..1. */
export function warmth(share: number): string {
  const s = Math.max(0, Math.min(1, share));
  const hex = (value: number) => Math.round(value).toString(16).padStart(2, '0');
  return `#${hex(56 + 190 * s)}${hex(130 - 50 * s)}${hex(230 - 190 * s)}`;
}
