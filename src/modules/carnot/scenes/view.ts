// Shared drawing and formatting helpers for the carnot scenes (SVG, viewBox 0 0 400 300). Colors: hot reservoir and heat in
// red, cold reservoir and heat out blue, work green, adiabats purple.
import { formatFixed } from '../../../core/format';
import { arrowPoints, mountSvgRoot, svgEl } from '../../../core/svg';

export const COLORS = {
  hot: '#f87171',
  cold: '#38bdf8',
  work: '#4ade80',
  adiabat: '#c084fc',
};

const STYLE = `
.cn-text { fill: var(--c-stage-text); font: 11px var(--font-body); }
.cn-muted { fill: var(--c-stage-muted); font: 10px var(--font-body); }
.cn-strong { fill: var(--c-stage-text); font: 700 11.5px var(--font-body); }
.cn-big { fill: var(--c-stage-text); font: 700 14px var(--font-body); }
.cn-halo { paint-order: stroke; stroke: var(--c-stage); stroke-width: 3px; stroke-linejoin: round; }
.cn-axis { stroke: var(--c-stage-muted); stroke-width: 1.2; fill: none; }
.cn-grid { stroke: var(--c-stage-muted); stroke-width: 0.5; opacity: 0.3; }
.cn-frame { fill: none; stroke: var(--c-stage-muted); stroke-width: 1.2; }
.cn-engine { fill: #334155; stroke: var(--c-stage-text); stroke-width: 1.5; }
`;

export function mountSvg(host: HTMLElement, ariaLabel: string) {
  return mountSvgRoot(host, ariaLabel, STYLE);
}

/** SVG number attribute with one decimal. */
export const px = (value: number): string => value.toFixed(1);

/** Energy in joules with one decimal, e.g. 1031.25 -> "1.031,3". */
export const joule = (value: number): string => formatFixed(value, 1);

/** Fraction (0..1) as a percentage with one decimal, e.g. 0.5 -> "50,0". */
export const percent = (fraction: number): string => formatFixed(fraction * 100, 1);

/** Kelvin to degrees Celsius with two decimals (T(°C) = T(K) − 273,15), minus sign typeset. */
export const celsius = (kelvin: number): string => formatFixed(kelvin - 273.15, 2).replace('-', '−');

/** Four significant figures with Indonesian decimals, e.g. 498.9, 44.09, 6.496, 32.00. */
export function sig4(value: number): string {
  const digits = Math.max(0, 3 - Math.floor(Math.log10(Math.abs(value))));
  return formatFixed(value, digits);
}

/** Sets the polygon to an arrow from (x0, y0) to (x1, y1), hidden when it has no length. */
export function setArrow(el: SVGPolygonElement, x0: number, y0: number, x1: number, y1: number, thickness: number): void {
  const points = arrowPoints(x0, y0, x1, y1, thickness);
  el.setAttribute('points', points);
  el.setAttribute('visibility', points ? 'visible' : 'hidden');
}

/** A filled arrow polygon with a thin outline. */
export function arrowEl(color: string): SVGPolygonElement {
  return svgEl('polygon', { fill: color, stroke: '#0f172a', 'stroke-width': 0.6, 'stroke-linejoin': 'round' });
}

/** A "nice" tick step (1, 2 or 5 times a power of ten) so that `span` holds about `count` steps. */
export function niceStep(span: number, count = 5): number {
  const raw = span / count;
  const power = 10 ** Math.floor(Math.log10(raw));
  const unit = raw / power;
  return (unit < 1.5 ? 1 : unit < 3.5 ? 2 : unit < 7.5 ? 5 : 10) * power;
}
