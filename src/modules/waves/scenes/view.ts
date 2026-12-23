// Scene root, shared styles, 3D helpers and a wavelength-to-color approximation for the three wave scenes (SVG, 400x300).
import { mountSvgRoot } from '../../../core/svg';
import { shade, type LineOptions, type Vec3, type View3d } from '../../../core/view3d';

export const COLORS = { wave1: '#38bdf8', wave2: '#fb923c', sum: '#e2e8f0', marker: '#facc15', ground: '#475569' };

const STYLE = `
.wv-muted { fill: var(--c-stage-muted); font: 10.5px var(--font-body); }
.wv-strong { fill: var(--c-stage-text); font: 700 12px var(--font-body); }
.wv-halo { paint-order: stroke; stroke: var(--c-stage); stroke-width: 3px; stroke-linejoin: round; }
.wv-axis { stroke: var(--c-stage-muted); stroke-width: 1; fill: none; }
.wv-tick { stroke: var(--c-stage-muted); stroke-width: 1; }
`;

export function mountSvg(host: HTMLElement, ariaLabel: string): ReturnType<typeof mountSvgRoot> {
  return mountSvgRoot(host, ariaLabel, STYLE);
}

/** Round rope along a path: a dark edge, the body and a light streak. */
export function rope(view: View3d, path: Vec3[], color: string, width: number): void {
  view.line(path, shade(color, 0.45), width);
  view.line(path, color, width * 0.7, { bias: 0.1 });
  view.line(path.map(([x, y, z]): Vec3 => [x, y + width * 0.18, z]), '#ffffff', width * 0.2, { bias: 0.2, opacity: 0.7 });
}

/** Ribbon that follows the points [x, y] and is `depth` wide around z; shaded by slope so the wave reads as a surface. */
export function ribbon(view: View3d, points: [number, number][], z: number, depth: number, color: string, bias = 0): void {
  const [near, far] = [z + depth / 2, z - depth / 2];
  for (let i = 1; i < points.length; i += 1) {
    const [[x0, y0], [x1, y1]] = [points[i - 1], points[i]];
    const slope = (y1 - y0) / (x1 - x0);
    view.face([[x0, y0, near], [x1, y1, near], [x1, y1, far], [x0, y0, far]], shade(color, 0.7 - 0.25 * Math.tanh(slope)), { bias });
  }
  view.line(points.map(([x, y]): Vec3 => [x, y, near]), color, 2.2, { bias: bias + depth });
}

/** Dashed guide line. */
export function guide(view: View3d, a: Vec3, b: Vec3, options: LineOptions = {}): void {
  view.line([a, b], '#94a3b8', 1, { dash: '3 3', ...options });
}

export { lightRgb } from '../../../core/color';
