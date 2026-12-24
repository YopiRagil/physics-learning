// Shared by the scenes: colours, a turning star with visible meridians, a light cone, graph axes with free ranges, and time text.
import { formatNumber } from '../../../core/format';
import type { createKit } from '../../../core/scene-kit';
import type { Camera, Vec3, View3d } from '../../../core/view3d';

export { stage } from '../../../core/stage3d';

export const COLORS = { star: '#6d8fd6', beam: '#fde047', earth: '#38bdf8', path: '#4ade80', field: '#c084fc', good: '#4ade80', warn: '#fb923c', need: '#fb923c', pull: '#38bdf8', stone: '#f8fafc', grid: '#cbd5e1' };
export const GRAPH = { x: 276, y: 66, width: 108, height: 130 };

/** Vector at `polar` rad from the spin axis (y) and `turn` rad round it, counter-clockwise from above. */
export const direction = (polar: number, turn: number, r = 1): Vec3 => [r * Math.sin(polar) * Math.cos(turn), r * Math.cos(polar), -r * Math.sin(polar) * Math.sin(turn)];
const inFront = (camera: Camera, [x, y, z]: Vec3) => (z * Math.cos(camera.yaw) - x * Math.sin(camera.yaw)) * Math.cos(camera.pitch) + y * Math.sin(camera.pitch) >= 0;

/** Ball at the origin turned by `turn` rad; its meridians and one bright patch show the turning. */
export function star(view: View3d, camera: Camera, radius: number, turn: number, color = COLORS.star): void {
  const [cy, sy, cp, sp] = [Math.cos(camera.yaw), Math.sin(camera.yaw), Math.cos(camera.pitch), Math.sin(camera.pitch)];
  const disc = (right: number, up: number, r: number, opacity: number, bias: number, fill: string) =>
    view.face(Array.from({ length: 40 }, (_, i): Vec3 => {
      const [a, b] = [right + r * Math.cos((i * Math.PI) / 20), up + r * Math.sin((i * Math.PI) / 20)];
      return [a * cy + b * sy * sp, b * cp, a * sy - b * cy * sp];
    }), fill, { bias, opacity, stroke: 'none' });
  disc(0, 0, radius, 1, 0, '#2b3f70');
  disc(-radius * 0.07, radius * 0.08, radius * 0.88, 0.7, 0.1, color);
  disc(-radius * 0.2, radius * 0.24, radius * 0.5, 0.35, 0.2, '#dbeafe');
  const strip = (points: Vec3[], width: number, fill: string) => {
    let run: Vec3[] = [];
    for (const p of [...points, null]) {
      if (p && inFront(camera, p)) run.push(p);
      else {
        // bias cancels the depth of the strip so that it stays just above the ball
        if (run.length > 1) view.line(run, fill, width, { bias: 0.4 - run.reduce((sum, q) => sum + view.at(q).depth, 0) / run.length, opacity: 0.8 });
        run = [];
      }
    }
  };
  for (let k = 0; k < 6; k += 1) strip(Array.from({ length: 13 }, (_, i) => direction((i / 12) * Math.PI, turn + (k * Math.PI) / 3, radius)), k ? 0.8 : 2.6, k ? COLORS.grid : COLORS.warn);
  strip(Array.from({ length: 37 }, (_, i) => direction(Math.PI / 2, (i / 18) * Math.PI, radius)), 0.7, COLORS.grid);
}

export function axis(view: View3d, reach: number): void {
  view.line([[0, -reach, 0], [0, reach, 0]], '#94a3b8', 1, { dash: '4 3', bias: -5 });
}

/** Cone of light from the origin along (polar, turn) with half width `half` rad. */
export function cone(view: View3d, polar: number, turn: number, half: number, length: number, start: number, opacity: number): void {
  const main = direction(polar, turn);
  const side = direction(polar + Math.PI / 2, turn);
  const other: Vec3 = [main[1] * side[2] - main[2] * side[1], main[2] * side[0] - main[0] * side[2], main[0] * side[1] - main[1] * side[0]];
  const rim = (r: number, a: number): Vec3 => [0, 1, 2].map((i) => r * (main[i] * Math.cos(half) + Math.sin(half) * (side[i] * Math.cos(a) + other[i] * Math.sin(a)))) as unknown as Vec3;
  for (let i = 0; i < 10; i += 1) {
    const [a, b] = [(i / 5) * Math.PI, ((i + 1) / 5) * Math.PI];
    view.face([rim(start, a), rim(length, a), rim(length, b), rim(start, b)], COLORS.beam, { opacity, stroke: 'none' });
  }
}

type Mark = [number, string];
/** Axes with free ranges and named marks; `log` uses a logarithmic scale on both axes. */
export function frame(kit: ReturnType<typeof createKit>, x: [number, number], y: [number, number], xMarks: Mark[], yMarks: Mark[], xName: string, yName: string, log = false) {
  const g = GRAPH;
  const f = log ? Math.log10 : (n: number) => n;
  const X = (value: number) => g.x + ((f(value) - f(x[0])) / (f(x[1]) - f(x[0]))) * g.width;
  const Y = (value: number) => g.y + g.height * (1 - (f(value) - f(y[0])) / (f(y[1]) - f(y[0])));
  kit.path(`M ${g.x} ${g.y} V ${g.y + g.height} H ${g.x + g.width}`, 'var(--c-stage-muted)', 1);
  kit.text(g.x - 20, g.y - 12, yName, 'k-muted');
  for (const [value, name] of yMarks) kit.text(g.x - 5, Y(value) + 3.5, name, 'k-muted', 'end');
  for (const [value, name] of xMarks) kit.text(X(value), g.y + g.height + 14, name, 'k-muted', 'middle');
  kit.text(g.x + g.width / 2, g.y + g.height + 28, xName, 'k-muted', 'middle');
  return { X, Y };
}
export const curve = (points: [number, number][]) => `M ${points.map(([a, b]) => `${a.toFixed(1)} ${b.toFixed(1)}`).join(' L ')}`;

const three = (value: number) => formatNumber(value, value >= 99.95 ? 0 : value >= 9.995 ? 1 : 2);
/** Time with a fitting unit, three significant digits. */
export function duration(seconds: number): string {
  if (seconds < 1e-3) return `${three(seconds * 1e6)} µs`;
  if (seconds < 1) return `${three(seconds * 1e3)} ms`;
  if (seconds < 120) return `${three(seconds)} s`;
  return `${three(seconds / 60)} menit`;
}
