// Shared drawing helpers for the DC circuit scenes (SVG, viewBox 0 0 400 300): a board that can be turned, with batteries,
// resistors, a lamp, wires, current arrows and "charge dots" that travel along a wire path. The dots are only a visual cue for the direction (conventional
// current, from the + terminal) and the relative size of the current; their positions come from a phase variable that the
// scene advances, never from integrating physics.
import { formatNumber } from '../../../core/format';
import { BEHIND, createPicture3d, type Picture3d } from '../../../core/picture3d';
import { mountSvgRoot, svgEl } from '../../../core/svg';
import { shade, type Camera, type Vec3, type View3d } from '../../../core/view3d';

export type Pt = [number, number];

const COLORS = { plus: '#f87171', minus: '#60a5fa', lamp: '#fde047', current: '#fbbf24', resistor: '#fb923c', wire: '#94a3b8' };

const STYLE = `
.ck-muted { fill: var(--c-stage-muted); font: 10.5px var(--font-body); }
.ck-strong { fill: var(--c-stage-text); font: 700 12px var(--font-body); }
.ck-volt { fill: #38bdf8; font: 600 11px var(--font-body); }
.ck-amp { fill: #fbbf24; font: 600 11px var(--font-body); }
.ck-watt { fill: #fb923c; font: 600 11px var(--font-body); }
.ck-big { font: 700 15px var(--font-body); }
.ck-halo { paint-order: stroke; stroke: var(--c-stage); stroke-width: 3px; stroke-linejoin: round; }
`;

export function mountSvg(host: HTMLElement, ariaLabel: string) {
  return mountSvgRoot(host, ariaLabel, STYLE);
}

/** Number with about three significant digits and no trailing zeros, e.g. 0,083 / 1,2 / 12,5 / 144; real minus sign. */
export function num(value: number): string {
  const a = Math.abs(value);
  if (!Number.isFinite(value)) return '–';
  if (a < 1e-9) return '0';
  const digits = a >= 100 ? 0 : a >= 10 ? 1 : a >= 1 ? 2 : 3;
  return formatNumber(value, digits).replace('-', '−');
}

/** Like num() but with an explicit + for positive values (a value that rounds to zero gets no sign). */
export function signed(value: number): string {
  const text = num(value);
  if (text === '0') return '0';
  return value > 0 ? `+${text}` : text;
}

/** Smallest current treated as "no current" (A); below it no dots and no arrow are drawn. */
export const ZERO_CURRENT = 1e-6;

/**
 * Dot speed along the wire in px/s: grows with the square root of the current (SPEED_SCALE px/s at 1 A), so that currents from
 * 0.01 A to 72 A stay visibly different, but never slower than MIN_SPEED for a non-zero current (tiny currents stay visible)
 * and never faster than MAX_SPEED. Positive current moves the dots along the path direction, negative against it, zero stops them.
 */
export const SPEED_SCALE = 30;
export const MIN_SPEED = 6;
export const MAX_SPEED = 260;
export function dotSpeed(current: number): number {
  const a = Math.abs(current);
  if (!Number.isFinite(current) || a < ZERO_CURRENT) return 0;
  return Math.sign(current) * Math.min(MAX_SPEED, Math.max(MIN_SPEED, SPEED_SCALE * Math.sqrt(a)));
}

/** Lamp brightness 0..1 from its power: proportional up to FULL_POWER, never below a faint glow while P > 0. */
export const LAMP_FULL_POWER = 24;
export function lampBrightness(power: number): number {
  if (!(power > 0)) return 0;
  return Math.min(1, Math.max(0.06, power / LAMP_FULL_POWER));
}

/** Joins point lists into one path, dropping consecutive duplicates (so the end points of a part are not repeated). */
export function chain(...parts: Pt[][]): Pt[] {
  const out: Pt[] = [];
  for (const part of parts) {
    for (const pt of part) {
      const last = out[out.length - 1];
      if (!last || Math.hypot(pt[0] - last[0], pt[1] - last[1]) > 0.01) out.push(pt);
    }
  }
  return out;
}

export function addText(layer: SVGElement, cls: string, x: number, y: number, content: string, anchor: 'start' | 'middle' | 'end' = 'start'): SVGTextElement {
  const text = svgEl('text', { class: `${cls} ck-halo`, x, y, 'text-anchor': anchor }, content);
  layer.append(text);
  return text;
}

export type Polarity = 'up' | 'down' | 'none';

export interface Circuit {
  wire(points: Pt[]): void;
  /** Screw terminal where wires meet. */
  node(x: number, y: number): void;
  resistor(from: Pt, to: Pt): void;
  /** Battery lying on a vertical wire. up: + pole at the top, down: + pole at the bottom, none: dim and without signs (0 V).
   *  `signSide` (+1 right, -1 left) says on which side the + and − signs are written. */
  battery(x: number, y: number, polarity: Polarity, signSide: 1 | -1): void;
  /** Light bulb in a socket that glows with `brightness` 0..1. */
  lamp(x: number, y: number, brightness: number): void;
  dots(points: Pt[]): void;
  /** Filled arrow centered at (x, y) along the unit direction (ux, uy), pointing the way `current` flows; not drawn at zero. */
  arrow(x: number, y: number, ux: number, uy: number, current: number): void;
  /** Outlined arrow marking a reference direction. */
  reference(x: number, y: number, ux: number, uy: number): void;
  /** `dy` moves the text down on the screen, for a line under the first one. */
  text(cls: string, x: number, y: number, content: string, anchor?: 'start' | 'middle' | 'end', dy?: number): void;
}

