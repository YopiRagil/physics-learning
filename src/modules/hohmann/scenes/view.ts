// Shared drawing helpers for the Hohmann transfer scenes (viewBox 0 0 400 300): text with a halo, the 3D transfer ellipse, spacecraft,
// speed arrows and burn flashes, and number formatting (Indonesian decimals, real minus sign). The orbits lie in the level plane of
// the 3D view and the motion is counter-clockwise from above: a physics point (x, y) is the world point (x s, 0, -y s).
import { transferPosition } from '../../../core/physics/hohmann';
import { formatFixed } from '../../../core/format';
import { headedBox } from '../../../core/picture3d';
import { mountSvgRoot, svgEl } from '../../../core/svg';
import type { Camera, OrbitLimits, Vec3, View3d } from '../../../core/view3d';
import { lineAround, screenAxes } from '../../../core/globe3d';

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

/** World origin: the central body. */
export const ORIGIN: Vec3 = [0, 0, 0];
/** First view of the orbits and the radius (px) of the largest orbit. The text column starts at COLUMN_X. */
export const orbitCamera = (): Camera => ({ cx: 132, cy: 146, scale: 1, yaw: 0, pitch: 0.85 });
export const ORBIT_LIMITS: OrbitLimits = { pitch: [0.35, 1.45] };
export const VIEW_RADIUS = 116;
export const COLUMN_X = 264;

const STYLE = `
.hm-text { fill: var(--c-stage-text); font: 11px var(--font-body); }
.hm-muted { fill: var(--c-stage-muted); font: 10px var(--font-body); }
.hm-strong { fill: var(--c-stage-text); font: 700 11px var(--font-body); }
.hm-halo { paint-order: stroke; stroke: var(--c-stage); stroke-width: 3px; stroke-linejoin: round; }
.hm-curve { fill: none; stroke-width: 2.2; stroke-linejoin: round; stroke-linecap: round; }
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

/** World position of a physics point (metres, centred on the central body). */
export const toWorld = (p: Point, scale: number): Vec3 => [p.x * scale, 0, -p.y * scale];

/** Point on a circular orbit of radius r (m) at an angle (rad, counter-clockwise from +x). */
export function onCircle(r: number, angle: number): Point {
  return { x: r * Math.cos(angle), y: r * Math.sin(angle) };
}

/**
 * Draws the travelled half of the transfer ellipse (solid) and its unused half (dotted). The samples are denser in time near both
 * ends, where the direction changes fastest.
 */
export function drawTransfer(view: View3d, mu: number, r1: number, r2: number, time: number, scale: number): void {
  const samples = 120;
  const half: Point[] = [];
  for (let i = 0; i <= samples; i++) half.push(transferPosition(mu, r1, r2, (time * (1 - Math.cos((Math.PI * i) / samples))) / 2));
  lineAround(view, ORIGIN, half.map((p) => toWorld({ x: p.x, y: -p.y }, scale)), COLORS.transfer, 1, { dash: '2 4', opacity: 0.6 });
  lineAround(view, ORIGIN, half.map((p) => toWorld(p, scale)), COLORS.transfer, 2.2);
}

/** Unit vector of the motion (physics axes) on the transfer ellipse at time t, from two nearby positions. */
export function transferDirection(mu: number, r1: number, r2: number, time: number, t: number): Point {
  const h = time * 1e-4;
  const a = transferPosition(mu, r1, r2, Math.max(0, t - h));
  const b = transferPosition(mu, r1, r2, Math.min(time, t + h));
  const length = Math.hypot(b.x - a.x, b.y - a.y);
  return { x: (b.x - a.x) / length, y: (b.y - a.y) / length };
}

/** Speed arrow from a world point along a physics direction in the orbital plane. */
export function speedArrow(view: View3d, from: Vec3, direction: Point, length: number): void {
  view.arrow(from, [from[0] + direction.x * length, 0, from[2] - direction.y * length], COLORS.speed, 2, { bias: 3 });
}

/** Small spacecraft (a body with two solar panels) that points along the motion. */
export function drawCraft(view: View3d, at: Vec3, direction: Point, size: number): void {
  headedBox(view, at, [size, size * 0.7, size * 0.7], Math.atan2(direction.y, direction.x), COLORS.craft, 6);
  const along: Vec3 = [direction.x, 0, -direction.y];
  const side: Vec3 = [direction.y, 0, direction.x];
  const corner = (a: number, s: number): Vec3 => [at[0] + size * (a * along[0] + s * side[0]), 0, at[2] + size * (a * along[2] + s * side[2])];
  for (const end of [-1, 1]) view.face([corner(-0.35, end * 0.4), corner(0.35, end * 0.4), corner(0.35, end * 1.3), corner(-0.35, end * 1.3)], '#60a5fa', { stroke: '#1e3a8a', bias: 5 });
}

/** Star-shaped flash of an engine burn, facing the viewer; strength 0..1 sets the size, up to maxRadius px. */
export function burnFlash(view: View3d, camera: Camera, at: Vec3, strength: number, maxRadius = 15): void {
  const { right, up } = screenAxes(camera);
  const outer = maxRadius * (0.47 + 0.53 * strength);
  const star = Array.from({ length: 16 }, (_, i): Vec3 => {
    const r = i % 2 ? outer * 0.45 : outer;
    const [c, s] = [r * Math.cos((i * Math.PI) / 8), r * Math.sin((i * Math.PI) / 8)];
    return [at[0] + c * right[0] + s * up[0], at[1] + c * right[1] + s * up[1], at[2] + c * right[2] + s * up[2]];
  });
  view.face(star, COLORS.burn, { opacity: 0.9, bias: 2 });
}

/** One legend line: a coloured line or dot followed by a text. */
export function legend(layer: SVGElement, x: number, y: number, color: string, text: string, kind: 'line' | 'dot' = 'line'): void {
  if (kind === 'dot') dot(layer, { x: x + 6, y: y - 3.5 }, 4, color);
  else layer.append(svgEl('line', { x1: x, y1: y - 3.5, x2: x + 13, y2: y - 3.5, stroke: color, 'stroke-width': 2.5 }));
  label(layer, 'hm-muted', x + 18, y, text);
}
