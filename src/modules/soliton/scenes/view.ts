// Shared colours, texts, graph axes and water lanes for the soliton scenes.
import type { stage } from '../../../core/stage3d';
import type { View3d } from '../../../core/view3d';
export { stage } from '../../../core/stage3d';

export type Kit = ReturnType<typeof stage>['kit'];
export const COLORS = { water: '#38bdf8', weak: '#a78bfa', tall: '#fbbf24', low: '#4ade80', good: '#4ade80', warn: '#fb923c', idle: '#e2e8f0', ground: '#475569' };
export const GRAPH = { x: 284, y: 66, width: 100, height: 126 };
export const LANE = 216; // px, drawn length of a canal
export const clamp = (x: number, low = 0, high = 1) => Math.min(high, Math.max(low, x));

export function texts(kit: Kit, title: string, right: string, line: string, status: string, caption: string, color: string, rightColor = COLORS.tall): void {
  kit.text(12, 18, title, 'k-strong');
  kit.text(388, 18, right, 'k-strong', 'end', rightColor);
  kit.text(12, 34, line, 'k-text');
  kit.text(200, 272, status, 'k-strong', 'middle', color);
  kit.text(200, 288, caption, 'k-muted', 'middle');
}

/** Graph axes between any two limits; marks are [value, text]. */
export function graph(kit: Kit, xs: [number, number], ys: [number, number], xMarks: [number, string][], yMarks: [number, string][], xName: string, yName: string) {
  const { x, y, width, height } = GRAPH;
  const X = (value: number) => x + ((value - xs[0]) / (xs[1] - xs[0])) * width;
  const Y = (value: number) => y + height * (1 - clamp((value - ys[0]) / (ys[1] - ys[0])));
  kit.path(`M ${x} ${y} V ${y + height} H ${x + width}`, 'var(--c-stage-muted)', 1);
  for (const [value, name] of yMarks) kit.text(x - 5, Y(value) + 3.5, name, 'k-muted', 'end');
  for (const [value, name] of xMarks) kit.text(X(value), y + height + 14, name, 'k-muted', 'middle');
  kit.text(388, 54, yName, 'k-muted', 'end');
  kit.text(x + width / 2 - 2, y + height + 28, xName, 'k-muted', 'middle');
  const curve = (points: [number, number][]) => points.map(([a, b], i) => `${i ? 'L' : 'M'} ${X(a).toFixed(1)} ${Y(b).toFixed(1)}`).join(' ');
  return { X, Y, curve };
}
export const legend = (kit: Kit, row: 0 | 1, text: string, color?: string) => kit.text(332, 234 + 13 * row, text, 'k-muted', 'middle', color);

const mix = (from: number[], to: number[], u: number) => `rgb(${from.map((c, i) => Math.round(c + (to[i] - c) * u)).join(',')})`;
const rgb = (hex: string) => [1, 3, 5].map((i) => Number.parseInt(hex.slice(i, i + 2), 16));

/** One canal along x. `height(u)` gives the drawn surface height in px for u = -1..1; the near wall shows the water below. */
export function lane(view: View3d, height: (u: number) => number, z: [number, number], color: string, bias: number, depth = 26): void {
  const parts = 48;
  const [dark, light] = [mix(rgb(color), [15, 23, 42], 0.55), rgb(color)];
  const ys = Array.from({ length: parts + 1 }, (_, i) => height((2 * i) / parts - 1));
  const px = (i: number) => (i / parts - 0.5) * LANE;
  for (let i = 0; i < parts; i += 1) {
    const [a, b] = [ys[i], ys[i + 1]];
    const slope = clamp(0.42 - ((b - a) / (LANE / parts)) * 0.5, 0.1, 1);
    const [l, r] = [px(i), px(i + 1)];
    view.face([[l, a, z[0]], [r, b, z[0]], [r, b, z[1]], [l, a, z[1]]], mix([15, 40, 70], light, 0.45 + 0.55 * slope), { bias });
    view.face([[l, a, z[1]], [r, b, z[1]], [r, -depth, z[1]], [l, -depth, z[1]]], dark, { bias: bias + 1 });
  }
  view.line(ys.map((y, i) => [px(i), y, z[1]] as const), '#e0f2fe', 1.4, { bias: bias + 60 });
}

/** A length bar of about a fifth of the canal; `metres` is the length of the whole drawn canal. */
export function scaleBar(view: View3d, metres: number, y: number, z: number, format: (x: number) => string): void {
  const rough = metres / 5;
  const power = 10 ** Math.floor(Math.log10(rough));
  const size = ([5, 2, 1].find((s) => s * power <= rough) ?? 1) * power;
  const half = ((size / metres) * LANE) / 2;
  view.line([[-half, y, z], [half, y, z]], '#fbbf24', 2, { bias: 300 });
  for (const x of [-half, half]) view.line([[x, y - 3, z], [x, y + 3, z]], '#fbbf24', 2, { bias: 300 });
  view.label([0, y, z], 'k-muted', format(size), { dy: 13 });
}
