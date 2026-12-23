// Shared drawing and formatting helpers for the transformer scenes (SVG, viewBox 0 0 400 300). Colors: primary side orange, secondary side blue, heat/loss red.
import { formatFixed, formatNumber } from '../../../core/format';
import { mountSvgRoot, svgEl } from '../../../core/svg';
import type { Vec3, View3d } from '../../../core/view3d';
import { coil, drum, wire } from './solids';

export const COLORS = { primary: '#fb923c', secondary: '#38bdf8', loss: '#f87171', ok: '#4ade80', core: '#64748b' };

const STYLE = `
.tf-text { fill: var(--c-stage-text); font: 11px var(--font-body); }
.tf-muted { fill: var(--c-stage-muted); font: 10.5px var(--font-body); }
.tf-strong { fill: var(--c-stage-text); font: 700 11.5px var(--font-body); }
.tf-halo { paint-order: stroke; stroke: var(--c-stage); stroke-width: 3px; stroke-linejoin: round; }
`;

export function mountSvg(host: HTMLElement, ariaLabel: string) {
  return mountSvgRoot(host, ariaLabel, STYLE);
}

/**
 * Sets the text of an SVG <text>; "_x" makes the letters x a subscript, e.g. "V_p = 220 V" draws V with a small p. Drawn
 * with tspans because many fonts lack the Unicode subscript letters p and s.
 */
export function setRich(el: SVGTextElement, text: string): void {
  el.textContent = '';
  text.split(/_([a-z]+)/).forEach((part, i) => {
    if (i % 2) el.append(svgEl('tspan', { 'font-size': '72%', dy: 3 }, part));
    else if (part) el.append(i > 0 ? svgEl('tspan', { dy: -3 }, part.replace(/^ /, '\u00a0')) : part);
  });
}

export function addText(svg: SVGSVGElement, cls: string, x: number, y: number, text = '', anchor: 'start' | 'middle' | 'end' = 'start'): SVGTextElement {
  const el = svgEl('text', { class: cls, x, y, 'text-anchor': anchor });
  setRich(el, text);
  svg.append(el);
  return el;
}

/** Value with 3 significant digits, e.g. 0.00455 -> "0,00455", 4.545 -> "4,55", 150 -> "150". */
export function sig3(value: number): string {
  if (!Number.isFinite(value) || value === 0) return '0';
  const digits = Math.min(8, Math.max(0, 2 - Math.floor(Math.log10(Math.abs(value)) + 1e-9)));
  return formatFixed(value, digits);
}

/** Value with up to 4 significant digits and no trailing zeros, e.g. 193.6 -> "193,6", 44 -> "44", 0.88 -> "0,88". */
export function sig4(value: number): string {
  if (!Number.isFinite(value) || value === 0) return '0';
  return formatNumber(Number(value.toPrecision(4)), 8);
}

/**
 * Value and unit with an SI prefix (M, k, none or m), formatted by `digits` (sig3 or sig4). Plain units are kept down to 0.1,
 * so 0.88 A stays "0,88 A"; smaller values use milli, e.g. 0.0909 A -> "90,9 mA".
 */
export function withPrefix(value: number, unit: string, digits: (v: number) => string = sig3): { value: string; unit: string } {
  if (!Number.isFinite(value) || value === 0) return { value: '0', unit };
  const magnitude = Math.abs(value);
  const [factor, prefix] = magnitude >= 0.9995e6 ? [1e6, 'M'] : magnitude >= 0.9995e3 ? [1e3, 'k'] : magnitude >= 0.09995 ? [1, ''] : [1e-3, 'm'];
  return { value: digits(value / factor), unit: `${prefix}${unit}` };
}

/**
 * Value written in the same unit prefix as `reference`, with up to 6 significant digits, so a small difference from the reference
 * stays visible (1 MW sent, 999.98 kW delivered -> "0,99998 MW" rather than "1 MW").
 */
