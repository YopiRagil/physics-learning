// Shared drawing helpers for the gps scenes (SVG, viewBox 0 0 400 300): text with subscripts and a halo, lines, arrows, the
// satellite symbol, the flat model map with its three fixed satellites, and number formatting (Indonesian decimals, real minus).
// The map is only a model: coordinates are in thousands of km and are not real GPS geometry.
import { formatFixed } from '../../../core/format';
import { signalDistance, type Point } from '../../../core/physics/gps';
import { arrowPoints, mountSvgRoot, svgEl } from '../../../core/svg';

export const COLORS = {
  receiver: '#facc15',
  other: '#f472b6',
  speed: '#f87171',
  gravity: '#4ade80',
  net: '#facc15',
  earth: '#3b82f6',
};

const STYLE = `
.gp-text { fill: var(--c-stage-text); font: 11px var(--font-body); }
.gp-muted { fill: var(--c-stage-muted); font: 10px var(--font-body); }
.gp-strong { fill: var(--c-stage-text); font: 700 12px var(--font-body); }
.gp-halo { paint-order: stroke; stroke: var(--c-stage); stroke-width: 3px; stroke-linejoin: round; }
.gp-frame { fill: none; stroke: var(--c-stage-muted); stroke-opacity: 0.45; }
.gp-axis { stroke: var(--c-stage-muted); stroke-width: 1; }
.gp-grid { stroke: var(--c-stage-muted); stroke-width: 1; opacity: 0.25; }
`;

export interface Satellite extends Point {
  name: string;
  color: string;
}

/** Fixed satellites of the model map, thousands of km. S1 and S2 share a height, so two circles meet in mirrored points. */
export const SATELLITES: [Satellite, Satellite, Satellite] = [
  { name: 'S1', x: 1, y: 6, color: '#4ade80' },
  { name: 'S2', x: 10, y: 6, color: '#38bdf8' },
  { name: 'S3', x: 0, y: 10, color: '#c084fc' },
];

const METRES_PER_UNIT = 1e6;

/** Distance from a satellite to a point of the map, m. */
export function distanceTo(satellite: Point, p: Point): number {
  return Math.hypot(p.x - satellite.x, p.y - satellite.y) * METRES_PER_UNIT;
}

/** Metres to map units (thousands of km). */
export const toUnits = (metres: number): number => metres / METRES_PER_UNIT;

/** Travel time of the signal over a distance in metres, s. */
export const travelTime = (metres: number): number => metres / signalDistance(1);

export function mountSvg(host: HTMLElement, ariaLabel: string): { root: HTMLDivElement; svg: SVGSVGElement } {
  return mountSvgRoot(host, ariaLabel, STYLE);
}

/** SVG number attribute with one decimal. */
export const px = (value: number): string => value.toFixed(1);

/** Fixed decimals with a real minus sign. */
export function fixed(value: number, digits: number): string {
  return formatFixed(value, digits).replace('-', '−');
}

/** Fixed decimals with an explicit sign for positive values. */
export function signed(value: number, digits: number): string {
  const text = fixed(value, digits);
  return value > 0 ? `+${text}` : text;
}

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
  const attrs: Record<string, string | number> = { class: `${cls} gp-halo`, x: px(x), y: px(y), 'text-anchor': anchor };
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

export function line(layer: SVGElement, x1: number, y1: number, x2: number, y2: number, stroke: string, width = 1.5, dash?: string): void {
  const attrs: Record<string, string | number> = { x1: px(x1), y1: px(y1), x2: px(x2), y2: px(y2), stroke, 'stroke-width': width };
  if (dash) attrs['stroke-dasharray'] = dash;
  layer.append(svgEl('line', attrs));
}

export function arrow(layer: SVGElement, x0: number, y0: number, x1: number, y1: number, color: string, thickness = 2): void {
  const points = arrowPoints(x0, y0, x1, y1, thickness);
  if (points) layer.append(svgEl('polygon', { points, fill: color }));
}

export function dot(layer: SVGElement, x: number, y: number, r: number, fill: string, stroke = '#0f172a'): void {
  layer.append(svgEl('circle', { cx: px(x), cy: px(y), r, fill, stroke, 'stroke-width': 1.5 }));
}

/** Satellite symbol: a body with two solar panels. */
export function satellite(layer: SVGElement, x: number, y: number, color: string, size = 1): void {
  const box = (dx: number, w: number, h: number, fill: string) =>
    svgEl('rect', { x: px(x + (dx - w / 2) * size), y: px(y - (h / 2) * size), width: px(w * size), height: px(h * size), rx: 1, fill });
  layer.append(box(-9, 8, 6, color), box(9, 8, 6, color), box(0, 12, 1.5, color), box(0, 7, 9, '#e2e8f0'));
}

export interface Panel {
  x: number;
  y: number;
  width: number;
  height: number;
}

/** A framed panel that clips its content (a nested svg clips by default). Content is drawn in stage coordinates. */
export function clippedPanel(layer: SVGElement, p: Panel): SVGSVGElement {
  const inner = svgEl('svg', { ...p, viewBox: `${p.x} ${p.y} ${p.width} ${p.height}`, overflow: 'hidden' });
  layer.append(inner, svgEl('rect', { class: 'gp-frame', ...p }));
  return inner;
}

/** Map units (thousands of km, y up) to stage pixels, with the left and bottom edges of the panel at (left, 0). */
export function mapProjection(p: Panel, scale: number, left: number): (point: Point) => Point {
  return (point) => ({ x: p.x + (point.x - left) * scale, y: p.y + p.height - point.y * scale });
}

/** Range circle around a satellite. */
export function rangeCircle(layer: SVGElement, centre: Point, radius: number, color: string, width = 2): void {
  layer.append(svgEl('circle', { cx: px(centre.x), cy: px(centre.y), r: px(radius), fill: 'none', stroke: color, 'stroke-width': width }));
}
