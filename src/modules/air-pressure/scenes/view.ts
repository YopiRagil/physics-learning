// Shared drawing helpers for the air pressure scenes (SVG, viewBox 0 0 400 300): liquids with their names and colours, text with
// subscripts and a halo, arrows, dimension lines, and number formatting (Indonesian decimals, real minus sign).
import { DENSITY, type LiquidKey } from '../../../core/physics/air-pressure';
import { formatFixed } from '../../../core/format';
import { arrowPoints, mountSvgRoot, svgEl } from '../../../core/svg';

export interface LiquidInfo {
  name: string;
  /** Density, kg/m^3. */
  rho: number;
  /** Same colours as the liquids of the fluid statics module (core/physics/constants.ts). */
  color: string;
}

export const LIQUIDS: Record<LiquidKey, LiquidInfo> = {
  water: { name: 'air', rho: DENSITY.water, color: '#38bdf8' },
  oil: { name: 'minyak zaitun', rho: DENSITY.oil, color: '#eab308' },
  mercury: { name: 'raksa', rho: DENSITY.mercury, color: '#a8b3c4' },
};

export function liquidOf(value: string | number): LiquidKey {
  return value === 'water' || value === 'oil' ? value : 'mercury';
}

export const COLORS = {
  air: '#fb923c',
  gas: '#a78bfa',
  level: '#4ade80',
};

const STYLE = `
.ap-text { fill: var(--c-stage-text); font: 11px var(--font-body); }
.ap-muted { fill: var(--c-stage-muted); font: 10px var(--font-body); }
.ap-strong { fill: var(--c-stage-text); font: 700 12px var(--font-body); }
.ap-halo { paint-order: stroke; stroke: var(--c-stage); stroke-width: 3px; stroke-linejoin: round; }
.ap-guide { stroke: var(--c-stage-muted); stroke-width: 1; stroke-dasharray: 3 3; fill: none; }
.ap-level { stroke: ${COLORS.level}; stroke-width: 1.2; stroke-dasharray: 5 3; fill: none; }
.ap-dim { stroke: var(--c-stage-muted); stroke-width: 1.2; fill: none; }
.ap-glass { stroke: var(--c-stage-text); stroke-width: 2; fill: none; stroke-linejoin: round; stroke-linecap: round; }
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
): void {
  const attrs: Record<string, string | number> = { class: `${cls} ap-halo`, x: px(x), y: px(y), 'text-anchor': anchor };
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
}

/** A filled arrow from (x0, y0) to its tip at (x1, y1). */
export function arrow(layer: SVGElement, x0: number, y0: number, x1: number, y1: number, color: string, thickness = 3): void {
  const points = arrowPoints(x0, y0, x1, y1, thickness);
  if (points) layer.append(svgEl('polygon', { points, fill: color }));
}

export function line(layer: SVGElement, cls: string, x1: number, y1: number, x2: number, y2: number): void {
  layer.append(svgEl('line', { class: cls, x1: px(x1), y1: px(y1), x2: px(x2), y2: px(y2) }));
}

export function rect(layer: SVGElement, x: number, y: number, width: number, height: number, fill: string): void {
  layer.append(svgEl('rect', { x: px(x), y: px(y), width: px(width), height: px(Math.max(0, height)), fill }));
}

export function path(layer: SVGElement, cls: string, d: string): void {
  layer.append(svgEl('path', { class: cls, d }));
}

/** Vertical dimension line with end ticks (no label). */
export function dimension(layer: SVGElement, x: number, y1: number, y2: number): void {
  line(layer, 'ap-dim', x, y1, x, y2);
  line(layer, 'ap-dim', x - 3, y1, x + 3, y1);
  line(layer, 'ap-dim', x - 3, y2, x + 3, y2);
}

/** Fixed decimals with a real minus sign. */
export function fixed(value: number, digits: number): string {
  return formatFixed(value, digits).replace('-', '−');
}

/** Four significant digits of a positive value (judged again after rounding, so 9.9996 -> "10,00"). */
export function sig4(value: number): string {
  if (!(value > 0)) return fixed(value, 0);
  const digitsFor = (v: number) => Math.max(0, 3 - Math.floor(Math.log10(v)));
  const d = digitsFor(value);
  return fixed(value, digitsFor(Math.round(value * 10 ** d) / 10 ** d));
}

export const ROUNDING_NOTE = 'Semua hasil dihitung dari angka sebelum dibulatkan, jadi digit terakhir bisa sedikit berbeda bila kamu mengalikan angka di layar.';
