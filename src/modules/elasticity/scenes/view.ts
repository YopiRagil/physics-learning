// Shared drawing and formatting helpers for the elasticity scenes (SVG, viewBox 0 0 400 300; the pictures are 3D).
// Colors: spring 1 blue, spring 2 orange, extensions yellow.
import { formatFixed, formatNumber } from '../../../core/format';
import { mountSvgRoot } from '../../../core/svg';
import type { Camera, Vec3, View3d } from '../../../core/view3d';

export const COLORS = { first: '#38bdf8', second: '#fb923c', block: '#f97316', plain: '#e2e8f0' };

const STYLE = `
.el-text { fill: var(--c-stage-text); font: 11px var(--font-body); }
.el-muted { fill: var(--c-stage-muted); font: 10.5px var(--font-body); }
.el-strong { fill: var(--c-stage-text); font: 700 11.5px var(--font-body); }
.el-halo { paint-order: stroke; stroke: var(--c-stage); stroke-width: 3px; stroke-linejoin: round; }
.el-guide { stroke: var(--c-stage-muted); stroke-width: 1; stroke-dasharray: 3 3; fill: none; }
.el-axis { stroke: var(--c-stage-muted); stroke-width: 1.2; fill: none; }
.el-line { fill: none; stroke: #e2e8f0; stroke-width: 2.5; stroke-linecap: round; }
`;

export function mountSvg(host: HTMLElement, ariaLabel: string) {
  return mountSvgRoot(host, ariaLabel, STYLE);
}

/** Value with 3 significant digits, e.g. 0.00196 -> "0,00196", 24.5 -> "24,5", 150 -> "150". */
export function sig3(value: number): string {
  if (!Number.isFinite(value) || value === 0) return '0';
  const digits = Math.min(8, Math.max(0, 2 - Math.floor(Math.log10(Math.abs(value)) + 1e-9)));
  return formatFixed(value, digits);
}

/** Value with 3 significant digits and no trailing zeros, e.g. 0.005 -> "0,005"; for short labels in the drawing. */
export function short3(value: number): string {
  return formatNumber(Number(value.toPrecision(3)), 8);
}

const PREFIXES: [number, string][] = [
  [1e9, 'G'],
  [1e6, 'M'],
  [1e3, 'k'],
  [1, ''],
  [1e-3, 'm'],
  [1e-6, 'μ'],
  [1e-9, 'n'],
];

/** Value and unit with an SI prefix chosen so the number lies between 1 and 1000, e.g. (0.00437, 'm') -> "4,37" and "mm". */
export function withPrefix(value: number, unit: string): { value: string; unit: string } {
  if (!Number.isFinite(value) || value === 0) return { value: '0', unit };
  const magnitude = Math.abs(value);
  const [factor, prefix] = PREFIXES.find(([f]) => magnitude / f >= 0.9995) ?? PREFIXES[PREFIXES.length - 1];
  return { value: sig3(value / factor), unit: `${prefix}${unit}` };
}

/** "4,37 mm" in one string. */
export function prefixed(value: number, unit: string): string {
  const p = withPrefix(value, unit);
  return `${p.value} ${p.unit}`;
}

/** Largest number of the form 1, 2 or 5 times a power of ten that does not exceed `value` (value > 0). */
export function niceFloor(value: number): number {
  const power = Math.pow(10, Math.floor(Math.log10(value) + 1e-9));
  for (const factor of [5, 2, 1]) if (factor * power <= value * (1 + 1e-9)) return factor * power;
  return power;
}

const DIM = '#facc15';

/** Ceiling slab whose lower face is at height 0, `width` wide. */
export function ceiling(view: View3d, width: number): void {
  view.box([0, 5, 0], [width, 10, 44], '#64748b', { bias: -500 });
}

/** Dashed line at height y that marks the length without a load. */
export function restLine(view: View3d, x0: number, x1: number, y: number): void {
  view.line([[x0, y, 0], [x1, y, 0]], '#94a3b8', 1, { dash: '3 3', bias: -100 });
}

/** A vertical dimension line with small end ticks at x, from height y0 to y1. */
export function dimension(view: View3d, x: number, y0: number, y1: number): void {
  view.line([[x, y0, 0], [x, y1, 0]], DIM, 1.5, { bias: 300 });
  for (const y of [y0, y1]) view.line([[x - 4, y, 0], [x + 4, y, 0]], DIM, 1.5, { bias: 300 });
}

/** World point that stays `across` px beside the origin on the screen, however far the picture is turned. */
export const beside = (camera: Camera, across: number, y: number): Vec3 => [across * Math.cos(camera.yaw), y, across * Math.sin(camera.yaw)];

/** Upright scale bar of `length` px downwards from `top`; it tilts with the picture, so it always fits the drawn extension. */
export function scaleBar(view: View3d, top: Vec3, length: number): void {
  const [x, y, z] = top;
  view.box([x, y - length / 2, z], [4, length, 4], '#cbd5e1');
  for (const end of [y, y - length]) view.box([x, end, z], [12, 1.5, 6], '#cbd5e1', { bias: 5 });
}
