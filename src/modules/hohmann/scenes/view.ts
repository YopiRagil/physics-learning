// Shared drawing helpers for the Hohmann transfer scenes (SVG, viewBox 0 0 400 300): text with a halo, arrows, the transfer
// ellipse, burn flashes and number formatting (Indonesian decimals, real minus sign). The orbits are seen from above and the
// motion is counter-clockwise; the screen y axis points down, so a physics point (x, y) is drawn at (cx + x s, cy - y s).
import { transferPosition } from '../../../core/physics/hohmann';
import { formatFixed } from '../../../core/format';
import { arrowPoints, mountSvgRoot, svgEl } from '../../../core/svg';

export const COLORS = {
  orbit1: '#38bdf8',
  orbit2: '#4ade80',
  transfer: '#facc15',
  craft: '#f8fafc',
  speed: '#f472b6',
  burn: '#fb923c',
  earth: '#2563eb',
  sun: '#fde047',
  second: '#fb923c',
};

/** Orbit drawing: centre and the radius (px) of the largest orbit. The text column starts at COLUMN_X. */
export const CX = 132;
export const CY = 150;
export const VIEW_RADIUS = 116;
export const COLUMN_X = 264;

const STYLE = `
.hm-text { fill: var(--c-stage-text); font: 11px var(--font-body); }
.hm-muted { fill: var(--c-stage-muted); font: 10px var(--font-body); }
.hm-strong { fill: var(--c-stage-text); font: 700 11px var(--font-body); }
.hm-halo { paint-order: stroke; stroke: var(--c-stage); stroke-width: 3px; stroke-linejoin: round; }
.hm-orbit { fill: none; stroke-width: 1.5; }
.hm-curve { fill: none; stroke-width: 2.2; stroke-linejoin: round; stroke-linecap: round; }
.hm-rest { fill: none; stroke-width: 1; stroke-dasharray: 2 4; opacity: 0.6; }
.hm-guide { fill: none; stroke: var(--c-stage-muted); stroke-width: 1; stroke-dasharray: 3 3; }
.hm-axis { fill: none; stroke: var(--c-stage-muted); stroke-width: 1; }
.hm-grid { stroke: var(--c-stage-muted); stroke-width: 0.5; opacity: 0.35; }
.hm-inset { fill: var(--c-stage); stroke: var(--c-stage-muted); stroke-width: 1; }
`;

export function mountSvg(host: HTMLElement, ariaLabel: string): { root: HTMLDivElement; svg: SVGSVGElement } {
  return mountSvgRoot(host, ariaLabel, STYLE);
}

export interface Point {
  x: number;
  y: number;
}

/** SVG number attribute with one decimal. */
export const px = (value: number): string => value.toFixed(1);

/** Fixed decimals with a real minus sign. */
export const fixed = (value: number, digits: number): string => formatFixed(value, digits).replace('-', '−');

/** Speed in km/s with three decimals (input m/s). */
export const kms = (value: number): string => fixed(value / 1000, 3);

/** Signed change of speed in km/s, e.g. "+2,401" or "−2,495" (input m/s). */
export const signedKms = (value: number): string => `${value > 0 ? '+' : ''}${kms(value)}`;

/** Distance in km with one decimal (input m). */
export const km = (value: number): string => fixed(value / 1000, 1);

export function label(
  layer: SVGElement,
  cls: string,
  x: number,
  y: number,
  content: string,
  anchor: 'start' | 'middle' | 'end' = 'start',
  fill?: string,
): SVGTextElement {
  const attrs: Record<string, string | number> = { class: `${cls} hm-halo`, x: px(x), y: px(y), 'text-anchor': anchor };
  if (fill) attrs.style = `fill:${fill}`;
  const text = svgEl('text', attrs, content);
  layer.append(text);
  return text;
}

export function dot(layer: SVGElement, p: Point, r: number, fill: string): void {
  layer.append(svgEl('circle', { cx: px(p.x), cy: px(p.y), r, fill, stroke: '#0f172a', 'stroke-width': 1 }));
}

/** Path data through screen points. */
export function pathData(points: Point[]): string {
  return points.map((p, i) => `${i ? 'L' : 'M'}${px(p.x)} ${px(p.y)}`).join(' ');
}

/** Screen position of a physics point (metres, centred on the central body). */
export function toScreen(p: Point, scale: number): Point {
  return { x: CX + p.x * scale, y: CY - p.y * scale };
}

/** Point on a circular orbit of radius r (m) at an angle (rad, counter-clockwise from +x). */
export function onCircle(r: number, angle: number): Point {
  return { x: r * Math.cos(angle), y: r * Math.sin(angle) };
}

/**
 * Draws the travelled half of the transfer ellipse (solid) and its unused half (dotted). The samples are denser in time near both
 * ends, where the direction changes fastest.
 */
export function drawTransfer(layer: SVGElement, mu: number, r1: number, r2: number, time: number, scale: number): void {
  const samples = 160;
  const half: Point[] = [];
  for (let i = 0; i <= samples; i++) half.push(transferPosition(mu, r1, r2, (time * (1 - Math.cos((Math.PI * i) / samples))) / 2));
  const rest = half.map((p) => toScreen({ x: p.x, y: -p.y }, scale));
  layer.append(svgEl('path', { class: 'hm-rest', d: pathData(rest), stroke: COLORS.transfer }));
  layer.append(svgEl('path', { class: 'hm-curve', d: pathData(half.map((p) => toScreen(p, scale))), stroke: COLORS.transfer }));
}

/** Unit vector of the motion (physics axes) on the transfer ellipse at time t, from two nearby positions. */
export function transferDirection(mu: number, r1: number, r2: number, time: number, t: number): Point {
  const h = time * 1e-4;
  const a = transferPosition(mu, r1, r2, Math.max(0, t - h));
  const b = transferPosition(mu, r1, r2, Math.min(time, t + h));
  const length = Math.hypot(b.x - a.x, b.y - a.y);
  return { x: (b.x - a.x) / length, y: (b.y - a.y) / length };
}

/** Speed arrow from a screen point along a physics direction. */
export function speedArrow(layer: SVGElement, from: Point, direction: Point, length: number): void {
  const points = arrowPoints(from.x, from.y, from.x + direction.x * length, from.y - direction.y * length, 2);
  if (points) layer.append(svgEl('polygon', { points, fill: COLORS.speed }));
}

/** Star-shaped flash of an engine burn; strength 0..1 sets the size, up to maxRadius px. */
export function burnFlash(layer: SVGElement, at: Point, strength: number, maxRadius = 15): void {
  const outer = maxRadius * (0.47 + 0.53 * strength);
  const points: string[] = [];
  for (let i = 0; i < 16; i++) {
    const r = i % 2 ? outer * 0.45 : outer;
    const a = (i * Math.PI) / 8;
    points.push(`${px(at.x + r * Math.cos(a))},${px(at.y + r * Math.sin(a))}`);
  }
  layer.append(svgEl('polygon', { points: points.join(' '), fill: COLORS.burn, opacity: 0.9 }));
}

/** One legend line: a coloured line or dot followed by a text. */
export function legend(layer: SVGElement, x: number, y: number, color: string, text: string, kind: 'line' | 'dot' = 'line'): void {
  if (kind === 'dot') dot(layer, { x: x + 6, y: y - 3.5 }, 4, color);
  else layer.append(svgEl('line', { x1: x, y1: y - 3.5, x2: x + 13, y2: y - 3.5, stroke: color, 'stroke-width': 2.5 }));
  label(layer, 'hm-muted', x + 18, y, text);
}
