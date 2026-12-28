// Shared colours and solid parts for the Stirling scenes: tubes in any upright direction, gas balls and a coloured regenerator.
import { shade, type Vec3, type View3d } from '../../../core/view3d';
export { axes, niceMax, stage } from '../../../core/stage3d';

export const COLORS = { hot: '#fb923c', cold: '#38bdf8', metal: '#94a3b8', dark: '#475569', rod: '#e2e8f0', good: '#4ade80', warn: '#f87171', mark: '#fde047', store: '#c084fc' };

export const part = (x: number) => x - Math.floor(x);
export const hash = (n: number) => part(Math.sin(n * 12.9898 + 3.1) * 43758.5453);
export const clamp = (x: number, low = 0, high = 1) => Math.min(high, Math.max(low, x));
export const pathOf = (points: [number, number][]) => `M ${points.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join(' L ')}`;

/** Colour between two "#rrggbb" colours. */
export function mix(a: string, b: string, u: number): string {
  const [p, q] = [a, b].map((hex) => Number.parseInt(hex.slice(1), 16));
  return `#${[16, 8, 0].map((s) => Math.round(((p >> s) & 255) * (1 - u) + ((q >> s) & 255) * u).toString(16).padStart(2, '0')).join('')}`;
}

type Look = { bias?: number; opacity?: number; side?: 'near' | 'far'; ends?: boolean };
/** Round tube around the straight line from a to b, both in a plane z = constant. `side: 'far'` leaves the front open. */
export function tube(view: View3d, a: Vec3, b: Vec3, radius: number, color: string, { bias = 0, opacity, side = 'near', ends = true }: Look = {}): void {
  const long = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
  const [ax, ay] = [(b[0] - a[0]) / long, (b[1] - a[1]) / long];
  const rim = (p: Vec3, t: number, r = radius): Vec3 => [p[0] - ay * r * Math.cos(t), p[1] + ax * r * Math.cos(t), p[2] + r * Math.sin(t)];
  const origin = view.at([0, 0, 0]).depth;
  const parts = 16;
  for (let i = 0; i < parts; i += 1) {
    const [t0, t1] = [(2 * Math.PI * i) / parts, (2 * Math.PI * (i + 1)) / parts];
    const toward = view.at(rim([0, 0, 0], (t0 + t1) / 2, 1)).depth - origin;
    if (toward > 0 !== (side === 'near')) continue;
    view.face([rim(a, t0), rim(b, t0), rim(b, t1), rim(a, t1)], shade(color, side === 'far' ? 0.5 : 0.5 + 0.45 * toward), { bias, opacity });
  }
  if (!ends) return;
  const front = view.at([ax, ay, 0]).depth > origin ? b : a;
  view.face(Array.from({ length: 22 }, (_, i) => rim(front, (i * Math.PI) / 11)), shade(color, 1.1), { bias: bias + 1, opacity });
}

/** Point in the xy plane at `radius` in the direction `angle`, clockwise from straight up. */
export const clock = (radius: number, angle: number, z = 0): Vec3 => [radius * Math.sin(angle), radius * Math.cos(angle), z];
