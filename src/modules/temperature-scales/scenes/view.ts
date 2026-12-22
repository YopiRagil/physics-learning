// Shared drawing helpers for the temperature scale scenes (SVG, viewBox 0 0 400 300): text with subscripts and a halo, a liquid
// thermometer whose column height comes from the Celsius temperature, its tick marks, and number formatting (Indonesian decimals,
// real minus sign).
import { formatFixed, formatNumber } from '../../../core/format';
import { mountSvgRoot, svgEl } from '../../../core/svg';

export const COLORS = {
  liquid: '#f87171',
  glass: '#cbd5e1',
  fixedPoint: '#facc15',
  level: '#f472b6',
  custom: '#38bdf8',
  line: '#4ade80',
  other: '#94a3b8',
};

const STYLE = `
.ts-text { fill: var(--c-stage-text); font: 11px var(--font-body); }
.ts-muted { fill: var(--c-stage-muted); font: 10px var(--font-body); }
.ts-strong { fill: var(--c-stage-text); font: 700 12px var(--font-body); }
.ts-halo { paint-order: stroke; stroke: var(--c-stage); stroke-width: 3px; stroke-linejoin: round; }
.ts-axis { stroke: var(--c-stage-muted); stroke-width: 1; opacity: 0.8; fill: none; }
.ts-tick { stroke: var(--c-stage-muted); stroke-width: 1; opacity: 0.25; }
.ts-guide { stroke-width: 1; stroke-dasharray: 3 3; fill: none; }
.ts-curve { fill: none; stroke-width: 2.4; stroke-linecap: round; }
`;

export function mountSvg(host: HTMLElement, ariaLabel: string): { root: HTMLDivElement; svg: SVGSVGElement } {
  return mountSvgRoot(host, ariaLabel, STYLE);
}

/** SVG number attribute with two decimals. */
export const px = (value: number): string => value.toFixed(2);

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
  const attrs: Record<string, string | number> = { class: `${cls} ts-halo`, x: px(x), y: px(y), 'text-anchor': anchor };
  if (fill) attrs.style = `fill:${fill}`;
  const text = svgEl('text', attrs);
  let lowered = false;
  content.split(/_\{([^}]*)\}/).forEach((part, i) => {
    if (i % 2 === 1) {
      text.append(svgEl('tspan', { 'font-size': '75%', dy: 3 }, part));
      lowered = true;
    } else if (part) {
      // a leading space after a subscript is collapsed by some renderers: replace it by a horizontal shift
      if (lowered) text.append(svgEl('tspan', { dy: -3, dx: part.startsWith(' ') ? 3 : 0 }, part.trimStart()));
      else text.append(part);
      lowered = false;
    }
  });
  layer.append(text);
  return text;
}

/** Fixed decimals with a real minus sign. */
export function fixed(value: number, digits: number): string {
  return formatFixed(value, digits).replace('-', '−');
}

/** At most `digits` decimals (no trailing zeros) with a real minus sign, e.g. 20 -> "20", 29.6 -> "29,6". */
export function short(value: number, digits = 1): string {
  return formatNumber(value, digits).replace('-', '−');
}

/** Parentheses around a negative number, for use inside a calculation. */
export function paren(text: string): string {
  return text.startsWith('−') ? `(${text})` : text;
}

/** `n` significant digits (default 4) of a positive value. */
export function sig(value: number, n = 4): string {
  const digitsFor = (v: number) => Math.max(0, n - 1 - Math.floor(Math.log10(v)));
  const d = digitsFor(value);
  return fixed(value, digitsFor(Math.round(value * 10 ** d) / 10 ** d));
}

/** Vertical position of a Celsius temperature on every thermometer of a scene. */
export interface HeightScale {
  min: number;
  max: number;
  yMin: number;
  yMax: number;
}

export function heightOf(scale: HeightScale, celsius: number): number {
  return scale.yMin + ((celsius - scale.min) / (scale.max - scale.min)) * (scale.yMax - scale.yMin);
}

