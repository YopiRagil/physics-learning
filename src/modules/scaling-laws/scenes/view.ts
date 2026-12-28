// Shared helpers: colours, the frame every scene of this module uses, and a simple four-legged animal.
import type { Readout, Scene } from '../../../core/types';
import type { View3d, Vec3 } from '../../../core/view3d';

export { axes, niceMax, stage } from '../../../core/stage3d';

export const COLORS = { length: '#38bdf8', area: '#fde047', volume: '#fb923c', good: '#4ade80', bad: '#f87171', body: '#a78bfa', bone: '#e2e8f0', ground: '#334155', water: '#1d4ed8', foam: '#bae6fd', grey: '#94a3b8' };
export const GRAPH = { x: 276, y: 66, width: 108, height: 130 };
export const LENGTH = 8; // s, one run
export const clamp = (x: number, low = 0, high = 1) => Math.min(high, Math.max(low, x));
export const wrap = (x: number) => x - Math.floor(x);
/** k-th number of a fixed random-looking sequence, 0..1. */
export const hash = (k: number) => wrap(Math.sin(k * 12.9898 + 4.1) * 43758.5453);
export const curve = (points: [number, number][]) => `M ${points.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join(' L ')}`;
export const span = (from: number, to: number, n = 40) => Array.from({ length: n + 1 }, (_, i) => from + ((to - from) * i) / n);

/** Scene that shows its end state until Mulai is pressed and then runs once from 0 to LENGTH. */
export function runner<V>(start: V, draw: (values: V, t: number) => Readout, resetView: () => void, destroy: () => void): { scene: Scene<V>; redraw: () => void } {
  let v = start;
  let played: number | null = null;
  const show = (): Readout => ({ ...draw(v, played ?? LENGTH), done: played !== null && played >= LENGTH });
  return {
    redraw: () => void show(),
    scene: {
      update(values) {
        v = values;
        played = null;
        return show();
      },
      tick(dt) {
        if (played === null || played >= LENGTH) played = 0;
        played = Math.min(LENGTH, played + dt);
        return show();
      },
      reset() {
        played = null;
        resetView();
        show();
      },
      destroy,
    },
  };
}

/** Animal `size` px long standing at `foot`; `leg` is the leg diameter in px, `step` the walking phase, `sink` 0..1 lets the legs give way. */
export function beast(view: View3d, foot: Vec3, size: number, leg: number, color: string, legColor: string, step = 0, sink = 0): void {
  const [x, y, z] = foot;
  const high = 0.5 * size * (1 - 0.75 * sink);
  for (const [i, [dx, dz]] of ([[-0.33, -0.13], [-0.33, 0.13], [0.33, -0.13], [0.33, 0.13]] as const).entries()) {
    const swing = sink > 0 ? (dx > 0 ? 0.25 : -0.25) * sink * size : 0.09 * size * Math.sin(step + (i === 0 || i === 3 ? 0 : Math.PI));
    const hip: Vec3 = [x + dx * size, y + high, z + dz * size];
    const sole: Vec3 = [x + dx * size + swing, y + leg * 0.4, z + dz * size];
    view.line([hip, sole], legColor, Math.max(1, leg), { bias: dz > 0 ? 3 : -3 });
  }
  view.box([x, y + high + 0.16 * size, z], [0.86 * size, 0.34 * size, 0.36 * size], color);
  view.box([x + 0.53 * size, y + high + 0.36 * size, z], [0.26 * size, 0.24 * size, 0.24 * size], color, { bias: 4 });
  view.ball([x + 0.6 * size, y + high + 0.4 * size, z + 0.12 * size], Math.max(0.8, 0.025 * size), '#0f172a', { bias: 12 });
}
