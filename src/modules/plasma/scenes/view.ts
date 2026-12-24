// Shared helpers: colours, fixed scattered points and texts for quantities that span many powers of ten.
import { formatNumber, formatSci } from '../../../core/format';

export { axes, stage } from '../../../core/stage3d';

export const COLORS = { electron: '#60a5fa', ion: '#f87171', atom: '#94a3b8', glow: '#c084fc', field: '#fde047', wave: '#4ade80', plasma: '#c084fc', good: '#4ade80', warn: '#fb923c', info: '#38bdf8' };

const part = (x: number) => x - Math.floor(x);
export const fraction = part;
const hash = (n: number) => part(Math.sin(n) * 43758.5453);
/** k-th point of a fixed random-looking sequence, each coordinate 0..1. */
export const scattered = (k: number): [number, number, number] => [hash(k * 12.9898 + 1), hash(k * 78.233 + 2), hash(k * 37.719 + 3)];
/** Back-and-forth motion between -1 and 1, one round trip per unit. */
export const bounce = (u: number) => 4 * Math.abs(part(u) - 0.5) - 1;

/** Number with three digits, in powers of ten when very large or small. */
export const compact = (x: number) => (x >= 1e5 || x < 0.001 ? formatSci(x, 1) : formatNumber(x, x < 1 ? 3 : x < 10 ? 2 : x < 100 ? 1 : 0));
export function lengthText(m: number): string {
  const [value, unit] = m >= 1000 ? [m / 1000, 'km'] : m >= 1 ? [m, 'm'] : m >= 1e-3 ? [m * 1e3, 'mm'] : m >= 1e-6 ? [m * 1e6, 'µm'] : [m * 1e9, 'nm'];
  return `${compact(value)} ${unit}`;
}
const POWER: Record<string, string> = { '-': '⁻', '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹' };
export const tenTo = (n: number) => `10${[...String(n)].map((c) => POWER[c]).join('')}`;
