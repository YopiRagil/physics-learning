// Shared colours and drawings for these scenes. A positive angle about the vertical axis is counter-clockwise seen from above.
import { shade, type Vec3, type View3d } from '../../../core/view3d';

export { axes, niceMax, stage } from '../../../core/stage3d';

export const COLORS = { body: '#475569', left: '#38bdf8', right: '#fb923c', lift: '#4ade80', weight: '#f87171', air: '#bae6fd', battery: '#facc15', ground: '#3f6212', torque: '#c084fc', good: '#4ade80', warn: '#fb923c', muted: '#94a3b8', hull: '#e11d48' };
export const GRAPH = { x: 276, y: 66, width: 108, height: 130 };

/** Repeatable scatter between 0 and 1 for particle `i`. */
export const scatter = (i: number, series: number) => {
  const x = Math.sin(i * 12.9898 + series * 78.233) * 43758.5453;
  return x - Math.floor(x);
};

/** Point at `angle` and `r` around the vertical axis. */
export const round = (angle: number, r: number, y = 0): Vec3 => [r * Math.cos(angle), y, -r * Math.sin(angle)];

/** Local point (nose toward +x) with the nose lowered by `tilt`, turned by `heading` and moved to `at`. */
export function placer(at: Vec3, heading: number, tilt = 0): (p: Vec3) => Vec3 {
  const [c, s, ct, st] = [Math.cos(heading), Math.sin(heading), Math.cos(tilt), Math.sin(tilt)];
  return ([x, y, z]) => {
    const [x1, y1] = [x * ct + y * st, -x * st + y * ct];
    return [at[0] + x1 * c + z * s, at[1] + y1, at[2] - x1 * s + z * c];
  };
}

/** Part of a circle with an arrow head at its end, given by local points. */
export function arc(view: View3d, point: (angle: number) => Vec3, from: number, to: number, color: string, width: number, bias: number): void {
  const count = 16;
  const path = Array.from({ length: count + 1 }, (_, i) => point(from + ((to - from) * i) / count));
  view.line(path.slice(0, -2), color, width, { bias });
  view.arrow(path[count - 4], path[count], color, width * 1.6, { bias: bias + 1 });
}

/** Spinning rotor: see-through disc, two blades and an arrow for its direction (+1 is counter-clockwise from above). */
export function rotor(view: View3d, put: (p: Vec3) => Vec3, centre: Vec3, radius: number, angle: number, way: 1 | -1, color: string, bias: number, direction = true): void {
  const on = (a: number, r: number): Vec3 => { const [x, , z] = round(a, r); return put([centre[0] + x, centre[1], centre[2] + z]); };
  const rim = Array.from({ length: 28 }, (_, i) => on((i * Math.PI) / 14, radius));
  view.face(rim, color, { opacity: 0.2, bias });
  view.line([...rim, rim[0]], color, 0.9, { opacity: 0.8, bias: bias + 1 });
  view.line([on(angle, radius), on(angle + Math.PI, radius)], '#e2e8f0', 2.2, { bias: bias + 2 });
  view.ball(on(0, 0), 2, '#e2e8f0', { bias: bias + 3 });
  if (direction) arc(view, (a) => on(a, radius * 0.72), way > 0 ? 0.5 : 2.6, way > 0 ? 2.6 : 0.5, color, 2, bias + 4);
}

/** Rotor places of the quadcopter as [angle, turning direction]; neighbours turn opposite ways. */
export const ROTORS: [number, 1 | -1][] = [[Math.PI / 4, 1], [(3 * Math.PI) / 4, -1], [(5 * Math.PI) / 4, 1], [(7 * Math.PI) / 4, -1]];

/** Quadcopter with arms of `arm` px. `battery` is the size of the battery box. Returns the placed rotor centres. */
export function quad(view: View3d, put: (p: Vec3) => Vec3, arm: number, radius: number, angle: number, battery: Vec3): void {
  for (const [a, way] of ROTORS) {
    const [x, , z] = round(a, arm);
    view.line([put([0, 0, 0]), put([x, 1, z])], COLORS.body, 4.5, { bias: 10 });
    view.line([put([x, 0, z]), put([x, 6, z])], '#94a3b8', 4, { bias: 12 });
    rotor(view, put, [x, 7, z], radius, angle * way + a, way, way > 0 ? COLORS.left : COLORS.right, 20);
  }
  solid(view, put, [[-10, -4], [10, -4], [13, 1], [9, 5], [-10, 5]], 7, '#64748b', 14);
  const [w, h, d] = battery;
  solid(view, put, [[-w / 2, -4 - h], [w / 2, -4 - h], [w / 2, -4], [-w / 2, -4]], d / 2, COLORS.battery, 13);
  view.ball(put([13, -1, 0]), 2.6, '#f8fafc', { bias: 24 });
}

/** Convex side view (x, y; counter-clockwise) with half width `half`, placed by `put`; hidden sides are left out. */
export function solid(view: View3d, put: (p: Vec3) => Vec3, side: [number, number][], half: number, color: string, bias: number): void {
  const face = (corners: Vec3[], light: number) => {
    const placed = corners.map(put);
    const [a, b, c] = placed.map(view.at);
    if ((b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x) < 0) view.face(placed, shade(color, light), { bias });
  };
  face(side.map(([x, y]): Vec3 => [x, y, half]), 0.85);
  face([...side].reverse().map(([x, y]): Vec3 => [x, y, -half]), 0.85);
  side.forEach(([x0, y0], i) => {
    const [x1, y1] = side[(i + 1) % side.length];
    const up = (x0 - x1) / Math.hypot(x1 - x0, y1 - y0);
    face([[x0, y0, half], [x0, y0, -half], [x1, y1, -half], [x1, y1, half]], 0.75 + 0.35 * up);
  });
}