export function inUnitOfParts(value: number, reference: number, unit: string): { value: string; unit: string } {
  const { unit: shown } = withPrefix(reference, unit);
  const factor = shown.startsWith('M') ? 1e6 : shown.startsWith('k') ? 1e3 : shown.startsWith('m') ? 1e-3 : 1;
  return { value: formatNumber(Number((value / factor).toPrecision(6)), 8), unit: shown };
}

/** `inUnitOfParts` as one string. */
export function inUnitOf(value: number, reference: number, unit: string): string {
  const p = inUnitOfParts(value, reference, unit);
  return `${p.value} ${p.unit}`;
}

/** "4,55 mA" in one string. */
export function prefixed(value: number, unit: string, digits: (v: number) => string = sig3): string {
  const p = withPrefix(value, unit, digits);
  return `${p.value} ${p.unit}`;
}

// World geometry of the transformer, px around the middle of the core: an iron ring with the primary coil on the left leg and
// the secondary coil on the right leg. Both coils are wound the same way.
const CORE = { half: 60, high: 76, leg: 25, deep: 26 };
const COIL_HALF = 46; // half the height of the coils
const COIL_RADIUS = 19;
const SIDE_X = 138; // distance of the source and the load from the middle

/** Iron core with `primaryLoops` and `secondaryLoops` turns (drawing only: one drawn turn stands for many real turns), and an AC
 *  source on the left. The wires on the right end above and below the middle at `loadHalf`, where the caller draws the load. */
export function drawTransformer(view: View3d, primaryLoops: number, secondaryLoops: number, loadHalf: number): void {
  const { half, high, leg, deep } = CORE;
  for (const x of [-1, 1]) view.box([x * (half - leg / 2), 0, 0], [leg, 2 * high, deep], COLORS.core);
  for (const y of [-1, 1]) view.box([0, y * (high - leg / 2), 0], [2 * (half - leg), leg, deep], COLORS.core, { bias: -1 });
  view.label([0, -high, deep / 2], 'tf-muted', 'inti besi', { dy: 13 });
  for (const [side, loops, color, end] of [[-1, primaryLoops, COLORS.primary, 15], [1, secondaryLoops, COLORS.secondary, loadHalf]] as const) {
    const x = side * (half - leg / 2);
    const leads = coil(view, [x, -COIL_HALF, 0], [x, COIL_HALF, 0], COIL_RADIUS, loops, color, 2.4);
    for (const lead of leads) {
      const out: Vec3 = [x + side * COIL_RADIUS, lead[1], lead[2]];
      view.line([lead, out], color, 2.4, { bias: 30 });
      wire(view, [out, [side * SIDE_X, lead[1], 0], [side * SIDE_X, Math.sign(lead[1]) * end, 0]]);
    }
  }
  // AC source: a box with a sine on its front
  view.box([-SIDE_X, 0, 0], [34, 32, 26], '#334155', { bias: 10 });
  view.line(Array.from({ length: 17 }, (_, i): Vec3 => [-SIDE_X - 10 + (20 * i) / 16, 8 * Math.sin((2 * Math.PI * i) / 16), 13.5]), COLORS.primary, 2, { bias: 40 });
}

/** Resistor standing between the ends of the secondary wires. */
export function drawResistor(view: View3d, half: number): void {
  drum(view, [SIDE_X, -half, 0], [SIDE_X, half, 0], 8, COLORS.secondary, { bias: 10 });
}

/** Unnamed load: a closed box. */
export function drawLoad(view: View3d, half: number): void {
  view.box([SIDE_X, 0, 0], [44, 2 * half, 28], '#1e3a5f', { bias: 10 });
  view.label([SIDE_X, 0, 14], 'tf-text', 'beban', { dy: 4 });
}

/** Horizontal bar whose width can be set; returns the rect. */
export function createBar(svg: SVGSVGElement, x: number, y: number, height: number, fill: string): SVGRectElement {
  const bar = svgEl('rect', { x, y, height, width: 0, fill, rx: 2 });
  svg.append(bar);
  return bar;
}
