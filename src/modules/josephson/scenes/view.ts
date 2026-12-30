// Shared colours, texts, clock and graph axes for the Josephson scenes.
import type { Readout, Scene } from '../../../core/types';
import type { stage } from '../../../core/stage3d';
import type { View3d } from '../../../core/view3d';
export { stage } from '../../../core/stage3d';

export type Kit = ReturnType<typeof stage>['kit'];
export const COLORS = { left: '#38bdf8', right: '#4ade80', barrier: '#fbbf24', single: '#f87171', pair: '#7dd3fc', good: '#4ade80', warn: '#fb923c', idle: '#e2e8f0', metal: '#64748b' };
export const GRAPH = { x: 286, y: 66, width: 98, height: 126 };
export const END = 10; // s on screen
export const clamp = (x: number, low = 0, high = 1) => Math.min(high, Math.max(low, x));

export function texts(kit: Kit, title: string, right: string, line: string, status: string, caption: string, color: string): void {
  kit.text(12, 18, title, 'k-strong');
  kit.text(388, 18, right, 'k-strong', 'end', COLORS.barrier);
  kit.text(12, 34, line, 'k-text');
  kit.text(200, 272, status, 'k-strong', 'middle', color);
  kit.text(200, 288, caption, 'k-muted', 'middle');
}

/** Graph axes between any two limits; marks are [value, text]. */
export function graph(kit: Kit, xs: [number, number], ys: [number, number], xMarks: [number, string][], yMarks: [number, string][], xName: string, yName: string) {
  const { x, y, width, height } = GRAPH;
  const X = (value: number) => x + clamp((value - xs[0]) / (xs[1] - xs[0])) * width;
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
export const marker = (kit: Kit, x: number, y: number) => kit.circle(x, y, 4, '#ffffff', '#0f172a');

/** Two electrons that travel together. */
export function pair(view: View3d, [x, y, z]: [number, number, number], bias = 0, opacity = 1): void {
  view.line([[x, y, z - 4], [x, y, z + 4]], '#e0f2fe', 1.6, { bias, opacity });
  for (const dz of [-4, 4]) view.ball([x, y, z + dz], 3.2, COLORS.pair, { bias: bias + 1, opacity });
}

/** Scene that runs for END seconds; `still` is the moment shown before play. */
export function timed<V>(kit: Kit, first: V, frame: (values: V, time: number) => Readout, still: (values: V) => number, orbit: { reset(): void }) {
  let values = first;
  let played: number | null = null;
  const draw = (): Readout => {
    kit.clear();
    return { ...frame(values, played ?? still(values)), done: played !== null && played >= END };
  };
  const scene: Scene<V> = {
    update(next) { values = next; played = null; return draw(); },
    tick(dt) { if (played === null || played >= END) played = 0; played = Math.min(END, played + dt); return draw(); },
    reset() { played = null; orbit.reset(); draw(); },
    destroy: kit.destroy,
  };
  return { scene, draw };
}
