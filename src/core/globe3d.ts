// Balls with real light and shadow for the 3D view: a sphere lit from a direction in space (or by a lamp beside the viewer), lines on
// its surface, and lines around it that pass behind and in front of it. The same file is used in the gravity, solar-system, tides and
// hohmann modules.
import { shade, type Camera, type Vec3, type View3d } from './view3d';

/** World direction of the light; 'lamp': beside the viewer, for a plain solid ball; 'glow': the ball shines by itself. */
export type Light = Vec3 | 'lamp' | 'glow';

const dot = (a: Vec3, b: Vec3): number => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const mix = (a: Vec3, ka: number, b: Vec3, kb: number): Vec3 => [a[0] * ka + b[0] * kb, a[1] * ka + b[1] * kb, a[2] * ka + b[2] * kb];
const cross = (a: Vec3, b: Vec3): Vec3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const on = (center: Vec3, radius: number, n: Vec3): Vec3 => mix(center, 1, n, radius);

/** Unit vectors of the screen in the world: to the right, up, and toward the viewer. */
export function screenAxes({ yaw, pitch }: Camera): { right: Vec3; up: Vec3; toward: Vec3 } {
  const [cy, sy, cp, sp] = [Math.cos(yaw), Math.sin(yaw), Math.cos(pitch), Math.sin(pitch)];
  return { right: [cy, 0, sy], up: [sy * sp, cp, -cy * sp], toward: [-sy * cp, sp, cy * cp] };
}

/** Visible part of the cap n · light >= c (c >= 0) of a unit sphere, as outline directions; empty when it is out of sight. */
function visibleCap({ right, toward }: { right: Vec3; toward: Vec3 }, light: Vec3, c: number): Vec3[] {
  const facing = dot(light, toward);
  const flat = mix(light, 1, toward, -facing);
  const side = Math.hypot(...flat);
  const p: Vec3 = side < 1e-3 ? right : mix(flat, 1 / side, flat, 0);
  const q = cross(toward, p);
  const s = Math.sqrt(1 - c * c);
  const whole = side < 1e-3 || c / side >= 1;
  if (whole && facing <= 0) return [];
  // the edge of the cap is a circle around the light; a1 is at right angles to the light, in its plane with the viewer
  const a1 = whole && side < 1e-3 ? p : mix(toward, 1 / side, light, -facing / side);
  const end = whole ? Math.PI : Math.acos(Math.min(1, Math.max(-1, (-c * facing) / (s * side))));
  const points = Array.from({ length: 25 }, (_, i) => {
    const g = -end + (2 * end * i) / 24;
    return mix(mix(light, c, a1, s * Math.cos(g)), 1, q, s * Math.sin(g));
  });
  if (whole) return points;
  const b = Math.acos(c / side);
  for (let i = 0; i <= 24; i += 1) points.push(mix(p, Math.cos(b - (2 * b * i) / 24), q, Math.sin(b - (2 * b * i) / 24)));
  return points;
}

/** Steps of light over the ball: [n · light from which it starts, brightness]; many small steps look smooth. */
const steps = (count: number, dim: number, bright: number): [number, number][] =>
  Array.from({ length: count }, (_, i) => [Math.sin((i * Math.PI) / (2 * count)), dim + ((bright - dim) * i) / (count - 1)]);
const BANDS = { sun: steps(8, 0.88, 1.04), lamp: steps(9, 0.5, 1.12), glow: steps(5, 0.88, 1.08) };

/** Solid ball; `dark` is the colour of the side the light does not reach. The whole ball has the depth of its centre. */
export function litBall(view: View3d, camera: Camera, center: Vec3, radius: number, light: Light, color: string, dark = shade(color, 0.42), bias = 0): void {
  const axes = screenAxes(camera);
  const { right, up, toward } = axes;
  const middle = view.at(center).depth + bias;
  const patch = (outline: Vec3[], fill: string, order: number) => {
    const points = outline.map((n) => on(center, radius, n));
    const mean = points.reduce((sum, p) => sum + view.at(p).depth, 0) / points.length;
    view.face(points, fill, { bias: middle - mean + order * 0.01 });
  };
  const kind = typeof light === 'string' ? light : 'sun';
  const from = light === 'lamp' ? mix(mix(right, -0.45, up, 0.6), 1, toward, 0.661) : light === 'glow' ? toward : light;
  const limb = Array.from({ length: 48 }, (_, i) => mix(right, Math.cos((i * Math.PI) / 24), up, Math.sin((i * Math.PI) / 24)));
  patch(limb, light === 'glow' ? shade(color, 0.85) : dark, 0);
  BANDS[kind].forEach(([c, factor], i) => {
    const outline = visibleCap(axes, from, c);
    if (outline.length) patch(outline, shade(color, factor), i + 1);
  });
}

/** Line through unit directions on a ball: the near part solid; the far part dashed and faint when `far` is set, else left out. */
export function surfaceLine(view: View3d, camera: Camera, center: Vec3, radius: number, path: Vec3[], color: string, width: number, { far = false, opacity = 1, bias = 0 } = {}): void {
  const { toward } = screenAxes(camera);
  const middle = view.at(center).depth + bias;
  const draw = (part: Vec3[], near: boolean) => {
    if (part.length < 2 || (!near && !far)) return;
    const points = part.map((n) => on(center, radius, n));
    const mean = points.reduce((sum, p) => sum + view.at(p).depth, 0) / points.length;
    view.line(points, color, width, { opacity: near ? opacity : opacity * 0.4, dash: near ? undefined : '3 3', bias: middle - mean + 0.1 });
  };
  let part: Vec3[] = [];
  let near = true;
  for (const n of path) {
    const now = dot(n, toward) >= 0;
    if (part.length && now !== near) {
      draw([...part, n], near);
      part = [];
    }
    near = now;
    part.push(n);
  }
  draw(part, near);
}

/** Circle of latitude (rad) around the unit vector `axis`, as unit directions; it starts at the side of `start`. */
export function parallel(axis: Vec3, latitude: number, start: Vec3 = [1, 0, 0], from = 0, to = 2 * Math.PI): Vec3[] {
  const flat = mix(start, 1, axis, -dot(start, axis));
  const e1 = mix(flat, 1 / Math.hypot(...flat), flat, 0);
  const e2 = cross(axis, e1);
  return Array.from({ length: 49 }, (_, i) => {
    const a = from + ((to - from) * i) / 48;
    return mix(mix(e1, Math.cos(latitude) * Math.cos(a), e2, Math.cos(latitude) * Math.sin(a)), 1, axis, Math.sin(latitude));
  });
}

/** Line around a ball, cut where it passes the depth of the ball's centre, so its far part goes behind the ball. */
export function lineAround(view: View3d, center: Vec3, path: Vec3[], color: string, width: number, options: { dash?: string; opacity?: number } = {}): void {
  const middle = view.at(center).depth;
  let part: Vec3[] = [];
  let near = true;
  for (const p of path) {
    const now = view.at(p).depth >= middle;
    if (part.length && now !== near) {
      view.line([...part, p], color, width, options);
      part = [];
    }
    near = now;
    part.push(p);
  }
  view.line(part, color, width, options);
}
