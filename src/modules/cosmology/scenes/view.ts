// Shared drawing helpers for the cosmology scenes (SVG, viewBox 0 0 400 300): text with subscripts and a halo, arrows, chart
// axes, and number formatting (Indonesian decimal comma and thousands dot, real minus sign, significant digits). Every number
// drawn here comes from core/physics/cosmology.ts; this file only formats and draws.
import { formatFixed } from '../../../core/format';
import { arrowPoints, mountSvgRoot, svgEl } from '../../../core/svg';

export const COLORS = {
  galaxy: '#cbd5e1',
  chosen: '#f472b6',
  arrow: '#facc15',
  line: '#facc15',
  faint: '#94a3b8',
  point: '#f472b6',
  comoving: '#facc15',
  luminosity: '#f472b6',
  angular: '#60a5fa',
  matterOnly: '#a1a1aa',
  hubbleTime: '#4ade80',
  rest: '#e2e8f0',
  observed: '#f87171',
};

const STYLE = `
.cs-text { fill: var(--c-stage-text); font: 11px var(--font-body); }
.cs-muted { fill: var(--c-stage-muted); font: 10px var(--font-body); }
.cs-small { fill: var(--c-stage-muted); font: 9px var(--font-body); }
.cs-strong { fill: var(--c-stage-text); font: 700 12px var(--font-body); }
.cs-halo { paint-order: stroke; stroke: var(--c-stage); stroke-width: 3px; stroke-linejoin: round; }
.cs-axis { stroke: var(--c-stage-muted); stroke-width: 1; opacity: 0.8; }
.cs-grid { stroke: var(--c-stage-muted); stroke-width: 1; opacity: 0.18; }
.cs-guide { stroke: var(--c-stage-muted); stroke-width: 1; stroke-dasharray: 3 3; fill: none; }
.cs-curve { fill: none; stroke-width: 2.5; stroke-linejoin: round; stroke-linecap: round; }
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
  const attrs: Record<string, string | number> = { class: `${cls} cs-halo`, x: px(x), y: px(y), 'text-anchor': anchor };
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

/** A filled arrow from (x0, y0) to the tip (x1, y1); nothing is drawn for a zero-length arrow. */
export function arrow(layer: SVGElement, x0: number, y0: number, x1: number, y1: number, color: string, thickness = 3): void {
  const points = arrowPoints(x0, y0, x1, y1, thickness);
  if (points) layer.append(svgEl('polygon', { points, fill: color }));
}

/** A polyline path through the given points. */
export function pathOf(points: [number, number][]): string {
  return points.map(([x, y], i) => `${i === 0 ? 'M' : 'L'}${px(x)} ${px(y)}`).join(' ');
}

/** Fixed decimals with a real minus sign and thousands dots, e.g. 1304.6 -> "1.304,6". */
export function fixed(value: number, digits: number): string {
  return formatFixed(value, digits).replace('-', '−');
}

/** Decimals that give `n` significant digits for a positive value (judged again after rounding, so 9.9996 -> "10,00"). */
function sigDigits(value: number, n: number): number {
  const digitsFor = (v: number) => Math.max(0, n - 1 - Math.floor(Math.log10(v)));
  const d = digitsFor(value);
  return digitsFor(Math.round(value * 10 ** d) / 10 ** d);
}

/** `n` significant digits (default 4); large values keep all integer digits, e.g. 13.4669 -> "13,47", 0.0023349 -> "0,002335". */
export function sig(value: number, n = 4): string {
  if (value === 0 || !Number.isFinite(value)) return formatFixed(value, 0);
  return fixed(value, sigDigits(Math.abs(value), n));
}

/** Matter fraction rounded to the slider step, shown with two decimals ("0,30"). */
export function omegaOf(value: number): number {
  const m = Math.round(value * 100) / 100;
  return Math.min(1, Math.max(0.01, m));
}

/** A "nice" axis step and top for a maximum value, with at most about six ticks. */
export function niceAxis(max: number): { step: number; top: number } {
  const raw = max / 5;
  const mag = 10 ** Math.floor(Math.log10(raw));
  const step = [1, 2, 5, 10].map((k) => k * mag).find((s) => s >= raw) ?? 10 * mag;
  return { step, top: Math.ceil(max / step - 1e-9) * step };
}

export interface Chart {
  x0: number;
  x1: number;
  y0: number;
  y1: number;
  xMax: number;
  yMax: number;
}

export const cx = (c: Chart, v: number): number => c.x0 + (v / c.xMax) * (c.x1 - c.x0);
export const cy = (c: Chart, v: number): number => c.y0 - (v / c.yMax) * (c.y0 - c.y1);

/** Axes with grid lines and tick labels. `y0` is the bottom pixel row, `y1` the top one. */
export function axes(
  layer: SVGElement,
  c: Chart,
  xTicks: number[],
  yTicks: number[],
  xLabel: (v: number) => string,
  yLabel: (v: number) => string,
): void {
  for (const v of yTicks) {
    const y = cy(c, v);
    if (v > 0) layer.append(svgEl('line', { class: 'cs-grid', x1: c.x0, x2: c.x1, y1: px(y), y2: px(y) }));
    rich(layer, 'cs-small', c.x0 - 4, y + 3, yLabel(v), 'end');
  }
  for (const v of xTicks) {
    const x = cx(c, v);
    if (v > 0) layer.append(svgEl('line', { class: 'cs-grid', x1: px(x), x2: px(x), y1: c.y0, y2: c.y1 }));
    rich(layer, 'cs-small', x, c.y0 + 11, xLabel(v), 'middle');
  }
  layer.append(svgEl('line', { class: 'cs-axis', x1: c.x0, x2: c.x1, y1: c.y0, y2: c.y0 }));
  layer.append(svgEl('line', { class: 'cs-axis', x1: c.x0, x2: c.x0, y1: c.y0, y2: c.y1 }));
}

/** Ticks 0, step, 2 step, ... up to max. */
export function ticks(step: number, max: number): number[] {
  const out: number[] = [];
  for (let v = 0; v <= max + step * 1e-6; v += step) out.push(Math.round(v / step) * step);
  return out;
}

/** Note shared by the levels. */
export const MODEL_NOTE =
  'Model ideal: alam semesta datar berisi materi dan konstanta kosmologi saja (ΩΛ = 1 − Ωm), tanpa radiasi dan kelengkungan. Nilai H₀ dari berbagai metode pengukuran berbeda, sekitar 67 sampai 73 km/s/Mpc; rentang slider 60 sampai 80 km/s/Mpc hanya ilustrasi. 1 Mpc = 3,2616 juta tahun cahaya.';
