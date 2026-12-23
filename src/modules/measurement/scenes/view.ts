// Shared drawing and formatting helpers for the measurement scenes (SVG, viewBox 0 0 400 300). Everything is positioned
// from plain numbers so no element can leave the stage. Colors: A / p blue, B / l orange, resultant / result green.
import { formatFixed } from '../../../core/format';
import { mountSvgRoot } from '../../../core/svg';
import type { Vec3, View3d } from '../../../core/view3d';

export const COLORS = { a: '#38bdf8', b: '#fb923c', result: '#4ade80', truth: '#facc15', band: '#a78bfa' };

const STYLE = `
.ms-text { fill: var(--c-stage-text); font: 11px var(--font-body); }
.ms-muted { fill: var(--c-stage-muted); font: 10.5px var(--font-body); }
.ms-strong { fill: var(--c-stage-text); font: 700 11.5px var(--font-body); }
.ms-halo { paint-order: stroke; stroke: var(--c-stage); stroke-width: 3px; stroke-linejoin: round; }
.ms-axis { stroke: var(--c-stage-muted); stroke-width: 1.2; fill: none; }
.ms-dash { fill: none; stroke-width: 1.4; stroke-dasharray: 4 3; }
`;

export function mountSvg(host: HTMLElement, ariaLabel: string) {
  return mountSvgRoot(host, ariaLabel, STYLE);
}

/** Solid arrow in the plane z, `thick` px deep: a bar with a wedge as its head. Nothing is drawn below 1 px. */
export function solidArrow(view: View3d, [x0, y0, z]: Vec3, [x1, y1]: Vec3, width: number, thick: number, color: string, bias: number): void {
  const length = Math.hypot(x1 - x0, y1 - y0);
  if (length < 1) return;
  const [ux, uy] = [(x1 - x0) / length, (y1 - y0) / length];
  const head = Math.min(12, length * 0.6);
  const [nx, ny] = [x1 - ux * head, y1 - uy * head];
  const wing = width / 2 + 4;
  const shaft = length - head;
  view.box([x0 + (ux * shaft) / 2, y0 + (uy * shaft) / 2, z], [shaft, width, thick], color, { turn: Math.atan2(uy, ux), bias });
  view.prism([[x1, y1], [nx - uy * wing, ny + ux * wing], [nx + uy * wing, ny - ux * wing]], z, thick, color, { bias: bias + 1 });
}

export const fmt = (v: number) => v.toFixed(1);

/** Value with 3 significant digits, e.g. 0.00196 -> "0,00196", 24.5 -> "24,5", 150 -> "150". */
export function sig3(value: number): string {
  if (!Number.isFinite(value) || value === 0) return '0';
  const digits = Math.min(8, Math.max(0, 2 - Math.floor(Math.log10(Math.abs(value)) + 1e-9)));
  return formatFixed(value, digits);
}

/**
 * A result written as value ± uncertainty: the uncertainty rounded to two significant digits and the value rounded to
 * the same decimal place, e.g. (25.537, 0.1047) -> { value: "25,54", uncertainty: "0,10" }.
 */
export function roundResult(value: number, uncertainty: number): { value: string; uncertainty: string; decimals: number } {
  if (!(uncertainty > 0)) return { value: formatFixed(value, 2), uncertainty: '0', decimals: 2 };
  let decimals = 1 - Math.floor(Math.log10(uncertainty) + 1e-9); // may be negative for uncertainties of 100 or more
  // rounding can carry into a third digit (0.0996 -> 0.100): then one decimal fewer keeps two significant digits
  if (Math.round(uncertainty * 10 ** decimals) >= 100) decimals -= 1;
  const round = (x: number): number => (decimals >= 0 ? x : Math.round(x * 10 ** decimals) / 10 ** decimals);
  const shown = Math.max(0, decimals);
  return { value: formatFixed(round(value), shown), uncertainty: formatFixed(round(uncertainty), shown), decimals };
}

/** Number of decimals needed to show a reading of an instrument with the given resolution (1 -> 0, 0.1 -> 1, 0.01 -> 2). */
export function decimalsOf(resolution: number): number {
  return Math.max(0, Math.round(-Math.log10(resolution)));
}

/** Largest number of the form 1, 2 or 5 times a power of ten that does not exceed `value` (value > 0). */
export function niceFloor(value: number): number {
  const power = Math.pow(10, Math.floor(Math.log10(value) + 1e-9));
  for (const factor of [5, 2, 1]) if (factor * power <= value * (1 + 1e-9)) return factor * power;
  return power;
}
