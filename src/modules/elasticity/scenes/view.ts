// Shared drawing and formatting helpers for the elasticity scenes (SVG, viewBox 0 0 400 300). Everything is positioned
// from plain numbers so no element can leave the stage. Colors: spring 1 blue, spring 2 orange, force yellow, energy light blue.
import { formatFixed, formatNumber } from '../../../core/format';
import { mountSvgRoot, svgEl } from '../../../core/svg';

export const COLORS = { first: '#38bdf8', second: '#fb923c', force: '#facc15', ghost: '#94a3b8' };

const STYLE = `
.el-text { fill: var(--c-stage-text); font: 11px var(--font-body); }
.el-muted { fill: var(--c-stage-muted); font: 10.5px var(--font-body); }
.el-strong { fill: var(--c-stage-text); font: 700 11.5px var(--font-body); }
.el-halo { paint-order: stroke; stroke: var(--c-stage); stroke-width: 3px; stroke-linejoin: round; }
.el-ceiling { stroke: var(--c-stage-muted); stroke-width: 3; }
.el-hatch { stroke: var(--c-stage-muted); stroke-width: 1.2; }
.el-spring { fill: none; stroke-width: 2; stroke-linejoin: round; stroke-linecap: round; }
.el-block { fill: var(--c-body-b); stroke: #7c2d12; stroke-width: 1.5; }
.el-guide { stroke: var(--c-stage-muted); stroke-width: 1; stroke-dasharray: 3 3; fill: none; }
.el-dim { stroke: var(--c-force); stroke-width: 1.5; fill: none; }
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

/** Hatched ceiling (or clamp support) from x0 to x1; the ticks are drawn above the line at y. */
export function ceiling(svg: SVGSVGElement, x0: number, x1: number, y: number): void {
  svg.append(svgEl('line', { class: 'el-ceiling', x1: x0, x2: x1, y1: y, y2: y }));
  for (let x = x0 + 6; x <= x1; x += 9) svg.append(svgEl('line', { class: 'el-hatch', x1: x, y1: y, x2: x - 6, y2: y - 8 }));
}

/** Points of a vertical zigzag spring from (x, y0) to (x, y1), with straight ends of length `lead`. */
export function springPoints(x: number, y0: number, y1: number, coils: number, lead: number, amplitude: number): string {
  const points: string[] = [`${x},${y0}`, `${x},${(y0 + lead).toFixed(1)}`];
  const span = y1 - y0 - 2 * lead;
  for (let i = 0; i < coils; i += 1) {
    const ya = y0 + lead + (span * (i + 0.25)) / coils;
    const yb = y0 + lead + (span * (i + 0.75)) / coils;
    points.push(`${x - amplitude},${ya.toFixed(1)}`, `${x + amplitude},${yb.toFixed(1)}`);
  }
  points.push(`${x},${(y1 - lead).toFixed(1)}`, `${x},${y1.toFixed(1)}`);
  return points.join(' ');
}

export interface Dim {
  /** Shows the dimension line at x, from y0 to y1 (px). */
  set(x: number, y0: number, y1: number): void;
  hide(): void;
}

/** A vertical dimension line with small end ticks, appended to `svg`; call set() to place it. */
export function createDim(svg: SVGSVGElement): Dim {
  const group = svgEl('g');
  const main = svgEl('line', { class: 'el-dim' });
  const top = svgEl('line', { class: 'el-dim' });
  const bottom = svgEl('line', { class: 'el-dim' });
  group.append(main, top, bottom);
  svg.append(group);
  const put = (el: SVGLineElement, x1: number, y1: number, x2: number, y2: number) => {
    el.setAttribute('x1', x1.toFixed(1));
    el.setAttribute('y1', y1.toFixed(1));
    el.setAttribute('x2', x2.toFixed(1));
    el.setAttribute('y2', y2.toFixed(1));
  };
  return {
    set(x, y0, y1) {
      group.setAttribute('visibility', 'visible');
      put(main, x, y0, x, y1);
      put(top, x - 4, y0, x + 4, y0);
      put(bottom, x - 4, y1, x + 4, y1);
    },
    hide() {
      group.setAttribute('visibility', 'hidden');
    },
  };
}
