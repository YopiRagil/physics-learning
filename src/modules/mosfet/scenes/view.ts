// Shared colours, transistor block, race of two channels and clock for the MOSFET scenes.
import type { Readout, Scene } from '../../../core/types';
import type { Vec3, View3d } from '../../../core/view3d';
export { axes, niceMax, stage } from '../../../core/stage3d';

export const COLORS = { p: '#5b4a6e', n: '#2f6f9f', oxide: '#e2c98a', highk: '#5fb39a', gate: '#94a3b8', metal: '#cbd5e1', electron: '#67e8f9', hole: '#fb923c', channel: '#22d3ee', mark: '#fde047', good: '#4ade80', warn: '#fb923c', bad: '#f87171', plus: '#f87171' };
export const GRAPH = { x: 280, y: 66, width: 104, height: 130 };

export const part = (x: number) => x - Math.floor(x);
export const hash = (n: number) => part(Math.sin(n * 12.9898 + 3.1) * 43758.5453);
export const clamp = (x: number, low = 0, high = 1) => Math.min(high, Math.max(low, x));
export const span = (from: number, to: number, count = 40) => Array.from({ length: count + 1 }, (_, i) => from + ((to - from) * i) / count);
export const curve = (points: [number, number][]) => points.map(([x, y], i) => `${i ? 'L' : 'M'} ${x.toFixed(1)} ${y.toFixed(1)}`).join(' ');

/** Half length of the channel, half depth of the block and its height, px. The top of the silicon is y = 0. */
export const BLOCK = { channel: 42, wide: 98, deep: 28, high: 48, well: 24, oxide: 5, gate: 12 };

/** Silicon block cut open at the front: source (left) and drain (right) of n type in p-type silicon, insulator and gate on top. */
export function transistor(view: View3d): void {
  const { channel, wide, deep, high, well, oxide, gate } = BLOCK;
  const front = deep + 0.4;
  view.box([0, -high / 2, 0], [2 * wide, high, 2 * deep], COLORS.p, { bias: -400 });
  for (const side of [-1, 1]) {
    const [a, b] = [side * channel, side * (wide - 6)];
    view.face([[a, 0, front], [b, 0, front], [b, -well + 5, front], [b - side * 6, -well, front], [a + side * 6, -well, front], [a, -well + 5, front]], COLORS.n, { bias: -200 });
    view.face([[a, 0.3, -deep], [b, 0.3, -deep], [b, 0.3, deep], [a, 0.3, deep]], '#3f86bb', { bias: -200 });
    view.box([side * (channel + 26), 3, 0], [24, 6, 2 * deep - 8], COLORS.metal, { bias: -50 });
  }
  view.box([0, oxide / 2, 0], [2 * channel, oxide, 2 * deep], COLORS.oxide, { bias: -60 });
  view.box([0, oxide + gate / 2, 0], [2 * channel, gate, 2 * deep], COLORS.gate, { bias: -40 });
}

/** Point on the cut front of the block. */
export const cut = (x: number, y: number): Vec3 => [x, y, BLOCK.deep + 1.5];

/** Two channels next to each other: the back one has length L, the front one L/2. One electron at a time runs in each;
 *  `first` and `second` are the numbers of finished trips including the part under way. */
export function race(view: View3d, first: number, second: number, names: [string, string], open = true): void {
  const lane = (y: number, z: number, long: number, trips: number, name: string) => {
    const [x0, x1] = [-88, -88 + 22 + long + 22];
    const mid = (x0 + x1) / 2;
    view.box([mid, y - 7, z], [x1 - x0, 14, 34], COLORS.p, { bias: -300 });
    view.box([x0 + 11, y + 1.5, z], [22, 3, 34], COLORS.n, { bias: -200 });
    view.box([x1 - 11, y + 1.5, z], [22, 3, 34], COLORS.n, { bias: -200 });
    view.face([[x0 + 22, y + 0.4, z - 17], [x1 - 22, y + 0.4, z - 17], [x1 - 22, y + 0.4, z + 17], [x0 + 22, y + 0.4, z + 17]], open ? '#1c8fa5' : '#3b3249', { bias: -150 });
    view.box([mid, y + 25, z], [long, 6, 34], COLORS.gate, { opacity: 0.45, bias: 150 });
    const run = open ? part(trips) : 0;
    view.ball([x0 + 22 + long * run, y + 8, z], 6, COLORS.electron, { bias: 100 });
    view.label([mid, y - 14, z + 17], 'k-text', name, { dy: 14 });
    view.label([x1, y + 8, z], 'k-strong', open ? `tiba ${Math.floor(trips + 1e-6)}` : 'tertutup', { dx: 6, anchor: 'start' });
  };
  lane(40, -30, 112, first, names[0]);
  lane(-32, 30, 56, second, names[1]);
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
