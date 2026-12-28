// Shared colours, clock and the drawn machine for the trebuchet scenes.
import { axleHeight, type Build, type Frame } from '../../../core/physics/trebuchet';
import type { Readout, Scene } from '../../../core/types';
import type { Vec3, View3d } from '../../../core/view3d';
export { axes, niceMax, stage } from '../../../core/stage3d';

export const COLORS = { ground: '#3f5a3c', wood: '#a16b3b', frame: '#7c5a3a', weight: '#64748b', ball: '#fb923c', rope: '#e2e8f0', arm: '#c084fc', left: '#94a3b8', mark: '#fde047', good: '#4ade80', warn: '#fb923c', bad: '#f87171', cold: '#38bdf8' };
export const GRAPH = { x: 280, y: 66, width: 104, height: 130 };
export const DEG = Math.PI / 180;

export const clamp = (x: number, low = 0, high = 1) => Math.min(high, Math.max(low, x));
export const curve = (points: [number, number][]) => points.map(([x, y], i) => `${i ? 'L' : 'M'} ${x.toFixed(1)} ${y.toFixed(1)}`).join(' ');

/** Frame, arm, weight, sling and ball. `axle` is the ground point under the axle, `scale` is px per metre. */
export function machine(view: View3d, b: Build, f: Frame, axle: Vec3, scale: number, attached: boolean): (p: readonly [number, number]) => Vec3 {
  const height = axleHeight(b) * scale;
  const put = ([x, y]: readonly [number, number], z = 0): Vec3 => [axle[0] + x * scale, axle[1] + height + y * scale, axle[2] + z];
  const foot = Math.max(14, height * 0.45);
  for (const z of [-13, 13]) {
    for (const side of [-1, 1]) view.line([[axle[0] + side * foot, axle[1], axle[2] + z], put([0, 0], z)], COLORS.frame, 4, { bias: z * 3 });
    view.line([[axle[0] - foot, axle[1] + 1, axle[2] + z], [axle[0] + foot, axle[1] + 1, axle[2] + z]], COLORS.frame, 3, { bias: z * 3 });
  }
  if (b.sling > 0) view.box([axle[0] - b.long * Math.SQRT1_2 * scale + (b.sling * scale) / 2, axle[1] + 0.8, axle[2]], [b.sling * scale + 10, 1.6, 9], '#8b7355', { bias: -60 });
  view.line([put([0, 0], -15), put([0, 0], 15)], COLORS.rope, 3, { bias: 40 });
  const middle: [number, number] = [(f.tip[0] + f.end[0]) / 2, (f.tip[1] + f.end[1]) / 2];
  view.box(put(middle), [(b.long + b.short) * scale, 5, 5], COLORS.wood, { turn: Math.atan2(f.tip[1] - f.end[1], f.tip[0] - f.end[0]) });
  const block = 5.2 * Math.cbrt(b.weight / 10);
  if (b.hanger > 0) for (const z of [-4, 4]) view.line([put(f.end, z), put(f.load, z)], COLORS.rope, 1.6, { bias: 8 });
  view.box(put(f.load), [block, block, Math.min(20, block)], COLORS.weight, { bias: 12, turn: b.hanger > 0 ? Math.atan2(f.load[0] - f.end[0], f.end[1] - f.load[1]) : Math.atan2(f.tip[1], f.tip[0]) });
  if (b.sling > 0) view.line([put(f.tip), put(f.ball)], COLORS.rope, 1.4, { bias: 20 });
  if (attached) view.ball(put(f.ball), 2.6 + 1.4 * Math.cbrt(b.ball), COLORS.ball, { bias: 60 });
  return put;
}

/** Clock shared by the scenes: before the first tick the picture shows the state at `preview`; a finished run starts again. */
export function runner<V>(first: V, preview: () => number, end: () => number, draw: (v: V, t: number) => Readout, prepare: (v: V) => void, resetView: () => void, destroy: () => void) {
  let values = first;
  let time = -1;
  const show = () => {
    const t = time < 0 ? preview() : Math.min(time, end());
    return { ...draw(values, t), done: time >= end() };
  };
  prepare(first);
  const scene: Scene<V> = {
    update(next) {
      values = next;
      prepare(values);
      time = -1;
      return show();
    },
    tick(dt) {
      if (time >= end()) time = 0;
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
