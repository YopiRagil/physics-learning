// Scene root, shared styles, colors and a round solid bar for the three 3D magnetism scenes (SVG, 400x300).
import { mountSvgRoot } from '../../../core/svg';
import { shade, type PaintOptions, type Vec3, type View3d } from '../../../core/view3d';

export const COLORS = {
  positive: '#ef4444',
  negative: '#3b82f6',
  velocity: '#38bdf8',
  force: '#facc15',
  magnetic: '#ef4444',
  loop: '#f59e0b',
  flux: '#a78bfa',
  emf: '#34d399',
  current: '#e879f9',
  field: '#94a3b8',
};

const STYLE = `
.mg-text { fill: var(--c-stage-text); font: 12px var(--font-body); }
.mg-muted { fill: var(--c-stage-muted); font: 10.5px var(--font-body); }
.mg-strong { fill: var(--c-stage-text); font: 700 12px var(--font-body); }
.mg-axis { stroke: var(--c-stage-muted); stroke-width: 1; fill: none; }
.mg-tick { stroke: var(--c-stage-muted); stroke-width: 1; }
.mg-dim { stroke: var(--c-stage-muted); stroke-width: 1; stroke-dasharray: 3 3; fill: none; }
.mg-halo { paint-order: stroke; stroke: var(--c-stage); stroke-width: 3px; stroke-linejoin: round; }
`;

export function mountSvg(host: HTMLElement, ariaLabel: string): { root: HTMLDivElement; svg: SVGSVGElement } {
  return mountSvgRoot(host, ariaLabel, STYLE);
}

const add = (p: Vec3, q: Vec3, k = 1): Vec3 => [p[0] + q[0] * k, p[1] + q[1] * k, p[2] + q[2] * k];

/** Unit vector from `from` to `to` and two directions across it. */
function frame(from: Vec3, to: Vec3): [Vec3, Vec3, Vec3] {
  const length = Math.hypot(to[0] - from[0], to[1] - from[1], to[2] - from[2]) || 1;
  const a: Vec3 = [(to[0] - from[0]) / length, (to[1] - from[1]) / length, (to[2] - from[2]) / length];
  const flat = Math.hypot(a[0], a[2]);
  const u: Vec3 = flat < 1e-6 ? [1, 0, 0] : [-a[2] / flat, 0, a[0] / flat];
  return [a, u, [a[1] * u[2] - a[2] * u[1], a[2] * u[0] - a[0] * u[2], a[0] * u[1] - a[1] * u[0]]];
}

/** Round solid bar between two points; only the sides facing the camera are drawn, all at the depth of its middle. */
export function drum(view: View3d, from: Vec3, to: Vec3, radius: number, color: string, { bias = 0, opacity }: PaintOptions = {}): void {
  const [axis, u, w] = frame(from, to);
  const depth = (p: Vec3) => view.at(p).depth;
  const middle = depth([(from[0] + to[0]) / 2, (from[1] + to[1]) / 2, (from[2] + to[2]) / 2]);
  const facing = (d: Vec3) => depth(d) - depth([0, 0, 0]);
  const paint = (corners: Vec3[], light: number, extra: number) => {
    const own = corners.reduce((sum, p) => sum + depth(p), 0) / corners.length;
    view.face(corners, shade(color, light), { bias: middle - own + bias + extra, opacity });
  };
  const parts = 16;
  const out = (i: number): Vec3 => add(add([0, 0, 0], u, Math.cos((2 * Math.PI * i) / parts)), w, Math.sin((2 * Math.PI * i) / parts));
  for (let i = 0; i < parts; i += 1) {
    const normal = out(i + 0.5);
    if (facing(normal) < 0) continue;
    const [p, q] = [out(i), out(i + 1)];
    paint([add(from, p, radius), add(from, q, radius), add(to, q, radius), add(to, p, radius)], 0.55 + 0.25 * facing(normal) + 0.35 * Math.max(0, normal[1]), 0);
  }
  const near = facing(axis) > 0 ? to : from;
  paint(Array.from({ length: parts }, (_, i) => add(near, out(i), radius)), 0.75, 0.01);
}

/** Rounds a positive step up to a 'nice' value of the form 1, 2 or 5 times a power of ten. */
export function niceStep(raw: number): number {
  const exponent = Math.floor(Math.log10(raw));
  const base = raw / 10 ** exponent;
  const nice = base <= 1 ? 1 : base <= 2 ? 2 : base <= 5 ? 5 : 10;
  return nice * 10 ** exponent;
}
