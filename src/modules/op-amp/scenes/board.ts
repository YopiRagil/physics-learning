// Solid circuit parts on an upright board, for the 3D circuit pictures. Places are given in stage px like a flat schematic (x to the
// right, y down) plus z px in front of the board; `middle` is the stage point about which the picture turns.
import { BEHIND } from '../../../core/picture3d';
import { shade, type PaintOptions, type Vec3, type View3d } from '../../../core/view3d';

export type Spot = [number, number];

/** Height of the wires and of the axes of the parts above the board, px. */
const LIFT = 8;
const METAL = '#cbd5e1';

type Anchor = 'start' | 'middle' | 'end';

/** Solid round bar between two points; only the sides and the end facing the camera are drawn. */
function bar(view: View3d, from: Vec3, to: Vec3, radius: number, color: string, options: PaintOptions = {}): void {
  const axis = to.map((value, i) => value - from[i]);
  const length = Math.hypot(...axis);
  const [ax, ay, az] = axis.map((value) => value / length);
  const side: Vec3 = Math.abs(az) > 0.9 ? [1, 0, 0] : [-ay, ax, 0];
  const other: Vec3 = [ay * side[2] - az * side[1], az * side[0] - ax * side[2], ax * side[1] - ay * side[0]];
  const parts = 16;
  const out = (angle: number, size: number): Vec3 => {
    const [c, s] = [size * Math.cos(angle), size * Math.sin(angle)];
    return [side[0] * c + other[0] * s, side[1] * c + other[1] * s, side[2] * c + other[2] * s];
  };
  const add = (p: Vec3, d: Vec3): Vec3 => [p[0] + d[0], p[1] + d[1], p[2] + d[2]];
  const seen = (normal: Vec3) => view.at(normal).depth > 0;
  const rim = (p: Vec3) => Array.from({ length: parts }, (_, i) => add(p, out((2 * Math.PI * i) / parts, radius)));
  const [start, end] = [rim(from), rim(to)];
  for (let i = 0; i < parts; i += 1) {
    const normal = out((2 * Math.PI * (i + 0.5)) / parts, 1);
    if (!seen(normal)) continue;
    const next = (i + 1) % parts;
    view.face([start[i], start[next], end[next], end[i]], shade(color, 0.72 + 0.35 * Math.max(0, normal[1]) + 0.12 * normal[2]), options);
  }
  const forward = seen([ax, ay, az]);
  view.face(forward ? end : start, shade(color, 0.9), { ...options, stroke: shade(color, 0.6), bias: (options.bias ?? 0) + 1 });
}

