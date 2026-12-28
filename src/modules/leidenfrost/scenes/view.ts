// Shared colours, drop drawing and log axes for the Leidenfrost scenes.
import type { createKit } from '../../../core/scene-kit';
import { formatNumber } from '../../../core/format';
import type { Vec3, View3d } from '../../../core/view3d';
import type { Shape } from '../../../core/physics/leidenfrost';
export { axes, niceMax, stage, type Box } from '../../../core/stage3d';

export const COLORS = { water: '#38bdf8', steam: '#e0f2fe', metal: '#94a3b8', dark: '#475569', heat: '#fb923c', good: '#4ade80', warn: '#fb923c', hot: '#f87171', mark: '#fde047', other: '#c084fc' };

export const part = (x: number) => x - Math.floor(x);
export const hash = (n: number) => part(Math.sin(n * 12.9898 + 3.1) * 43758.5453);

export function disc(view: View3d, [x, y, z]: Vec3, rx: number, color: string, options: { opacity?: number; bias?: number; stroke?: string; rz?: number } = {}): void {
  view.face(Array.from({ length: 26 }, (_, i): Vec3 => [x + rx * Math.cos((i * Math.PI) / 13), y, z + (options.rz ?? rx) * Math.sin((i * Math.PI) / 13)]), color, options);
}

/** Round body from its outline [radius, depth below the top], standing on `foot`; `pulse` stretches it one way and squeezes it the other. */
export function drop(view: View3d, foot: Vec3, outline: Shape['outline'], scale: number, { pulse = 0, bias = 0 } = {}): void {
  const height = outline[outline.length - 1][1];
  const levels = 22;
  for (let k = 0; k <= levels; k += 1) {
    const depth = height * (1 - k / levels);
    const i = Math.max(1, outline.findIndex(([, z]) => z >= depth - 1e-12));
    const [[r0, z0], [r1, z1]] = [outline[i - 1], outline[i]];
    const r = z1 > z0 ? r0 + ((r1 - r0) * (depth - z0)) / (z1 - z0) : r1;
    const tone = Math.round(150 + (70 * k) / levels);
    disc(view, [foot[0], foot[1] + (height - depth) * scale, foot[2]], r * scale * (1 + pulse), `rgb(${Math.round(20 + 75 * (k / levels))},${tone},${Math.min(255, tone + 45)})`, { rz: r * scale * (1 - pulse), bias: bias + k * 0.01 });
  }
}

/** Puff of steam number k rising from [x, y, z]; `u` runs from 0 to 1 over its life. */
export function puff(view: View3d, [x, y, z]: Vec3, k: number, u: number, height: number, size: number, bias = 0): void {
  view.ball([x + (hash(k) - 0.5) * 24 * u, y + height * u, z + (hash(k + 50) - 0.5) * 16 * u], size * (0.5 + u), COLORS.steam, { opacity: 0.35 * (1 - u), bias });
}

export interface LogRange { from: number; to: number; marks: number[] }
/** Axes with a logarithmic y axis; the x axis is logarithmic too when `xLog` is set. */
export function logAxes(kit: ReturnType<typeof createKit>, box: { x: number; y: number; width: number; height: number }, xr: LogRange, yr: LogRange, xName: string, yName: string, xLog = false) {
  const along = (r: LogRange, v: number, log: boolean) => (log ? Math.log(v / r.from) / Math.log(r.to / r.from) : (v - r.from) / (r.to - r.from));
  const X = (v: number) => box.x + along(xr, v, xLog) * box.width;
  const Y = (v: number) => box.y + (1 - along(yr, v, true)) * box.height;
  kit.path(`M ${box.x} ${box.y} V ${box.y + box.height} H ${box.x + box.width}`, 'var(--c-stage-muted)', 1);
  kit.text(box.x - 20, box.y - 12, yName, 'k-muted');
  for (const m of yr.marks) kit.text(box.x - 5, Y(m) + 3.5, formatNumber(m, 1), 'k-muted', 'end');
  for (const m of xr.marks) kit.text(X(m), box.y + box.height + 14, formatNumber(m, 0), 'k-muted', 'middle');
  kit.text(box.x + box.width / 2, box.y + box.height + 28, xName, 'k-muted', 'middle');
  return { X, Y };
}

export const pathOf = (points: [number, number][]) => `M ${points.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join(' L ')}`;

/** Time in seconds or minutes. */
export function span(seconds: number): string {
  return seconds >= 100 ? `${formatNumber(seconds / 60, 1)} menit` : `${formatNumber(seconds, seconds < 9.95 ? 1 : 0)} detik`;
}