const PITCH = 0.9; // rad, first view from above
/** Lengths down the board are drawn longer by this factor, so that in the first view stage heights stay as laid out. */
const STRETCH = 1 / Math.sin(PITCH);
const WIRE_LAYER = BEHIND / 2;
const DOT_LAYER = BEHIND / 4; // above the wires, below the parts: the dots pass out of sight inside a part
const ARROW_LENGTH = 26;

/** Round bar lying between two points; only the sides facing the camera are drawn, all at the depth of its middle. */
function bar(view: View3d, from: Vec3, to: Vec3, radius: number, color: string, bias = 0, opacity?: number): void {
  const depth = (p: Vec3) => view.at(p).depth;
  const facing = (d: Vec3) => depth(d) - depth([0, 0, 0]);
  const [dx, dz] = [to[0] - from[0], to[2] - from[2]];
  const length = Math.hypot(dx, dz);
  const around = (p: Vec3, angle: number): Vec3 => {
    const side = radius * Math.cos(angle);
    return [p[0] - (dz / length) * side, p[1] + radius * Math.sin(angle), p[2] + (dx / length) * side];
  };
  const middle = depth([(from[0] + to[0]) / 2, from[1], (from[2] + to[2]) / 2]);
  const paint = (corners: Vec3[], light: number, extra: number) => {
    const own = corners.reduce((sum, p) => sum + depth(p), 0) / corners.length;
    view.face(corners, shade(color, light), { bias: middle - own + bias + extra, opacity });
  };
  const parts = 14;
  for (let i = 0; i < parts; i += 1) {
    const [a, b] = [(2 * Math.PI * i) / parts, (2 * Math.PI * (i + 1)) / parts];
    const normal = around([0, 0, 0], (a + b) / 2);
    if (facing(normal) < 0) continue;
    paint([around(from, a), around(from, b), around(to, b), around(to, a)], 0.65 + 0.5 * Math.max(0, normal[1] / radius), 0);
  }
  const near = facing([dx, 0, dz]) > 0 ? to : from;
  paint(Array.from({ length: parts }, (_, i) => around(near, (2 * Math.PI * i) / parts)), 0.6, 0.01);
}

/**
 * Circuit on a board seen from above. Everything is placed by its stage position in the first view; `top` and `bottom` are
 * the stage heights of the far and near edge of the board.
 */
