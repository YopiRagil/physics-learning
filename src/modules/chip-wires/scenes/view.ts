// Shared colours, number formats and solid parts for the wire scenes.
import { formatNumber } from '../../../core/format';
import type { Box } from '../../../core/stage3d';
import type { Vec3, View3d } from '../../../core/view3d';

export { axes, niceMax, stage } from '../../../core/stage3d';

export const COLORS = { low: '#334155', high: '#fbbf24', light: '#fde047', signal: '#38bdf8', board: '#166534', copper: '#d97706', aluminium: '#94a3b8', chip: '#475569', good: '#4ade80', warn: '#fb923c', bad: '#f87171', grain: '#c084fc', third: '#c084fc' };
export const GRAPH: Box = { x: 276, y: 66, width: 108, height: 130 };

/** Three significant digits. */
export const sig = (x: number): string => (x === 0 ? '0' : formatNumber(x, Math.max(0, 2 - Math.floor(Math.log10(Math.abs(x)) + 1e-9))).replace('-', '−'));
/** Time in seconds as value and unit. */
export function span(seconds: number): { value: string; unit: string } {
  const [factor, unit] = seconds >= 0.9995e-9 ? [1e-9, 'ns'] : seconds >= 0.9995e-12 ? [1e-12, 'ps'] : [1e-15, 'fs'];
  return seconds === 0 ? { value: '0', unit: 'ps' } : { value: sig(seconds / factor), unit };
}
export const showSpan = (seconds: number): string => {
  const q = span(seconds);
  return `${q.value} ${q.unit}`;
};
/** How many times slower than real, in words. */
export const slower = (factor: number): string => {
  const two = (x: number) => formatNumber(Number(x.toPrecision(2)), 1);
  return factor >= 0.995e12 ? `${two(factor / 1e12)} triliun` : `${two(factor / 1e9)} miliar`;
};
export const percent = (part: number): string => `${formatNumber(100 * part, 0)}%`;

export const mix = (from: string, to: string, part: number): string => {
  const [a, b] = [from, to].map((hex) => Number.parseInt(hex.slice(1), 16));
  const at = (shift: number) => Math.round(((a >> shift) & 255) + (((b >> shift) & 255) - ((a >> shift) & 255)) * Math.min(1, Math.max(0, part)));
  return `#${[16, 8, 0].map((shift) => at(shift).toString(16).padStart(2, '0')).join('')}`;
};
export const trace = (points: [number, number][]): string => `M ${points.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join(' L ')}`;

/** Wire along x whose colour is the voltage at that place, with a curtain above it whose height is the voltage. */
export function wire(view: View3d, [x0, y, z]: Vec3, length: number, size: [number, number], volts: (u: number) => number, { cells = 20, tall = 0, bias = 0, base = COLORS.low } = {}): void {
  const top = y + size[0] / 2;
  const step = length / cells;
  for (let i = 0; i < cells; i += 1) {
    const [u0, u1] = [i / cells, (i + 1) / cells];
    const [v0, v1] = [volts(u0), volts(u1)];
    view.box([x0 + (i + 0.5) * step, y, z], [step, size[0], size[1]], mix(base, COLORS.high, (v0 + v1) / 2), { bias });
    if (tall && Math.max(v0, v1) > 0.01) {
      const [a, b] = [x0 + i * step, x0 + (i + 1) * step];
      view.face([[a, top, z], [b, top, z], [b, top + tall * v1, z], [a, top + tall * v0, z]], COLORS.high, { opacity: 0.35, bias: bias + 30, stroke: 'none' });
      view.line([[a, top + tall * v0, z], [b, top + tall * v1, z]], COLORS.high, 2, { bias: bias + 32 });
    }
  }
}
/** Lamp at the end of a wire: lit once the signal has passed half of the supply. */
export function lamp(view: View3d, at: Vec3, on: boolean): void {
  view.ball(at, 6, on ? COLORS.good : '#475569', { bias: 60 });
}