export function createBoard(view: View3d, middle: Spot) {
  const at = (x: number, y: number, z = LIFT): Vec3 => [x - middle[0], middle[1] - y, z];

  function wire(points: Spot[], color = '#94a3b8'): void {
    const path = points.map(([x, y]) => at(x, y));
    view.line(path, shade(color, 0.6), 4.2, { bias: -120 });
    view.line(path, shade(color, 1.15), 1.8, { bias: -119 });
  }

  /** Thin strokes painted on the front of a part, `z` px in front of the board. */
  function paint(points: Spot[], z: number, color = '#0f172a', width = 1.8): void {
    view.line(points.map(([x, y]) => at(x, y, z)), color, width, { bias: 60 });
  }

  return {
    at,
    wire,
    slab(x0: number, y0: number, x1: number, y1: number): void {
      view.box(at((x0 + x1) / 2, (y0 + y1) / 2, -3), [x1 - x0, y1 - y0, 6], '#14463a', { bias: BEHIND });
    },
    /** Resistor body with its symbol (a zigzag) painted along the front; the leads reach both ends. */
    resistor([x0, y0]: Spot, [x1, y1]: Spot): void {
      const [dx, dy] = [x1 - x0, y1 - y0];
      const length = Math.hypot(dx, dy);
      const p = (along: number, across: number): Spot => [x0 + (dx * along - dy * across) / length, y0 + (dy * along + dx * across) / length];
      wire([[x0, y0], [x1, y1]]);
      const lead = Math.min(7, length * 0.14);
      bar(view, at(...p(lead, 0)), at(...p(length - lead, 0)), 6.5, '#c2703a');
      const teeth = 4;
      const span = length - 2 * lead - 6;
      const zigzag: Spot[] = [p(lead + 3, 0)];
      for (let i = 0; i < teeth; i += 1) zigzag.push(p(lead + 3 + (span * (i + 0.25)) / teeth, 3), p(lead + 3 + (span * (i + 0.75)) / teeth, -3));
      paint([...zigzag, p(length - lead - 3, 0)], LIFT + 6.6, '#fff7ed', 1.5);
    },
    /** DC source: a round can with + (top) and − (bottom) on its front. */
    dcSource(x: number, y: number, radius = 12): void {
      bar(view, at(x, y, 0), at(x, y, 15), radius, '#475569');
      paint([[x - 3.5, y - 5], [x + 3.5, y - 5]], 15.2, '#ffffff');
      paint([[x, y - 8.5], [x, y - 1.5]], 15.2, '#ffffff');
      paint([[x - 3.5, y + 5.5], [x + 3.5, y + 5.5]], 15.2, '#ffffff');
    },
    /** Ground symbol hanging below (x, y). */
    ground(x: number, y: number): void {
      [18, 12, 6].forEach((width, i) => view.box(at(x, y + 4 * i), [width, 2, 8], METAL));
    },
    /** Open end of a wire. */
    terminal(x: number, y: number): void {
      view.ball(at(x, y), 3.6, '#f8fafc', { bias: 20 });
    },
    /** Joint of wires. */
    junction(x: number, y: number, color = '#cbd5e1'): void {
      view.ball(at(x, y), 3.6, color, { bias: 20 });
    },
    /**
     * Op-amp: its triangle cut from solid, left side at x from yTop to yBottom and the tip at tipX. The inverting input (−) sits a
     * quarter of the height from the top, the other (+) a quarter from the bottom. Short supply leads leave the slanted sides at railX.
     */
    opAmp(x: number, yTop: number, yBottom: number, tipX: number, rail: number, railX: number): { top: Spot; bottom: Spot; out: Spot } {
      const mid = (yTop + yBottom) / 2;
      const quarter = (yBottom - yTop) / 4;
      const slope = (((railX - x) / (tipX - x)) * (yBottom - yTop)) / 2;
      const [edgeTop, edgeBottom] = [yTop + slope, yBottom - slope];
      wire([[railX, edgeTop + 4], [railX, edgeTop - 11]]);
      wire([[railX, edgeBottom - 4], [railX, edgeBottom + 11]]);
      const corner = (sx: number, sy: number): Spot => [at(sx, sy)[0], at(sx, sy)[1]];
      view.prism([corner(x, yTop), corner(tipX, mid), corner(x, yBottom)], LIFT, 16, '#64748b');
      const front = LIFT + 8.2;
      paint([[x + 6, yTop + quarter], [x + 13, yTop + quarter]], front, '#ffffff', 2.2);
      paint([[x + 6, yBottom - quarter], [x + 13, yBottom - quarter]], front, '#ffffff', 2.2);
      paint([[x + 9.5, yBottom - quarter - 3.5], [x + 9.5, yBottom - quarter + 3.5]], front, '#ffffff', 2.2);
      view.label(at(railX, edgeTop - 6), 'oa-small', `+${rail} V`, { dx: 5, anchor: 'start' });
      view.label(at(railX, edgeBottom + 12), 'oa-small', `−${rail} V`, { dx: 5, anchor: 'start' });
      return { top: [x, yTop + quarter], bottom: [x, yBottom - quarter], out: [tipX, mid] };
    },
    /** Current arrow, clear of the parts. */
    arrow([x0, y0]: Spot, [x1, y1]: Spot, color: string): void {
      view.arrow(at(x0, y0, LIFT + 8), at(x1, y1, LIFT + 8), color, 2.5, { bias: 100 });
    },
    label(x: number, y: number, cls: string, text: string, anchor: Anchor = 'middle', fill?: string, z = LIFT): void {
      view.label(at(x, y, z), cls, text, { anchor, fill });
    },
  };
}
