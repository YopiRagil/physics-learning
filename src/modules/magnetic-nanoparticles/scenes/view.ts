// Shared colours, clock, time text and drawn shapes for the magnetic nanoparticle scenes.
import { YEAR } from '../../../core/physics/magnetic-nanoparticles';
import { formatNumber, formatSci } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { shade, type Camera, type Vec3, type View3d } from '../../../core/view3d';
export { axes, niceMax, stage } from '../../../core/stage3d';

export const COLORS = { base: '#334155', fluid: '#64748b', grain: '#94a3b8', arrow: '#fde047', field: '#38bdf8', north: '#ef4444', south: '#3b82f6', oil: '#fcd34d', good: '#4ade80', warn: '#fb923c', bad: '#f87171' };
export const GRAPH = { x: 280, y: 66, width: 104, height: 130 };

export const part = (x: number) => x - Math.floor(x);
export const hash = (n: number) => part(Math.sin(n * 12.9898 + 3.1) * 43758.5453);
export const clamp = (x: number, low = 0, high = 1) => Math.min(high, Math.max(low, x));
export const span = (from: number, to: number, count = 40) => Array.from({ length: count + 1 }, (_, i) => from + ((to - from) * i) / count);
export const curve = (points: [number, number][]) => points.map(([x, y], i) => `${i ? 'L' : 'M'} ${x.toFixed(1)} ${y.toFixed(1)}`).join(' ');

/** A time given by its base-10 logarithm in seconds, with a unit that keeps the number readable. */
export function lasting(log: number): string {
  const s = 10 ** log;
  const digits = (x: number) => formatNumber(x, x < 10 ? 1 : 0);
  if (s < 1e-6) return `${digits(s * 1e9)} ns`;
  if (s < 1e-3) return `${digits(s * 1e6)} µs`;
  if (s < 1) return `${digits(s * 1e3)} ms`;
  if (s < 100.5) return `${digits(s)} detik`;
  if (s < 5400) return `${digits(s / 60)} menit`;
  if (s < 2 * 86400) return `${digits(s / 3600)} jam`;
  if (s < YEAR) return `${digits(s / 86400)} hari`;
  if (s < 1e4 * YEAR) return `${digits(s / YEAR)} tahun`;
  return `${formatSci(s / YEAR, 1)} tahun`;
}

/** Points of a triangular lattice inside a shape. */
export function lattice(spacing: number, halfX: number, halfZ: number, inside: (x: number, z: number) => boolean): [number, number][] {
  const points: [number, number][] = [];
  const row = (spacing * Math.sqrt(3)) / 2;
  for (let j = -Math.floor(halfZ / row); j * row <= halfZ; j += 1) {
    for (let i = -Math.ceil(halfX / spacing) - 1; i * spacing <= halfX + spacing; i += 1) {
      const x = (i + (j % 2 ? 0.5 : 0)) * spacing;
      if (inside(x, j * row)) points.push([x, j * row]);
    }
  }
  return points;
}

/** A pointed bump: two triangles that always face the camera, one lit and one dark. */
export function spike(view: View3d, camera: Camera, foot: Vec3, radius: number, height: number, color: string): void {
  const [x, y, z] = foot;
  const [dx, dz] = [radius * Math.cos(camera.yaw), radius * Math.sin(camera.yaw)];
  const front: Vec3 = [x - radius * 0.5 * Math.sin(camera.yaw), y, z + radius * 0.5 * Math.cos(camera.yaw)];
  const top: Vec3 = [x, y + height, z];
  view.face([[x - dx, y, z - dz], front, top], shade(color, 1.35), { bias: 60 });
  view.face([front, [x + dx, y, z + dz], top], shade(color, 0.55), { bias: 60 });
}

/** Clock shared by the scenes: before the first tick the picture shows the state at `preview(values)` seconds. */
export function runner<V>(first: V, preview: (v: V) => number, draw: (v: V, t: number) => Readout, resetView: () => void, destroy: () => void) {
  let values = first;
  let time = -1;
  const show = () => draw(values, time < 0 ? preview(values) : time);
  const scene: Scene<V> = {
    update(next) {
      values = next;
      time = -1;
      return show();
    },
    tick(dt) {
      time = Math.max(0, time) + dt;
      return show();
    },
    reset() {
      time = -1;
      resetView();
      show();
    },
    destroy,
  };
  return { scene, redraw: show };
}