/** Glass tube with bulb, filled up to the Celsius temperature. */
export function thermometer(layer: SVGElement, cx: number, scale: HeightScale, celsius: number): void {
  const top = scale.yMax - 5;
  const bulbY = scale.yMin + 11;
  const y = heightOf(scale, celsius);
  layer.append(
    svgEl('rect', { x: cx - 5, y: px(top), width: 10, height: px(bulbY - top), rx: 5, fill: 'var(--c-stage)', stroke: COLORS.glass, 'stroke-width': 1.3 }),
    svgEl('circle', { cx, cy: px(bulbY), r: 10, fill: COLORS.liquid, stroke: COLORS.glass, 'stroke-width': 1.3 }),
    svgEl('rect', { x: cx - 3, y: px(y), width: 6, height: px(bulbY - y), fill: COLORS.liquid }),
  );
}

export interface ScaleMarks {
  /** Tick step in degrees of the drawn scale. */
  step: number;
  /** Conversions between the drawn scale and Celsius. */
  toCelsius(reading: number): number;
  fromCelsius(celsius: number): number;
  /** Readings at the two fixed points with the text shown there. */
  fixedPoints: { reading: number; text: string }[];
}

/** Scale label on a plain backing, so horizontal guide lines never run through the digits. */
function scaleLabel(layer: SVGElement, cls: string, x: number, y: number, content: string, fill?: string): void {
  layer.append(svgEl('rect', { x: x - 1, y: px(y - 6), width: content.length * 6 + 2, height: 12, fill: 'var(--c-stage)' }));
  rich(layer, cls, x, y + 3.7, content, 'start', fill);
}

/** Tick marks right of a tube at round readings; labels too close to a fixed point are left out in favour of the fixed point. */
export function scaleMarks(layer: SVGElement, cx: number, scale: HeightScale, marks: ScaleMarks): void {
  const lo = marks.fromCelsius(scale.min);
  const hi = marks.fromCelsius(scale.max);
  const fixedY = marks.fixedPoints.map((p) => heightOf(scale, marks.toCelsius(p.reading)));
  for (let k = Math.ceil(lo / marks.step - 1e-9); k * marks.step <= hi + 1e-9; k++) {
    const y = heightOf(scale, marks.toCelsius(k * marks.step));
    layer.append(svgEl('line', { class: 'ts-axis', x1: cx + 7, x2: cx + 12, y1: px(y), y2: px(y) }));
    if (fixedY.every((f) => Math.abs(f - y) >= 12)) scaleLabel(layer, 'ts-muted', cx + 15, y, short(k * marks.step));
  }
  marks.fixedPoints.forEach((p, i) => {
    layer.append(svgEl('line', { x1: cx + 6, x2: cx + 13, y1: px(fixedY[i]), y2: px(fixedY[i]), stroke: COLORS.fixedPoint, 'stroke-width': 1.8 }));
    scaleLabel(layer, 'ts-text', cx + 15, fixedY[i], p.text, COLORS.fixedPoint);
  });
}

/** Horizontal guide lines of the two fixed points with their names at the left edge, plus the line at the liquid level. */
export function guides(layer: SVGElement, scale: HeightScale, x0: number, x1: number, celsius: number, ice: number, boiling: number): void {
  // the liquid level goes first, so the dashed fixed-point lines stay visible on top of it at 0 and 100 deg C
  const level = heightOf(scale, celsius);
  layer.append(svgEl('line', { stroke: COLORS.level, 'stroke-width': 1.2, x1: x0, x2: x1, y1: px(level), y2: px(level) }));
  const names: [number, string, string][] = [
    [boiling, 'air', 'mendidih'],
    [ice, 'es', 'melebur'],
  ];
  for (const [t, first, second] of names) {
    const y = heightOf(scale, t);
    layer.append(svgEl('line', { class: 'ts-guide', stroke: COLORS.fixedPoint, x1: x0, x2: x1, y1: px(y), y2: px(y) }));
    rich(layer, 'ts-muted', x0 - 4, y - 2, first, 'end', COLORS.fixedPoint);
    rich(layer, 'ts-muted', x0 - 4, y + 9, second, 'end', COLORS.fixedPoint);
  }
}
