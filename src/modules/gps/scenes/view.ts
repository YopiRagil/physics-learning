// Shared drawing helpers for the gps scenes (SVG, viewBox 0 0 400 300): text with subscripts and a halo, lines, the
// upright 3D board of the model map, range hoops, solid satellites, and number formatting (Indonesian decimals, real minus).
// The map is only a model: coordinates are in thousands of km and are not real GPS geometry.
import { formatFixed } from '../../../core/format';
import { signalDistance, type Point } from '../../../core/physics/gps';
import { BEHIND } from '../../../core/picture3d';
import { mountSvgRoot, svgEl } from '../../../core/svg';
import type { Vec3, View3d } from '../../../core/view3d';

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

export function dot(layer: SVGElement, x: number, y: number, r: number, fill: string, stroke = '#0f172a'): void {
  layer.append(svgEl('circle', { cx: px(x), cy: px(y), r, fill, stroke, 'stroke-width': 1.5 }));
}

/** A thin upright board in the world, centred on the origin with its front at z = 0; sizes in px. */
export interface Board {
  width: number;
  height: number;
}

const HOOP_DEPTH = 7; // px, how far range circles and lines stand out of the board

export function drawBoard(view: View3d, board: Board, spacing: number): void {
  const [w, h] = [board.width / 2, board.height / 2];
  view.box([0, 0, -4], [board.width, board.height, 8], '#1e293b', { bias: BEHIND });
  for (let x = -w + spacing; x < w - 1; x += spacing) view.line([[x, -h, 0], [x, h, 0]], '#334155', 0.8, { bias: BEHIND / 2 });
  for (let y = -h + spacing; y < h - 1; y += spacing) view.line([[-w, y, 0], [w, y, 0]], '#334155', 0.8, { bias: BEHIND / 2 });
}

/** Range circle as a hoop standing out of the board; only the part on the board is drawn. */
export function hoop(view: View3d, board: Board, centre: Point, radius: number, color: string, width = 2, depth = HOOP_DEPTH): void {
  const parts = 48;
  const inside = (p: Point) => Math.abs(p.x) <= board.width / 2 && Math.abs(p.y) <= board.height / 2;
  let run: Vec3[] = [];
  const flush = () => {
    view.line(run, color, width);
    run = [];
  };
  for (let i = 0; i <= parts * 4; i += 1) {
    const angle = (2 * Math.PI * i) / (parts * 4);
    const p = { x: centre.x + radius * Math.cos(angle), y: centre.y + radius * Math.sin(angle) };
    if (inside(p)) run.push([p.x, p.y, depth]);
    else flush();
    if (depth > 0 && i % 4 === 0 && i < parts * 4) {
      const next = angle + (2 * Math.PI) / parts;
      const q = { x: centre.x + radius * Math.cos(next), y: centre.y + radius * Math.sin(next) };
      if (inside(p) && inside(q)) view.face([[p.x, p.y, 0], [q.x, q.y, 0], [q.x, q.y, depth], [p.x, p.y, depth]], color, { opacity: 0.4 });
    }
  }
  flush();
}

/** Endless straight line through `p` along (ux, uy), cut at the edges of the board. */
export function acrossBoard(board: Board, p: Point, ux: number, uy: number): [Point, Point] | null {
  let [from, to] = [-Infinity, Infinity];
  for (const [at, step, half] of [[p.x, ux, board.width / 2], [p.y, uy, board.height / 2]]) {
    if (Math.abs(step) < 1e-9) {
      if (Math.abs(at) > half) return null;
      continue;
    }
    const [a, b] = [(-half - at) / step, (half - at) / step];
    from = Math.max(from, Math.min(a, b));
    to = Math.min(to, Math.max(a, b));
  }
  return from < to ? [{ x: p.x + ux * from, y: p.y + uy * from }, { x: p.x + ux * to, y: p.y + uy * to }] : null;
}

/** Straight range line as a low wall on the board. */
export function wall(view: View3d, [a, b]: [Point, Point], color: string, width = 2.2): void {
  view.face([[a.x, a.y, 0], [b.x, b.y, 0], [b.x, b.y, HOOP_DEPTH], [a.x, a.y, HOOP_DEPTH]], color, { opacity: 0.4 });
  view.line([[a.x, a.y, HOOP_DEPTH], [b.x, b.y, HOOP_DEPTH]], color, width);
}

/** Satellite in front of the board: a body and two solar panels in its own colour. */
export function satellite(view: View3d, { x, y }: Point, color: string, size = 1): void {
  view.box([x, y, 8], [24 * size, 2 * size, 2 * size], '#94a3b8', { bias: 40 });
  for (const side of [-1, 1]) view.box([x + side * 11 * size, y, 8], [10 * size, 8 * size, 1.5 * size], color, { bias: 41 });
  view.box([x, y, 8], [8 * size, 10 * size, 9 * size], '#e2e8f0', { bias: 45 });
}
