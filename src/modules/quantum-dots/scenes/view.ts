// Shared colours, names and small drawing helpers for the quantum dot scenes.
import { lightRgb } from '../../../core/color';
import { formatNumber } from '../../../core/format';
import type { stage } from '../../../core/stage3d';
export { axes, niceMax, stage } from '../../../core/stage3d';

export const COLORS = { electron: '#fde047', hole: '#c084fc', gap: '#94a3b8', plus: '#fb923c', minus: '#38bdf8', good: '#4ade80', warn: '#fb923c', invisible: '#8b9bb4', metal: '#94a3b8', measured: '#4ade80' };
export const GRAPH = { x: 284, y: 66, width: 104, height: 128 };

const hex = (parts: number[]): string => `#${parts.map((c) => Math.round(Math.min(255, Math.max(0, c))).toString(16).padStart(2, '0')).join('')}`;
const parse = (color: string): number[] => [1, 3, 5].map((i) => Number.parseInt(color.slice(i, i + 2), 16));
/** `share` of colour b in colour a. */
export const blend = (a: string, b: string, share: number): string => hex(parse(a).map((c, i) => c + (parse(b)[i] - c) * share));
export const visible = (nm: number): boolean => nm >= 400 && nm < 700;
/** Screen colour of light, slightly paler than the shared helper so that blue stays readable. Invisible light is grey. */
export const waveColor = (nm: number): string => (visible(nm) ? blend(hex(lightRgb(Math.max(425, Math.min(690, nm)))), '#ffffff', 0.22) : COLORS.invisible);

const NAMES: [number, string][] = [[400, 'ultraviolet'], [440, 'ungu'], [490, 'biru'], [510, 'biru-hijau'], [565, 'hijau'], [590, 'kuning'], [625, 'jingga'], [700, 'merah'], [Infinity, 'inframerah']];
export const waveName = (nm: number): string => NAMES.find(([edge]) => Math.round(nm) < edge)![1];

export const fraction = (x: number): number => x - Math.floor(x);
const hash = (n: number) => fraction(Math.sin(n) * 43758.5453);
/** k-th point of a fixed random-looking sequence, each coordinate 0..1. */
export const scattered = (k: number): [number, number, number] => [hash(k * 12.9898 + 1), hash(k * 78.233 + 2), hash(k * 37.719 + 3)];
/** Numbers 0..count-1 in a fixed mixed order. */
export const mixed = (count: number): number[] => Array.from({ length: count }, (_, k) => k).sort((a, b) => scattered(a + 500)[0] - scattered(b + 500)[0]);

type Kit = ReturnType<typeof stage>['kit'];
/** Axes that do not start at zero. */
export function frame(kit: Kit, [x0, x1]: [number, number], [y0, y1]: [number, number], xMarks: number[], yMarks: number[], xName: string, yName: string) {
  const X = (value: number) => GRAPH.x + ((value - x0) / (x1 - x0)) * GRAPH.width;
  const Y = (value: number) => GRAPH.y + GRAPH.height * (1 - (value - y0) / (y1 - y0));
  kit.path(`M ${GRAPH.x} ${GRAPH.y} V ${GRAPH.y + GRAPH.height} H ${GRAPH.x + GRAPH.width}`, 'var(--c-stage-muted)', 1);
  kit.text(GRAPH.x - 28, GRAPH.y - 12, yName, 'k-muted');
  for (const mark of yMarks) kit.text(GRAPH.x - 5, Y(mark) + 3.5, formatNumber(mark, 2), 'k-muted', 'end');
  for (const mark of xMarks) kit.text(X(mark), GRAPH.y + GRAPH.height + 14, formatNumber(mark, 2), 'k-muted', 'middle');
  kit.text(GRAPH.x + GRAPH.width / 2, GRAPH.y + GRAPH.height + 28, xName, 'k-muted', 'middle');
  return { X, Y };
}
/** Line through points, clipped to the height of the graph. */
export function curve(kit: Kit, points: [number, number][], color: string, width = 2): void {
  const low = GRAPH.y + GRAPH.height;
  kit.path(points.map(([x, y], i) => `${i ? 'L' : 'M'} ${x.toFixed(1)} ${Math.min(low, Math.max(GRAPH.y, y)).toFixed(1)}`).join(' '), color, width);
}
