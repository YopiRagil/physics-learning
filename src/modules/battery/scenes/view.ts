// Shared colours, a wire with moving electrons and a lamp for the battery scenes.
import type { Vec3, View3d } from '../../../core/view3d';

export { axes, niceMax, stage } from '../../../core/stage3d';

export const COLORS = { electron: '#38bdf8', plus: '#f87171', good: '#4ade80', warn: '#fb923c', bad: '#f87171', curve: '#facc15', wire: '#94a3b8', ion: '#fb923c' };

/** Point at a share (0 to 1) of the length of a path. */
export function along(path: Vec3[], share: number): Vec3 {
  const lengths = path.slice(1).map((p, i) => Math.hypot(p[0] - path[i][0], p[1] - path[i][1], p[2] - path[i][2]));
  let rest = Math.min(1, Math.max(0, share)) * lengths.reduce((a, b) => a + b, 0);
  let i = 0;
  while (i < lengths.length - 1 && rest > lengths[i]) {
    rest -= lengths[i];
    i += 1;
  }
  const f = lengths[i] === 0 ? 0 : rest / lengths[i];
  const [a, b] = [path[i], path[i + 1]];
  return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, a[2] + (b[2] - a[2]) * f];
}

/** Wire with `count` electrons; `shift` counts electron spacings moved from the first point to the last. */
export function wire(view: View3d, path: Vec3[], shift: number, count = 10, bias = 0): void {
  view.line(path, COLORS.wire, 2.4, { bias });
  for (let i = 0; i < count; i += 1) view.ball(along(path, ((((i + shift) % count) + count) % count) / count), 3.2, COLORS.electron, { bias: bias + 20 });
}

/** Lamp whose glow follows its power (W). */
export function lamp(view: View3d, at: Vec3, power: number, bias = 0): void {
  const glow = Math.min(1, power / 4) ** 0.5;
  view.ball(at, 14 + 16 * glow, '#facc15', { opacity: 0.08 + 0.3 * glow, bias: bias - 1 });
  view.ball(at, 10, glow > 0.7 ? '#fde047' : glow > 0.35 ? '#ca8a04' : '#713f12', { bias });
}
