// Shared drawing and formatting helpers for the transformer scenes (SVG, viewBox 0 0 400 300). Every element is placed from
// plain numbers so nothing can leave the stage. Colors: primary side orange, secondary side blue, heat/loss red.
import { formatFixed, formatNumber } from '../../../core/format';
import { mountSvgRoot, svgEl } from '../../../core/svg';

export const COLORS = { primary: '#fb923c', secondary: '#38bdf8', loss: '#f87171', ok: '#4ade80', core: '#64748b' };

const STYLE = `
.tf-text { fill: var(--c-stage-text); font: 11px var(--font-body); }
.tf-muted { fill: var(--c-stage-muted); font: 10.5px var(--font-body); }
.tf-strong { fill: var(--c-stage-text); font: 700 11.5px var(--font-body); }
.tf-halo { paint-order: stroke; stroke: var(--c-stage); stroke-width: 3px; stroke-linejoin: round; }
.tf-core { fill: ${COLORS.core}; fill-rule: evenodd; stroke: #334155; stroke-width: 1.2; }
.tf-coil { fill: none; stroke-width: 2.2; stroke-linejoin: round; stroke-linecap: round; }
.tf-wire { fill: none; stroke: #cbd5e1; stroke-width: 1.8; stroke-linejoin: round; }
.tf-box { fill: #1e293b; stroke: var(--c-stage-muted); stroke-width: 1.2; }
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

// Geometry of the transformer drawing: an iron core (square ring) with the primary coil on the left leg and the secondary
// coil on the right leg. Coil leads leave at y = COIL_TOP and y = COIL_BOTTOM on the outer side of each leg.
export const CORE = { x0: 140, x1: 260, y0: 48, y1: 202, leg: 25 };
export const COIL_TOP = 78;
export const COIL_BOTTOM = 172;
export const PRIMARY_OUT = CORE.x0 - 6; // outer x of the primary coil
export const SECONDARY_OUT = CORE.x1 + 6; // outer x of the secondary coil

/** Zigzag points of a coil with `loops` turns wound around a vertical leg; both leads end on the `outer` side. */
function coilPoints(outer: number, inner: number, loops: number): string {
  const h = COIL_BOTTOM - COIL_TOP;
  const points: string[] = [`${outer},${COIL_TOP}`];
  for (let i = 0; i < loops; i += 1) {
    points.push(`${inner},${(COIL_TOP + ((i + 0.5) * h) / loops).toFixed(1)}`, `${outer},${(COIL_TOP + ((i + 1) * h) / loops).toFixed(1)}`);
  }
  return points.join(' ');
}

export interface TransformerDrawing {
  /** Draws `primaryLoops` and `secondaryLoops` turns (drawing only: one drawn turn stands for many real turns). */
  setLoops(primaryLoops: number, secondaryLoops: number): void;
}

/** Iron core with two coils; returns a setter for the number of drawn turns. */
export function createTransformer(svg: SVGSVGElement): TransformerDrawing {
  const { x0, x1, y0, y1, leg } = CORE;
  svg.append(
    svgEl('path', {
      class: 'tf-core',
      d: `M${x0},${y0} H${x1} V${y1} H${x0} Z M${x0 + leg},${y0 + leg} V${y1 - leg} H${x1 - leg} V${y0 + leg} Z`,
    }),
    svgEl('text', { class: 'tf-muted', x: (x0 + x1) / 2, y: y1 + 13, 'text-anchor': 'middle' }, 'inti besi'),
  );
  const primary = svgEl('polyline', { class: 'tf-coil', stroke: COLORS.primary });
  const secondary = svgEl('polyline', { class: 'tf-coil', stroke: COLORS.secondary });
  svg.append(primary, secondary);
  return {
    setLoops(primaryLoops, secondaryLoops) {
      primary.setAttribute('points', coilPoints(PRIMARY_OUT, x0 + leg + 6, primaryLoops));
      secondary.setAttribute('points', coilPoints(SECONDARY_OUT, x1 - leg - 6, secondaryLoops));
    },
  };
}

/** AC source (circle with a sine) centered at (cx, cy), wired to the primary coil leads. */
export function drawSource(svg: SVGSVGElement, cx: number, cy: number): void {
  const r = 15;
  svg.append(
    svgEl('polyline', { class: 'tf-wire', points: `${PRIMARY_OUT},${COIL_TOP} ${cx},${COIL_TOP} ${cx},${cy - r}` }),
    svgEl('polyline', { class: 'tf-wire', points: `${cx},${cy + r} ${cx},${COIL_BOTTOM} ${PRIMARY_OUT},${COIL_BOTTOM}` }),
    svgEl('circle', { cx, cy, r, fill: '#1e293b', stroke: COLORS.primary, 'stroke-width': 1.8 }),
    svgEl('path', {
      d: `M${cx - 9},${cy} C${cx - 5},${cy - 10} ${cx - 1},${cy - 10} ${cx},${cy} S${cx + 5},${cy + 10} ${cx + 9},${cy}`,
      fill: 'none',
      stroke: COLORS.primary,
      'stroke-width': 1.8,
    }),
  );
}

/** Wires from the secondary coil leads to a load at x = cx, between y = top and y = bottom (the caller draws the load). */
export function drawSecondaryWires(svg: SVGSVGElement, cx: number, top: number, bottom: number): void {
  svg.append(
    svgEl('polyline', { class: 'tf-wire', points: `${SECONDARY_OUT},${COIL_TOP} ${cx},${COIL_TOP} ${cx},${top}` }),
    svgEl('polyline', { class: 'tf-wire', points: `${cx},${bottom} ${cx},${COIL_BOTTOM} ${SECONDARY_OUT},${COIL_BOTTOM}` }),
  );
}

/** Vertical zigzag resistor at x = cx from y = top to y = bottom. */
export function drawResistor(svg: SVGSVGElement, cx: number, top: number, bottom: number): void {
  const points: string[] = [`${cx},${top}`];
  const n = 6;
  for (let i = 0; i < n; i += 1) points.push(`${cx + (i % 2 ? -7 : 7)},${(top + ((i + 0.5) * (bottom - top)) / n).toFixed(1)}`);
  points.push(`${cx},${bottom}`);
  svg.append(svgEl('polyline', { class: 'tf-coil', stroke: COLORS.secondary, points: points.join(' ') }));
}

/** Horizontal bar whose width can be set; returns the rect. */
export function createBar(svg: SVGSVGElement, x: number, y: number, height: number, fill: string): SVGRectElement {
  const bar = svgEl('rect', { x, y, height, width: 0, fill, rx: 2 });
  svg.append(bar);
  return bar;
}
