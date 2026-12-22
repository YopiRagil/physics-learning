// Shared drawing helpers for the Mach scenes (SVG, viewBox 0 0 400 300): text with subscripts and a halo, arrows, a small aircraft
// and number formatting (Indonesian decimals, real minus sign, significant digits). In all three scenes the source or aircraft moves
// to the LEFT, so the pattern behind it is on the right and, seen from the source, the air flows to the right.
import { formatFixed } from '../../../core/format';
import { arrowPoints, mountSvgRoot, svgEl } from '../../../core/svg';

export const COLORS = {
  source: '#fb923c',
  front: '#38bdf8',
  cone: '#facc15',
  centre: '#94a3b8',
  listener: '#4ade80',
  swept: '#facc15',
  aircraft: '#e2e8f0',
  distance: '#f472b6',
  shock: '#facc15',
  pressure: '#f87171',
  density: '#38bdf8',
  temperature: '#fb923c',
  machAfter: '#4ade80',
};

const STYLE = `
.mc-text { fill: var(--c-stage-text); font: 11px var(--font-body); }
.mc-muted { fill: var(--c-stage-muted); font: 10px var(--font-body); }
.mc-small { fill: var(--c-stage-muted); font: 9px var(--font-body); }
.mc-strong { fill: var(--c-stage-text); font: 700 11px var(--font-body); }
.mc-halo { paint-order: stroke; stroke: var(--c-stage); stroke-width: 3px; stroke-linejoin: round; }
.mc-front { fill: none; stroke: ${COLORS.front}; stroke-width: 1.4; }
.mc-cone { stroke: ${COLORS.cone}; stroke-width: 2.2; stroke-linecap: round; }
.mc-guide { stroke: var(--c-stage-muted); stroke-width: 1; stroke-dasharray: 3 3; fill: none; }
.mc-frame { fill: none; stroke: var(--c-stage-muted); stroke-opacity: 0.5; }
.mc-curve { fill: none; stroke-width: 2; stroke-linejoin: round; }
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
  const attrs: Record<string, string | number> = { class: `${cls} mc-halo`, x: px(x), y: px(y), 'text-anchor': anchor };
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
}

/** A straight line with a CSS class. */
export function line(layer: SVGElement, cls: string, x1: number, y1: number, x2: number, y2: number): void {
  layer.append(svgEl('line', { class: cls, x1: px(x1), y1: px(y1), x2: px(x2), y2: px(y2) }));
}

/** A filled arrow from (x0, y0) to the tip (x1, y1); nothing is drawn for a zero-length arrow. */
export function arrow(layer: SVGElement, x0: number, y0: number, x1: number, y1: number, color: string, thickness = 3): void {
  const points = arrowPoints(x0, y0, x1, y1, thickness);
  if (points) layer.append(svgEl('polygon', { points, fill: color }));
}

/** Arc of the Mach half-angle below the axis that runs to the right of the apex (x, y), with its value. */
export function angleArc(layer: SVGElement, x: number, y: number, angleDeg: number, radius = 40): void {
  const a = (angleDeg * Math.PI) / 180;
  layer.append(
    svgEl('path', {
      d: `M${px(x + radius)} ${px(y)} A${radius} ${radius} 0 0 1 ${px(x + radius * Math.cos(a))} ${px(y + radius * Math.sin(a))}`,
      fill: 'none',
      stroke: COLORS.cone,
      'stroke-width': 1.2,
    }),
  );
  const r = radius + 6;
  rich(layer, 'mc-strong', x + r * Math.cos(a / 2) + 4, y + r * Math.sin(a / 2) + 4, `α = ${fixed(angleDeg, 2)}°`, 'start', COLORS.cone);
}

/** Small aircraft seen from the side, nose to the left at (x, y). `ghost` draws only its outline (an earlier position). */
export function aircraft(layer: SVGElement, x: number, y: number, ghost = false): void {
  const points = [
    [0, 0], [8, -3], [22, -3], [28, -10], [31, -10], [30, 2], [20, 3], [17, 6], [11, 6], [13, 3], [6, 3],
  ].map(([dx, dy]) => `${px(x + dx)},${px(y + dy)}`).join(' ');
  layer.append(
    svgEl('polygon', {
      points,
      fill: ghost ? 'none' : COLORS.aircraft,
      stroke: COLORS.aircraft,
      'stroke-width': 1,
      'stroke-dasharray': ghost ? '2 2' : 'none',
      'stroke-linejoin': 'round',
      opacity: ghost ? 0.8 : 1,
    }),
  );
}

/** Fixed decimals with a real minus sign. */
export function fixed(value: number, digits: number): string {
  return formatFixed(value, digits).replace('-', '−');
}

/**
 * Four significant digits for a positive value (judged again after rounding, so 0.99999 -> "1,000"). The tiny relative nudge undoes
 * floating-point dust just below a half, so T2/T1 = 1.6875 stored as 1.68749999... shows as "1,688".
 */
export function sig4(raw: number): string {
  const value = raw * (1 + 1e-12);
  const digitsFor = (v: number) => Math.max(0, 3 - Math.floor(Math.log10(v)));
  const d = digitsFor(value);
  return fixed(value, digitsFor(Math.round(value * 10 ** d) / 10 ** d));
}

/** A distance in m as shown: four significant digits, in km from 1000 m. */
export function distanceParts(metres: number): { value: string; unit: string } {
  return metres >= 999.95 ? { value: sig4(metres / 1000), unit: 'km' } : { value: sig4(metres), unit: 'm' };
}

/** The Mach sliders move in steps of 0.1; this removes floating-point dust so that M = 1 is exactly 1. */
export const cleanMach = (mach: number): number => Math.round(mach * 10) / 10;
