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
export function bar(view: View3d, from: Vec3, to: Vec3, radius: number, color: string, options: PaintOptions = {}): void {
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
    /** Diode as its symbol cut from solid: a wedge pointing right (anode to cathode) and the cathode bar. */
    diode(x: number, y: number, size = 9): void {
      const [left, up] = at(x, y);
      view.prism([[left - size, up - size], [left - size, up + size], [left + size - 1, up]], LIFT, 13, METAL);
      view.box([left + size + 0.5, up, LIFT], [3, 2 * size, 13], METAL, { bias: 2 });
    },
    /** Upright battery, + on top. */
    battery(x: number, y: number): void {
      const foot = at(x, y + 14);
      view.cylinder(foot, 8, 18, '#334155');
      view.cylinder([foot[0], foot[1] + 18, foot[2]], 8, 8, '#d97706', { bias: 8 });
      view.cylinder([foot[0], foot[1] + 26, foot[2]], 3, 3, METAL, { bias: 16 });
      paint([[x - 3, y - 7], [x + 3, y - 7]], LIFT + 8.2, '#ffffff', 1.6);
      paint([[x, y - 10], [x, y - 4]], LIFT + 8.2, '#ffffff', 1.6);
      paint([[x - 3, y + 6], [x + 3, y + 6]], LIFT + 8.2, '#ffffff', 1.6);
    },
    /** Two parallel plates in a vertical wire that is open between y - 4 and y + 4. */
    capacitor(x: number, y: number): void {
      for (const dy of [-4, 4]) view.box(at(x, y + dy), [22, 3, 16], METAL);
    },
    /** AC source: a round can with a sine wave on its front. */
    acSource(x: number, y: number, radius = 12): void {
      bar(view, at(x, y, 0), at(x, y, 15), radius, '#475569');
      paint(Array.from({ length: 13 }, (_, i): Spot => [x + ((i - 6) / 6) * radius * 0.65, y - radius * 0.4 * Math.sin(((i - 6) / 6) * Math.PI)]), 15.2, '#ffffff', 1.8);
    },
    label(x: number, y: number, cls: string, text: string, anchor: Anchor = 'middle', fill?: string, z = LIFT): void {
      view.label(at(x, y, z), cls, text, { anchor, fill });
    },
  };
}