export function createCircuit(svg: SVGSVGElement, { top, bottom }: { top: number; bottom: number }, draw: (circuit: Circuit) => void): Picture3d {
  const centerY = (top + bottom) / 2;
  const camera: Camera = { cx: 200, cy: centerY, scale: 1, yaw: 0, pitch: PITCH };
  const at = (x: number, y: number, height = 0): Vec3 => [x - 200, height, (y - centerY) * STRETCH];
  return createPicture3d(svg, camera, (view) => {
    view.box(at(200, centerY, -5), [388, 8, (bottom - top) * STRETCH], '#24405c', { bias: BEHIND });
    /** Disc that always faces the camera, `radius` around a point. */
    const disc = (center: Vec3, radius: number): Vec3[] => Array.from({ length: 28 }, (_, i) => {
      const [across, up] = [radius * Math.cos((i * Math.PI) / 14), radius * Math.sin((i * Math.PI) / 14)];
      const [cos, sin, tilt] = [Math.cos(camera.yaw), Math.sin(camera.yaw), up * Math.sin(camera.pitch)];
      return [center[0] + across * cos + tilt * sin, center[1] + up * Math.cos(camera.pitch), center[2] + across * sin - tilt * cos];
    });
    const arrow = (x: number, y: number, ux: number, uy: number, half: number, color: string, dash?: string) =>
      view.arrow(at(x - ux * half, y - uy * half, 5), at(x + ux * half, y + uy * half, 5), color, dash ? 3 : 4, { bias: 500, dash });
    draw({
      wire: (points) => view.line(points.map(([x, y]) => at(x, y, 2)), COLORS.wire, 3, { bias: WIRE_LAYER }),
      node: (x, y) => view.cylinder(at(x, y), 5, 4, '#cbd5e1', { bias: WIRE_LAYER + 500 }),
      resistor([x0, y0], [x1, y1]) {
        const point = (f: number) => at(x0 + (x1 - x0) * f, y0 + (y1 - y0) * f, 7);
        bar(view, point(0.18), point(0.82), 7, COLORS.resistor);
      },
      battery(x, y, polarity, signSide) {
        const up = polarity === 'down' ? 1 : -1; // stage direction of the + pole
        const point = (d: number) => at(x, y + up * d, 10);
        if (polarity === 'none') {
          bar(view, point(-20), point(20), 10, '#475569', 0, 0.6);
          return;
        }
        bar(view, point(-20), point(6), 10, '#475569', up * 0.5);
        bar(view, point(6), point(17), 10, '#d97706', up * 1);
        bar(view, point(17), point(24), 4.5, '#e2e8f0', up * 1.5);
        view.label(at(x + signSide * 20, y + up * 14), 'ck-strong', '+', { dy: 4, fill: COLORS.plus });
        view.label(at(x + signSide * 20, y - up * 14), 'ck-strong', '−', { dy: 4, fill: COLORS.minus });
      },
      lamp(x, y, brightness) {
        const b = Math.min(1, Math.max(0, brightness));
        const bulb = at(x, y, 30);
        view.cylinder(at(x, y), 15, 7, '#334155');
        view.cylinder(at(x, y, 7), 8, 8, '#94a3b8', { bias: 1 });
        if (b > 0) view.face(disc(bulb, 19 + b * 14), COLORS.lamp, { opacity: Number((b * 0.4).toFixed(3)), bias: 20, stroke: 'none' });
        view.face(disc(bulb, 16), '#e2e8f0', { opacity: 0.22, bias: 30 });
        if (b > 0) view.face(disc(bulb, 16), COLORS.lamp, { opacity: Number((b * 0.9).toFixed(3)), bias: 31, stroke: 'none' });
        view.line([at(x - 3, y, 16), at(x - 8, y, 34), at(x - 4, y, 39), at(x, y, 33), at(x + 4, y, 39), at(x + 8, y, 34), at(x + 3, y, 16)], b > 0.5 ? '#b45309' : '#f8fafc', 1.4, { bias: 40 });
        view.line([...disc(bulb, 16), disc(bulb, 16)[0]], '#e2e8f0', 1.5, { bias: 50 });
      },
      dots(points) {
        for (const [x, y] of points) view.ball(at(x, y, 3), 3.2, COLORS.current, { bias: DOT_LAYER });
      },
      arrow(x, y, ux, uy, current) {
        if (!Number.isFinite(current) || Math.abs(current) < ZERO_CURRENT) return;
        arrow(x, y, ux, uy, (Math.sign(current) * ARROW_LENGTH) / 2, COLORS.current);
      },
      reference: (x, y, ux, uy) => arrow(x, y, ux, uy, ARROW_LENGTH / 2, '#cbd5e1', 'none'),
      text: (cls, x, y, content, anchor = 'start', dy = 0) => view.label(at(x, y), cls, content, { anchor, dy }),
    });
  }, 'ck-halo', { yaw: 0.16, pitch: [0.6, 1.1] });
}

/** Distance between neighbouring dots along a wire, px. */
const DOT_SPACING = 32;

export interface Flow {
  /** Sets the route of the dots (an open path, or a closed loop when `closed`). Keeps the phase. */
  setPath(points: Pt[], closed: boolean): void;
  /** Signed current along the path direction, A. Without current there are no dots. */
  setCurrent(current: number): void;
  /** Moves the dots by dt seconds at the current speed. */
  advance(dt: number): void;
  /** Puts the dots back at their start positions. */
  reset(): void;
  /** Where the dots are now. */
  dots(): Pt[];
}

/** Evenly spaced dots that move along a polyline and wrap around at its end. */
export function createFlow(): Flow {
  let points: Pt[] = [];
  let cumulative: number[] = [0];
  let length = 0;
  let count = 0;
  let phase = 0; // 0..1 of the path length
  let speed = 0; // px/s, signed

  function pointAt(distance: number): Pt {
    let i = 1;
    while (i < cumulative.length - 1 && cumulative[i] < distance) i += 1;
    const span = cumulative[i] - cumulative[i - 1] || 1;
    const f = (distance - cumulative[i - 1]) / span;
    const [x0, y0] = points[i - 1];
    const [x1, y1] = points[i];
    return [x0 + (x1 - x0) * f, y0 + (y1 - y0) * f];
  }

  return {
    setPath(next, closed) {
      points = closed && next.length > 0 ? [...next, next[0]] : next;
      cumulative = [0];
      for (let i = 1; i < points.length; i += 1) {
        cumulative.push(cumulative[i - 1] + Math.hypot(points[i][0] - points[i - 1][0], points[i][1] - points[i - 1][1]));
      }
      length = cumulative[cumulative.length - 1];
      count = length < 2 ? 0 : Math.max(1, Math.round(length / DOT_SPACING));
    },
    setCurrent(current) {
      speed = dotSpeed(current);
    },
    advance(dt) {
      if (speed === 0 || count === 0) return;
      phase = (((phase + (speed * dt) / length) % 1) + 1) % 1;
    },
    reset() {
      phase = 0;
    },
    dots: () => (speed === 0 ? [] : Array.from({ length: count }, (_, i) => pointAt(((phase + i / count) % 1) * length))),
  };
}
