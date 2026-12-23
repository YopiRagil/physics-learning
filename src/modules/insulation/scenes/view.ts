// Shared colours for these scenes.
export { axes, niceMax, stage } from '../../../core/stage3d';

export const COLORS = { hot: '#ef4444', cold: '#38bdf8', glass: '#bae6fd', metal: '#cbd5e1', foam: '#fef3c7', steel: '#94a3b8', coat: '#c084fc', heat: '#fb923c', good: '#4ade80', warn: '#fb923c', muted: '#64748b' };
/** Colour between cold blue and hot red. */
export function warmth(share: number): string {
  const s = Math.max(0, Math.min(1, share));
  const mix = (a: number, b: number) => Math.round(a + (b - a) * s).toString(16).padStart(2, '0');
  return `#${mix(0x38, 0xef)}${mix(0xbd, 0x44)}${mix(0xf8, 0x44)}`;
}
