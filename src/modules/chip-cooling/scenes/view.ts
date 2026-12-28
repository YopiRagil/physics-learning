// Shared colours, clock and solid parts for the processor cooling scenes: chip, finned cooler, fan, air and a cut-open tube.
import type { Readout, Scene } from '../../../core/types';
import { shade, type Vec3, type View3d } from '../../../core/view3d';
export { axes, niceMax, stage } from '../../../core/stage3d';

export const COLORS = { hot: '#fb923c', cold: '#38bdf8', good: '#4ade80', calm: '#cbd5e1', warn: '#f87171', mark: '#fde047', board: '#14532d', gap: '#c084fc', metal: '#cbd5e1' };
export const GRAPH = { x: 280, y: 66, width: 104, height: 130 };

export const part = (x: number) => x - Math.floor(x);
export const hash = (n: number) => part(Math.sin(n * 12.9898 + 3.1) * 43758.5453);
export const clamp = (x: number, low = 0, high = 1) => Math.min(high, Math.max(low, x));
export const span = (from: number, to: number, count = 40) => Array.from({ length: count + 1 }, (_, i) => from + ((to - from) * i) / count);
export const curve = (points: [number, number][]) => points.map(([x, y], i) => `${i ? 'L' : 'M'} ${x.toFixed(1)} ${y.toFixed(1)}`).join(' ');

const STOPS = [[56, 130, 220], [150, 120, 160], [251, 146, 60], [239, 68, 68]];
/** Colour of a temperature: 20 °C is blue, 100 °C and above is red. */
export function heat(celsius: number): string {
  const u = clamp((celsius - 20) / 80) * 3;
  const i = Math.min(2, Math.floor(u));
  return `#${STOPS[i].map((c, k) => Math.round(c + (STOPS[i + 1][k] - c) * (u - i)).toString(16).padStart(2, '0')).join('')}`;
}

export function board(view: View3d): void {
  view.box([0, -4, 0], [150, 6, 130], COLORS.board, { bias: -900 });
}

export const MM = 1.15; // px per mm
export const WIDE = 90 * MM; // base plate, px

/** Plate fins standing on `foot`, `high` px long; `colorAt(u)` gives the colour from foot (0) to tip (1). */
export function fins(view: View3d, foot: number, high: number, colorAt: (u: number) => string, count = 8, parts = 6): void {
  for (let i = 0; i < count; i += 1) {
    const z = -WIDE / 2 + 2 + ((WIDE - 4) * i) / (count - 1);
    for (let j = 0; j < parts; j += 1) view.box([0, foot + (high * (j + 0.5)) / parts, z], [WIDE, high / parts, 2.2], colorAt((j + 0.5) / parts), { bias: i * 14 + j * 0.1 });
  }
}

/** Fan in an upright plane x = constant. */
export function fan(view: View3d, x: number, y: number, radius: number, turn: number, bias: number): void {
  const at = (a: number, r: number): Vec3 => [x, y + r * Math.cos(a), r * Math.sin(a)];
  view.line(span(0, 2 * Math.PI, 28).map((a) => at(a, radius)), COLORS.metal, 3, { bias });
  for (let i = 0; i < 5; i += 1) {
    const a = turn + (i * 2 * Math.PI) / 5;
    view.face([at(a, 3), at(a - 0.1, radius * 0.9), at(a + 0.55, radius * 0.9)], '#7dd3fc', { bias: bias + 1, opacity: 0.85 });
  }
  view.ball(at(0, 0), 4, COLORS.metal, { bias: bias + 2 });
}

/** Air between the fins: carried along by the fan, or rising slowly by itself. It turns warm (to `warm` °C) on the way. */
export function air(view: View3d, foot: number, high: number, blown: boolean, pace: number, time: number, room: number, warm: number, count = 26): void {
  for (let i = 0; i < count; i += 1) {
    const u = part(hash(i) + time * pace * (0.8 + 0.4 * hash(i + 40)));
    const z = (hash(i + 90) - 0.5) * WIDE;
    const up = foot + high * hash(i + 20);
    const p: Vec3 = blown ? [-WIDE * 0.62 + u * WIDE * 1.35, up, z] : [(hash(i + 60) - 0.5) * WIDE, foot + u * (high + 48), z];
    view.ball(p, 2.2, heat(room + (warm - room) * clamp(blown ? u * 1.2 : u * 1.6)), { bias: 60, opacity: 0.9 });
  }
}

/** Half of a round tube from a to b in the plane z = 0. */
export function tube(view: View3d, a: Vec3, b: Vec3, radius: number, color: string, side: 'near' | 'far', bias: number, opacity?: number): void {
  const long = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
  const [ax, ay] = [(b[0] - a[0]) / long, (b[1] - a[1]) / long];
  const rim = (p: Vec3, t: number, r = radius): Vec3 => [p[0] - ay * r * Math.cos(t), p[1] + ax * r * Math.cos(t), p[2] + r * Math.sin(t)];
  const origin = view.at([0, 0, 0]).depth;
  for (let i = 0; i < 16; i += 1) {
    const [t0, t1] = [(Math.PI * i) / 8, (Math.PI * (i + 1)) / 8];
    const toward = view.at(rim([0, 0, 0], (t0 + t1) / 2, 1)).depth - origin;
    if (toward > 0 !== (side === 'near')) continue;
    view.face([rim(a, t0), rim(b, t0), rim(b, t1), rim(a, t1)], shade(color, side === 'far' ? 0.55 : 0.5 + 0.45 * toward), { bias, opacity });
  }
}

/** Clock shared by the scenes: before the first tick the picture shows the state at `preview` seconds. */
export function runner<V>(first: V, preview: number, draw: (v: V, t: number) => Readout, resetView: () => void, destroy: () => void) {
  let values = first;
  let time = -1;
  const show = () => draw(values, time < 0 ? preview : time);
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
