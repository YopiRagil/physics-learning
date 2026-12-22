// Shared drawing helpers for the simple machines scenes (SVG, viewBox 0 0 400 300): text with subscripts and a halo, arrows,
// dimension lines, and number formatting (Indonesian decimals, real minus sign, a chosen number of significant digits).
import { formatFixed } from '../../../core/format';
import { arrowPoints, mountSvgRoot, svgEl } from '../../../core/svg';

export const COLORS = {
  effort: '#4ade80',
  weight: '#f87171',
  normal: '#38bdf8',
  friction: '#fb923c',
  load: '#a78bfa',
  body: '#cbd5e1',
  fulcrum: '#facc15',
  rope: '#facc15',
};

const STYLE = `
.sm-text { fill: var(--c-stage-text); font: 11px var(--font-body); }
.sm-muted { fill: var(--c-stage-muted); font: 10px var(--font-body); }
.sm-small { fill: var(--c-stage-muted); font: 9px var(--font-body); }
.sm-strong { fill: var(--c-stage-text); font: 700 12px var(--font-body); }
.sm-halo { paint-order: stroke; stroke: var(--c-stage); stroke-width: 3px; stroke-linejoin: round; }
.sm-guide { stroke: var(--c-stage-muted); stroke-width: 1; stroke-dasharray: 3 3; fill: none; opacity: 0.6; }
.sm-dim { stroke: var(--c-stage-muted); stroke-width: 1.2; fill: none; }
.sm-ground { stroke: var(--c-stage-muted); stroke-width: 1.5; fill: none; }
.sm-box-text { fill: #0f172a; font: 700 9px var(--font-body); }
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
  const attrs: Record<string, string | number> = { class: `${cls} sm-halo`, x: px(x), y: px(y), 'text-anchor': anchor };
  if (fill) attrs.style = `fill:${fill}`;
  const text = svgEl('text', attrs);
  let lowered = false;
  content.split(/_\{([^}]*)\}/).forEach((part, i) => {
    if (i % 2 === 1) {
      text.append(svgEl('tspan', { 'font-size': '75%', dy: 3 }, part));
      lowered = true;
    } else if (part) {
      // a leading space after a subscript would be collapsed by some renderers: keep it as a no-break space
      if (lowered) text.append(svgEl('tspan', { dy: -3 }, part.replace(/^ /, '\u00a0')));
      else text.append(part);
      lowered = false;
    }
  });
  layer.append(text);
  return text;
}

/** A filled arrow from (x0, y0) to the tip (x1, y1); a very short arrow is a plain triangle, a zero-length one is not drawn. */
export function arrow(layer: SVGElement, x0: number, y0: number, x1: number, y1: number, color: string, thickness = 3): void {
  const length = Math.hypot(x1 - x0, y1 - y0);
  if (length >= 0.5 && length < 9) {
    const half = Math.max(2.5, length * 0.6);
    const nx = (-(y1 - y0) / length) * half;
    const ny = ((x1 - x0) / length) * half;
    layer.append(svgEl('polygon', { points: `${px(x0 + nx)},${px(y0 + ny)} ${px(x1)},${px(y1)} ${px(x0 - nx)},${px(y0 - ny)}`, fill: color }));
    return;
  }
  const points = arrowPoints(x0, y0, x1, y1, thickness);
  if (points) layer.append(svgEl('polygon', { points, fill: color }));
}

export function line(layer: SVGElement, cls: string, x1: number, y1: number, x2: number, y2: number): void {
  layer.append(svgEl('line', { class: cls, x1: px(x1), y1: px(y1), x2: px(x2), y2: px(y2) }));
}

/** Horizontal dimension line with end ticks and its label centred above it. */
export function dimension(layer: SVGElement, x1: number, x2: number, y: number, label: string, color?: string): void {
  line(layer, 'sm-dim', x1, y, x2, y);
  line(layer, 'sm-dim', x1, y - 3, x1, y + 3);
  line(layer, 'sm-dim', x2, y - 3, x2, y + 3);
  rich(layer, 'sm-muted', (x1 + x2) / 2, y - 5, label, 'middle', color);
}

/** Fixed decimals with a real minus sign. */
export function fixed(value: number, digits: number): string {
  return formatFixed(value, digits).replace('-', '−');
}

/** Decimals that give `n` significant digits for a positive value (judged again after rounding, so 9.9996 -> "10,00"). */
function sigDigits(value: number, n: number): number {
  const digitsFor = (v: number) => Math.max(0, n - 1 - Math.floor(Math.log10(v)));
  const d = digitsFor(value);
  return digitsFor(Math.round(value * 10 ** d) / 10 ** d);
}

/** `n` significant digits (default 4); large values keep all integer digits, e.g. 13174.6 -> "13.175". */
export function sig(value: number, n = 4): string {
  if (value === 0 || !Number.isFinite(value)) return formatFixed(value, 0);
  return fixed(value, sigDigits(Math.abs(value), n));
}

/** A fraction as a percentage without the sign: exactly 1 -> "100", otherwise four significant digits, e.g. "74,27". */
export function percent(fraction: number): string {
  return Math.abs(fraction - 1) < 1e-9 ? '100' : sig(fraction * 100);
}

/** -1, 0 or 1 when the mechanical advantage is below, equal to (within rounding noise) or above 1. */
export function compareToOne(advantage: number): -1 | 0 | 1 {
  if (Math.abs(advantage - 1) < 1e-9) return 0;
  return advantage > 1 ? 1 : -1;
}

/** Relation sign for formulaHtml (escaped) or for SVG text. */
export function relation(cmp: -1 | 0 | 1, html = false): string {
  if (cmp === 0) return '=';
  if (cmp > 0) return '>';
  return html ? '&lt;' : '<';
}

export const ROUNDING_NOTE = 'Semua hasil dihitung dari angka sebelum dibulatkan, jadi digit terakhir bisa sedikit berbeda bila kamu mengalikan angka di layar.';
