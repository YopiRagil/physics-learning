// Shared colours and helpers for these scenes.
import { formatNumber } from '../../../core/format';
import type { Vec3 } from '../../../core/view3d';

export { niceMax, stage } from '../../../core/stage3d';

export const COLORS = { path: '#fbbf24', truth: '#4ade80', other: '#64748b', metal: '#94a3b8', bead: '#f97316', spin: '#c084fc', bob: '#38bdf8', wind: '#7dd3fc', skin: '#fdba74', shirt: '#38bdf8', shirt2: '#f472b6', ground: '#1e3a2f', floor: '#1e293b', good: '#4ade80', warn: '#fb923c', muted: '#64748b' };

export const GRAPH = { x: 276, y: 66, width: 108, height: 130 };

/** Number text with a real minus sign. */
export const signed = (value: number, digits: number) => formatNumber(value, digits).replace('-', '−');

type Kit = ReturnType<typeof import('../../../core/scene-kit').createKit>;

/** Frame of a graph whose axes need not start at zero, with the two mapping functions. */
export function frame(kit: Kit, [x0, x1]: [number, number], [y0, y1]: [number, number], xMarks: [number, string][], yMarks: [number, string][], xName: string, yName: string) {
  const X = (value: number) => GRAPH.x + ((value - x0) / (x1 - x0)) * GRAPH.width;
  const Y = (value: number) => GRAPH.y + GRAPH.height * (1 - (value - y0) / (y1 - y0));
  kit.path(`M ${GRAPH.x} ${GRAPH.y} V ${GRAPH.y + GRAPH.height} H ${GRAPH.x + GRAPH.width}`, 'var(--c-stage-muted)', 1);
  kit.text(GRAPH.x - 20, GRAPH.y - 12, yName, 'k-muted');
  for (const [value, text] of yMarks) kit.text(GRAPH.x - 5, Y(value) + 3.5, text, 'k-muted', 'end');
  for (const [value, text] of xMarks) kit.text(X(value), GRAPH.y + GRAPH.height + 14, text, 'k-muted', 'middle');
  kit.text(GRAPH.x + GRAPH.width / 2, GRAPH.y + GRAPH.height + 28, xName, 'k-muted', 'middle');
  /** Path text for a list of points; points outside the graph lift the pen. */
  const curve = (points: (readonly [number, number])[]) => {
    let pen = false;
    return points.map(([x, y]) => {
      const inside = y >= y0 - 1e-9 && y <= y1 + 1e-9;
      const text = inside ? `${pen ? 'L' : 'M'} ${X(x).toFixed(1)} ${Y(y).toFixed(1)}` : '';
      pen = inside;
      return text;
    }).filter(Boolean).join(' ') || 'M 0 0';
  };
  return { X, Y, curve };
}

/** Points of a level circle around the vertical axis. */
export const circle = (y: number, r: number, count = 40): Vec3[] =>
  Array.from({ length: count + 1 }, (_, i) => [r * Math.cos((2 * Math.PI * i) / count), y, r * Math.sin((2 * Math.PI * i) / count)]);

/** Corners of a flat round plate around (x, z) at height y. */
export const plate = ([x, y, z]: Vec3, r: number): Vec3[] => circle(y, r).slice(0, -1).map(([a, b, c]): Vec3 => [a + x, b, c + z]);
