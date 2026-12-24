// Shared by the scenes: colours and a globe whose far side is drawn faintly.
import { place, type Vector } from '../../../core/physics/curved-spacetime';
import type { Camera, Vec3, View3d } from '../../../core/view3d';

export { axes, niceMax, stage } from '../../../core/stage3d';

export const COLORS = { first: '#fb923c', second: '#38bdf8', path: '#4ade80', light: '#fde047', sea: '#1e3a5f', grid: '#64748b', arrow: '#f472b6', good: '#4ade80', warn: '#fb923c', wall: '#475569', earth: '#4d7c0f' };

export const RADIUS = 86;
export const lift = (p: Vector, r = RADIUS): Vec3 => [p[0] * r, p[1] * r, p[2] * r];

export const inFront = (camera: Camera, [x, y, z]: Vec3) => (z * Math.cos(camera.yaw) - x * Math.sin(camera.yaw)) * Math.cos(camera.pitch) + y * Math.sin(camera.pitch) >= 0;

/** Path on the globe: solid where it faces the viewer, faint and dashed behind. */
export function onGlobe(view: View3d, camera: Camera, points: Vector[], color: string, width: number, bias = 300): void {
  let run: Vec3[] = [];
  let front = true;
  const flush = () => {
    if (run.length > 1) view.line(run, color, front ? width : width * 0.6, front ? { bias } : { opacity: 0.35, dash: '3 3', bias: bias - 200 });
  };
  for (const point of points) {
    const p = lift(point);
    const now = inFront(camera, p);
    if (run.length && now !== front) {
      run.push(p);
      flush();
      run = [];
    }
    front = now;
    run.push(p);
  }
  flush();
}

const steps = (from: number, to: number, parts: number) => Array.from({ length: parts + 1 }, (_, i) => from + ((to - from) * i) / parts);
export const parallel = (latitude: number, from: number, to: number, parts = 48): Vector[] => steps(from, to, parts).map((l) => place(latitude, l));
export const meridian = (longitude: number, from: number, to: number, parts = 24): Vector[] => steps(from, to, parts).map((l) => place(l, longitude));

export function globe(view: View3d, camera: Camera): void {
  // discs that always face the viewer, lighter toward the upper left
  const [cy, sy, cp, sp] = [Math.cos(camera.yaw), Math.sin(camera.yaw), Math.cos(camera.pitch), Math.sin(camera.pitch)];
  const disc = (right: number, up: number, r: number, color: string, bias: number) =>
    view.face(Array.from({ length: 60 }, (_, i): Vec3 => {
      const [a, b] = [right + r * Math.cos((i * Math.PI) / 30), up + r * Math.sin((i * Math.PI) / 30)];
      return [a * cy + b * sy * sp, b * cp, a * sy - b * cy * sp];
    }), color, { bias, stroke: 'none' });
  disc(0, 0, RADIUS, '#172f50', -2000);
  disc(-7, 8, RADIUS * 0.87, COLORS.sea, -1990);
  disc(-16, 18, RADIUS * 0.6, '#254771', -1980);
  for (const latitude of [-60, -30, 0, 30, 60]) onGlobe(view, camera, parallel(latitude, 0, 360), latitude ? COLORS.grid : '#94a3b8', latitude ? 0.6 : 1.2, 100);
  for (let l = 0; l < 360; l += 30) onGlobe(view, camera, meridian(l, -90, 90), COLORS.grid, 0.6, 100);
}
