// Shared colours, texts and shapes for the plasmon scenes.
import { lightRgb } from '../../../core/color';
import type { Vec3, View3d } from '../../../core/view3d';
import type { stage } from '../../../core/stage3d';
export { axes, niceMax, stage } from '../../../core/stage3d';

export type Kit = ReturnType<typeof stage>['kit'];
export const COLORS = { gold: '#fbbf24', silver: '#cbd5e1', cloud: '#60a5fa', plus: '#f87171', water: '#7dd3fc', heat: '#fb923c', good: '#4ade80', warn: '#fb923c', idle: '#cbd5e1', screen: '#334155', line: '#fbbf24' };
export const GRAPH = { x: 276, y: 66, width: 108, height: 130 };
export const fraction = (x: number) => x - Math.floor(x);
/** Fixed random-looking number 0..1 for item k. */
export const hash = (k: number) => fraction(Math.sin(k * 12.9898 + 4.1) * 43758.5453);
export const clamp = (x: number, low = 0, high = 1) => Math.min(high, Math.max(low, x));
export const hex = (rgb: readonly number[]) => `#${rgb.map((c) => Math.round(clamp(c, 0, 255)).toString(16).padStart(2, '0')).join('')}`;
/** Screen colour of one wavelength; light the eye cannot see is drawn dark red. */
export const waveColor = (nm: number) => (nm > 720 ? '#7f1d1d' : hex(lightRgb(Math.max(400, nm))));
/** Mix of two "#rrggbb" colours, u = 0..1. */
export const mix = (a: string, b: string, u: number) => hex([1, 3, 5].map((i) => { const [p, q] = [a, b].map((c) => Number.parseInt(c.slice(i, i + 2), 16)); return p + (q - p) * clamp(u); }));

/** The same colour, light enough to read as text on the dark stage. */
export const textColor = (nm: number) => mix(waveColor(nm), '#ffffff', nm > 720 || nm < 480 ? 0.55 : 0.3);
/** Turns a polyline path into dashes: every third piece is left out. */
export const dashed = (path: string) => { let i = 0; return path.replace(/L/g, () => (i++ % 3 === 2 ? 'M' : 'L')); };

export function texts(kit: Kit, title: string, right: string, line: string, status: string, caption: string, good: boolean, color = COLORS.gold): void {
  kit.text(12, 18, title, 'k-strong');
  kit.text(388, 18, right, 'k-strong', 'end', color);
  kit.text(12, 34, line, 'k-text');
  kit.text(200, 272, status, 'k-strong', 'middle', good ? COLORS.good : COLORS.warn);
  kit.text(200, 288, caption, 'k-muted', 'middle');
}

/** Graph with wavelength from `from` to `to` nm; a rainbow strip lies under the axis. Returns the mapping functions. */
export function waveAxes(kit: Kit, from: number, to: number, yMax: number, yMarks: [number, string][], yName: string, xMarks: number[]) {
  const X = (nm: number) => GRAPH.x + ((nm - from) / (to - from)) * GRAPH.width;
  const Y = (value: number) => GRAPH.y + GRAPH.height * (1 - clamp(value / yMax));
  const bottom = GRAPH.y + GRAPH.height;
  kit.path(`M ${GRAPH.x} ${GRAPH.y} V ${bottom}`, 'var(--c-stage-muted)', 1);
  const parts = 36;
  for (let i = 0; i < parts; i += 1) kit.rect(GRAPH.x + (i * GRAPH.width) / parts, bottom, GRAPH.width / parts + 0.3, 4, waveColor(from + ((i + 0.5) / parts) * (to - from)), 'none', 0);
  for (const [value, name] of yMarks) kit.text(GRAPH.x - 5, Y(value) + 3.5, name, 'k-muted', 'end');
  for (const nm of xMarks) kit.text(X(nm), bottom + 17, String(nm).replace(/(\d)(\d{3})$/, '$1.$2'), 'k-muted', 'middle');
  kit.text(388, 54, yName, 'k-muted', 'end');
  kit.text(330, bottom + 30, 'panjang gelombang (nm)', 'k-muted', 'middle');
  const curve = (f: (nm: number) => number, step = 5) => {
    const count = Math.round((to - from) / step);
    return Array.from({ length: count + 1 }, (_, i) => { const nm = from + i * step; return `${i ? 'L' : 'M'} ${X(nm).toFixed(1)} ${Y(f(nm)).toFixed(1)}`; }).join(' ');
  };
  return { X, Y, curve };
}

/** Ellipsoid with half-axis `long` along x and `wide` across; `paint` gives the colour for an outward direction. */
export function ellipsoid(view: View3d, centre: Vec3, long: number, wide: number, paint: (nx: number, ny: number) => string, bias = 0): void {
  const [rings, parts] = [12, 18];
  const eye = view.at([0, 0, 0]).depth;
  const point = (i: number, j: number): Vec3 => {
    const [t, f] = [(Math.PI * i) / rings, (2 * Math.PI * j) / parts];
    return [Math.cos(t), Math.sin(t) * Math.cos(f), Math.sin(t) * Math.sin(f)];
  };
  for (let i = 0; i < rings; i += 1) for (let j = 0; j < parts; j += 1) {
    const [a, b, c, d] = [point(i, j), point(i + 1, j), point(i + 1, j + 1), point(i, j + 1)];
    const mid = [0, 1, 2].map((k) => (a[k] + b[k] + c[k] + d[k]) / 4);
    const normal: Vec3 = [mid[0] / long, mid[1] / wide, mid[2] / wide];
    const facing = view.at(normal).depth - eye; // grows toward the viewer
    if (facing <= 0) continue;
    const light = 0.6 + (0.45 * facing) / Math.hypot(...normal);
    const place = (p: Vec3): Vec3 => [centre[0] + p[0] * long, centre[1] + p[1] * wide, centre[2] + p[2] * wide];
    const color = paint(mid[0], mid[1]);
    view.face([a, b, c, d].map(place), mix('#0f172a', color, light), { bias });
  }
}
