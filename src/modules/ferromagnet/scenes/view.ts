// Shared colours, the coil and the bar with its magnetic domains for the ferromagnet scenes.
import type { Vec3, View3d } from '../../../core/view3d';

export { axes, niceMax, stage } from '../../../core/stage3d';

export const COLORS = { north: '#ef4444', south: '#3b82f6', coil: '#f59e0b', curve: '#facc15', good: '#4ade80', warn: '#fb923c', bad: '#f87171', field: '#60a5fa' };

const NX = 7;
const NY = 3;
const NZ = 2;
export const HALF = 74; // half length of the bar, px

/** Fixed random-looking order in which the domains turn over, 0 to 1. */
const order = (i: number) => (i * 0.6180339 + 0.31) % 1;

/** Bar of domains; `m` from -1 to 1 decides how many arrows point along the bar. */
export function domainBar(view: View3d, m: number, tint: string): void {
  view.box([0, 0, 0], [2 * HALF, 48, 34], tint, { opacity: 0.35, bias: -100 });
  const share = (1 + m) / 2;
  let i = 0;
  for (let a = 0; a < NX; a += 1) {
    for (let b = 0; b < NY; b += 1) {
      for (let c = 0; c < NZ; c += 1) {
        const behind = Math.min(1, Math.max(0, (order(i) - share) / 0.16 + 0.5)); // 0: along the bar, 1: opposite
        const angle = Math.PI * behind * (i % 2 === 0 ? 1 : -1);
        const mid: Vec3 = [(a - (NX - 1) / 2) * 20.5, (b - (NY - 1) / 2) * 15.5, (c - 0.5) * 16];
        const d: Vec3 = [8 * Math.cos(angle), 5.5 * Math.sin(angle), 0];
        view.arrow([mid[0] - d[0], mid[1] - d[1], mid[2]], [mid[0] + d[0], mid[1] + d[1], mid[2]], behind < 0.5 ? COLORS.north : COLORS.south, 2.6, { bias: 10 });
        i += 1;
      }
    }
  }
}

/** Coil around the bar; brighter with more current. */
export function coil(view: View3d, strength: number): void {
  for (let k = -3; k <= 3; k += 1) {
    const ring = (from: number, to: number): Vec3[] => Array.from({ length: 17 }, (_, i) => {
      const a = from + ((to - from) * i) / 16;
      return [k * 20.5 + 10, 36 * Math.sin(a), 30 * Math.cos(a)];
    });
    const opacity = 0.35 + 0.65 * Math.min(1, Math.abs(strength));
    view.line(ring(-Math.PI / 2, Math.PI / 2), COLORS.coil, 2.2, { opacity, bias: 60 });
    view.line(ring(Math.PI / 2, 1.5 * Math.PI), COLORS.coil, 2.2, { opacity: opacity * 0.6, bias: -160 });
  }
}
