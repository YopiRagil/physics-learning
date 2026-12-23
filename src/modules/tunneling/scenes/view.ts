// Shared drawing helpers for the tunneling scenes (SVG, viewBox 0 0 400 300): text with subscripts and a halo, polylines, and
// number formatting (Indonesian decimals, real minus sign, four significant digits, scientific notation for small values).
import { formatFixed } from '../../../core/format';
import { mountSvgRoot, svgEl } from '../../../core/svg';
import { shade, type Vec3, type View3d } from '../../../core/view3d';

export const COLORS = {
  energy: '#facc15',
  wave: '#38bdf8',
  transmitted: '#4ade80',
  probability: '#c084fc',
  forbidden: '#f472b6',
  barrier: '#f87171',
  level: '#94a3b8',
  wall: '#cbd5e1',
  photon: '#fb923c',
};

const STYLE = `
.tn-text { fill: var(--c-stage-text); font: 11px var(--font-body); }
.tn-muted { fill: var(--c-stage-muted); font: 11px var(--font-body); }
.tn-small { fill: var(--c-stage-muted); font: 10px var(--font-body); }
.tn-strong { fill: var(--c-stage-text); font: 700 12px var(--font-body); }
.tn-halo { paint-order: stroke; stroke: var(--c-stage); stroke-width: 3px; stroke-linejoin: round; }
.tn-axis { stroke: var(--c-stage-muted); stroke-width: 1; opacity: 0.6; }
.tn-guide { stroke: var(--c-stage-muted); stroke-width: 1; stroke-dasharray: 3 3; fill: none; }
.tn-curve { fill: none; stroke-width: 2.4; stroke-linejoin: round; stroke-linecap: round; }
.tn-envelope { fill: none; stroke: var(--c-stage-muted); stroke-width: 1; stroke-dasharray: 2 3; opacity: 0.8; }
.tn-wall { fill: none; stroke: ${COLORS.wall}; stroke-width: 2.5; stroke-linejoin: miter; }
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
  const attrs: Record<string, string | number> = { class: `${cls} tn-halo`, x: px(x), y: px(y), 'text-anchor': anchor };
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

export function line(
  layer: SVGElement,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  attrs: Record<string, string | number>,
): void {
  layer.append(svgEl('line', { x1: px(x1), y1: px(y1), x2: px(x2), y2: px(y2), ...attrs }));
}

/** A curve in the xy plane made solid: a band from depth `back` to `front` with a bright front edge. */
export function ribbon(view: View3d, points: [number, number][], back: number, front: number, color: string, bias = 0): void {
  for (let i = 1; i < points.length; i += 1) {
    const [[x0, y0], [x1, y1]] = [points[i - 1], points[i]];
    const light = 0.45 + (0.3 * Math.abs(x1 - x0)) / (Math.hypot(x1 - x0, y1 - y0) || 1);
    view.face([[x0, y0, back], [x1, y1, back], [x1, y1, front], [x0, y0, front]], shade(color, light), { bias });
  }
  view.line(points.map(([x, y]): Vec3 => [x, y, front]), color, 2.4, { bias: bias + 60 });
}

/** "x,y x,y ..." string for polyline and polygon points. */
export const pointList = (points: [number, number][]): string => points.map(([x, y]) => `${px(x)},${px(y)}`).join(' ');

/** Fixed decimals with a real minus sign. */
export function fixed(value: number, digits: number): string {
  return formatFixed(value, digits).replace('-', '−');
}

/** Four significant digits for a positive value, e.g. 0.37603 -> "0,3760", 1099.06 -> "1.099". */
export function sig4(value: number): string {
  if (!(value > 0) || !Number.isFinite(value)) return fixed(value, 0);
  const exponent = Number(value.toExponential(3).split('e')[1]);
  return fixed(value, Math.max(0, 3 - exponent));
}

const SUPERSCRIPT: Record<string, string> = { '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹', '-': '⁻' };

export function superscript(exponent: number): string {
  return String(exponent).split('').map((c) => SUPERSCRIPT[c] ?? c).join('');
}

/** Scientific notation with four significant digits, e.g. 0.018544 -> "1,854 × 10⁻²". */
export function sci4(value: number): string {
  if (value === 0 || !Number.isFinite(value)) return fixed(value, 0);
  const [mantissa, exponent] = value.toExponential(3).split('e');
  return `${fixed(Number(mantissa), 3)} × 10${superscript(Number(exponent))}`;
}

/** A probability: four decimals from 0.1 up, scientific notation below; never rounded up to exactly 1. */
export function probability(value: number): string {
  if (value >= 0.99995) return 'lebih dari 0,9999';
  return value < 0.1 ? sci4(value) : fixed(value, 4);
}
