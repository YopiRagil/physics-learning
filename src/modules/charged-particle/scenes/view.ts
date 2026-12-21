// Shared drawing helpers for the charged-particle scenes (SVG, viewBox 0 0 400 300): text with a halo, arrows, field symbols
// (dot = out of the page, cross = into the page) and number formatting with three significant digits and a real minus sign.
import { formatFixed } from '../../../core/format';
import { ELEMENTARY_CHARGE } from '../../../core/physics/constants';
import { arrowPoints, mountSvgRoot, svgEl } from '../../../core/svg';

export const COLORS = {
  field: '#38bdf8',
  electric: '#fbbf24',
  magnetic: '#f472b6',
  path: '#34d399',
  plus: '#ef4444',
  minus: '#3b82f6',
  proton: '#34d399',
  deuteron: '#a78bfa',
  alpha: '#fb923c',
  warn: '#f59e0b',
};

const STYLE = `
.cp-text { fill: var(--c-stage-text); font: 11px var(--font-body); }
.cp-muted { fill: var(--c-stage-muted); font: 10.5px var(--font-body); }
.cp-small { fill: var(--c-stage-muted); font: 9.5px var(--font-body); }
.cp-strong { fill: var(--c-stage-text); font: 700 12px var(--font-body); }
.cp-big { fill: var(--c-stage-text); font: 700 14px var(--font-body); }
.cp-halo { paint-order: stroke; stroke: var(--c-stage); stroke-width: 3px; stroke-linejoin: round; }
.cp-guide { stroke: var(--c-stage-muted); stroke-width: 1; stroke-dasharray: 3 3; fill: none; }
.cp-tick { stroke: var(--c-stage-muted); stroke-width: 1; }
.cp-path { fill: none; stroke: ${COLORS.path}; stroke-width: 2.5; stroke-linecap: round; stroke-linejoin: round; }
`;

export function mountSvg(host: HTMLElement, ariaLabel: string): { root: HTMLDivElement; svg: SVGSVGElement } {
  return mountSvgRoot(host, ariaLabel, STYLE);
}

/** Text with a halo so it stays readable over lines. */
export function addText(layer: SVGElement, cls: string, x: number, y: number, content: string, anchor: 'start' | 'middle' | 'end' = 'start', fill?: string): SVGTextElement {
  const attrs: Record<string, string | number> = { class: `${cls} cp-halo`, x, y, 'text-anchor': anchor };
  if (fill) attrs.style = `fill:${fill}`;
  const text = svgEl('text', attrs, content);
  layer.append(text);
  return text;
}

/** A filled arrow from (x0, y0) to the tip (x1, y1); nothing is drawn for a zero-length arrow. */
export function addArrow(layer: SVGElement, x0: number, y0: number, x1: number, y1: number, color: string, thickness = 4): void {
  const points = arrowPoints(x0, y0, x1, y1, thickness);
  if (points) layer.append(svgEl('polygon', { points, fill: color }));
}

/** A faint grid of field symbols: a dot (field out of the page) or a cross (into the page). */
export function addFieldGrid(layer: SVGElement, x0: number, y0: number, x1: number, y1: number, step: number, out: boolean, opacity = 0.45): void {
  const g = svgEl('g', { opacity });
  for (let y = y0; y <= y1 + 0.1; y += step) {
    for (let x = x0; x <= x1 + 0.1; x += step) addFieldSymbol(g, x, y, 4, out);
  }
  layer.append(g);
}

/** One field symbol: a small circle with a dot (out of the page) or a cross (into the page). */
function addFieldSymbol(layer: SVGElement, x: number, y: number, r: number, out: boolean): void {
  layer.append(svgEl('circle', { cx: x, cy: y, r, fill: 'none', stroke: COLORS.field, 'stroke-width': 1 }));
  if (out) {
    layer.append(svgEl('circle', { cx: x, cy: y, r: Math.max(1.2, r * 0.3), fill: COLORS.field }));
  } else {
    const s = r * 0.6;
    layer.append(svgEl('path', { d: `M${x - s} ${y - s}L${x + s} ${y + s}M${x - s} ${y + s}L${x + s} ${y - s}`, stroke: COLORS.field, 'stroke-width': 1 }));
  }
}

/** Below this magnitude a computed value is shown as 0. */
const ZERO = 1e-9;

export function isZero(value: number): boolean {
  return Math.abs(value) < ZERO;
}

/** Three significant digits without a prefix, real minus sign, e.g. -5000 -> "−5000", 0.0599 -> "0,0599", 47.89 -> "47,9". */
export function sig3(value: number): string {
  if (!Number.isFinite(value)) return '–';
  const magnitude = Math.abs(value);
  if (magnitude < ZERO) return '0';
  let digits = Math.max(0, 2 - Math.floor(Math.log10(magnitude) + 1e-9));
  // 9.996 rounds to 10.00: keep three significant digits after rounding
  const rounded = Number(magnitude.toFixed(digits));
  digits = Math.max(0, 2 - Math.floor(Math.log10(rounded) + 1e-9));
  return `${value < 0 ? '−' : ''}${formatFixed(magnitude, digits)}`;
}

/** sig3 with an explicit plus sign for positive values ("+5,00", "−5,00", "0"). */
export function signed3(value: number): string {
  const text = sig3(value);
  return value > 0 && !isZero(value) ? `+${text}` : text;
}

/** Charge label from the charge itself, e.g. "e" or "2e". */
export function chargeLabel(charge: number): string {
  const n = Math.round(charge / ELEMENTARY_CHARGE);
  return n === 1 ? 'e' : `${n}e`;
}
