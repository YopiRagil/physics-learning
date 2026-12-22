// Shared drawing helpers for the Coriolis scenes (SVG, viewBox 0 0 400 300): text with subscripts and a halo, arrows, and
// number formatting (Indonesian decimals, real minus sign, a chosen number of significant digits, scientific notation, and the
// words used for an infinite value at the equator). Positive angular velocity is counter-clockwise seen from above; on screen
// the y axis points down, so a physics point (x, y) is drawn at (cx + x s, cy - y s).
import { formatFixed, formatNumber } from '../../../core/format';
import { arrowPoints, mountSvgRoot, svgEl } from '../../../core/svg';

export const COLORS = {
  table: '#1e293b',
  tableEdge: '#64748b',
  spoke: '#475569',
  target: '#f87171',
  ball: '#facc15',
  path: '#facc15',
  straight: '#38bdf8',
  rotation: '#a78bfa',
  centrifugal: '#fb923c',
  coriolis: '#f472b6',
  normal: '#4ade80',
  tension: '#60a5fa',
  velocity: '#e2e8f0',
  rod: '#cbd5e1',
  warn: '#fbbf24',
  ghost: '#94a3b8',
};

const STYLE = `
.co-text { fill: var(--c-stage-text); font: 11px var(--font-body); }
.co-muted { fill: var(--c-stage-muted); font: 10px var(--font-body); }
.co-small { fill: var(--c-stage-muted); font: 9px var(--font-body); }
.co-strong { fill: var(--c-stage-text); font: 700 11px var(--font-body); }
.co-halo { paint-order: stroke; stroke: var(--c-stage); stroke-width: 3px; stroke-linejoin: round; }
.co-frame { fill: none; stroke: var(--c-border); stroke-opacity: 0.6; }
.co-guide { stroke: var(--c-stage-muted); stroke-width: 1; stroke-dasharray: 3 3; fill: none; }
.co-ghost { fill: none; stroke: var(--c-stage-muted); stroke-width: 1.2; stroke-dasharray: 3 3; opacity: 0.7; }
.co-curve { fill: none; stroke-width: 2.5; stroke-linejoin: round; stroke-linecap: round; }
`;

export function mountSvg(host: HTMLElement, ariaLabel: string): { root: HTMLDivElement; svg: SVGSVGElement } {
  return mountSvgRoot(host, ariaLabel, STYLE);
}

/** SVG number attribute with one decimal. */
export const px = (value: number): string => value.toFixed(1);

/** Text with subscripts written as "_{...}", drawn with a halo so it stays readable over lines. */
export function rich(
  layer: SVGElement,
  cls: string,
  x: number,
  y: number,
  content: string,
  anchor: 'start' | 'middle' | 'end' = 'start',
  fill?: string,
): SVGTextElement {
  const attrs: Record<string, string | number> = { class: `${cls} co-halo`, x: px(x), y: px(y), 'text-anchor': anchor };
  if (fill) attrs.style = `fill:${fill}`;
  const text = svgEl('text', attrs);
  let lowered = false;
  content.split(/_\{([^}]*)\}/).forEach((part, i) => {
    if (i % 2 === 1) {
      text.append(svgEl('tspan', { 'font-size': '75%', dy: 3 }, part));
      lowered = true;
    } else if (part) {
      if (lowered) text.append(svgEl('tspan', { dy: -3 }, part.replace(/^ /, '\u00a0')));
      else text.append(part);
      lowered = false;
    }
  });
  layer.append(text);
  return text;
}

/** A filled arrow from (x0, y0) to the tip (x1, y1); nothing is drawn for a zero-length arrow. */
export function arrow(layer: SVGElement, x0: number, y0: number, x1: number, y1: number, color: string, thickness = 3, opacity = 1): void {
  const points = arrowPoints(x0, y0, x1, y1, thickness);
  if (points) layer.append(svgEl('polygon', { points, fill: color, opacity }));
}

/** Path data through screen points; points flagged false break the line (used to clip a curve to a box). */
export function pathData(points: { x: number; y: number; inside?: boolean }[]): string {
  let d = '';
  let pen = false;
  for (const p of points) {
    if (p.inside === false) {
      pen = false;
      continue;
    }
    d += `${pen ? 'L' : 'M'}${px(p.x)} ${px(p.y)} `;
    pen = true;
  }
  return d.trim();
}

/** Fixed decimals with a real minus sign. */
export function fixed(value: number, digits: number): string {
  return formatFixed(value, digits).replace('-', '−');
}

/** Up to `digits` decimals (trailing zeros dropped) with a real minus sign, e.g. -1.7320508 -> "−1,732", 2 -> "2". */
export function num(value: number, digits: number): string {
  return formatNumber(value, digits).replace('-', '−');
}

/** Decimals that give `n` significant digits for a positive value (judged again after rounding, so 9.9996 -> "10,00"). */
function sigDigits(value: number, n: number): number {
  const digitsFor = (v: number) => Math.max(0, n - 1 - Math.floor(Math.log10(v)));
  const d = digitsFor(value);
  return digitsFor(Math.round(value * 10 ** d) / 10 ** d);
}

/** `n` significant digits (default 4) with a real minus sign; large values keep all integer digits, e.g. 3456 -> "3.456". */
export function sig(value: number, n = 4): string {
  if (value === 0 || !Number.isFinite(value)) return formatFixed(value, 0);
  return fixed(value, sigDigits(Math.abs(value), n));
}

const SUPERSCRIPT: Record<string, string> = { '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹', '-': '⁻' };

/** Scientific notation with `n` significant digits and a real minus sign, e.g. 9.375e-5 -> "9,375 × 10⁻⁵". */
export function sci(value: number, n = 4): string {
  if (value === 0 || !Number.isFinite(value)) return formatFixed(value, 0);
  const [mantissa, exponent] = value.toExponential(n - 1).split('e');
  const sup = String(Number(exponent)).split('').map((c) => SUPERSCRIPT[c] ?? c).join('');
  return `${fixed(Number(mantissa), n - 1)} × 10${sup}`;
}

/** Word shown for an infinite radius or period (at the equator). */
export const INFINITE = 'tak terhingga';

/** Rounds away floating-point dust (e.g. 5.7e-16 next to a value of 2) so it shows as 0. */
export function clean(value: number, scale: number): number {
  return Math.abs(value) < 1e-9 * Math.max(1, Math.abs(scale)) ? 0 : value;
}
