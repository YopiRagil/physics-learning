// Scene root, shared styles and the 3D air tube for the three sound scenes (SVG, 400x300).
import { BEHIND } from '../../../core/picture3d';
import { mountSvgRoot } from '../../../core/svg';
import type { Vec3, View3d } from '../../../core/view3d';

export const COLORS = {
  layer: '#7dd3fc',
  compression: '#fb923c',
  marked: '#facc15',
  string: '#38bdf8',
  node: '#ef4444',
  antinode: '#facc15',
  displacement: '#38bdf8',
  pressure: '#fb923c',
};

const STYLE = `
.sd-muted { fill: var(--c-stage-muted); font: 10.5px var(--font-body); }
.sd-strong { fill: var(--c-stage-text); font: 700 12px var(--font-body); }
.sd-axis { stroke: var(--c-stage-muted); stroke-width: 1; fill: none; }
.sd-dim { stroke: var(--c-stage-muted); stroke-width: 1; stroke-dasharray: 3 3; fill: none; }
.sd-halo { paint-order: stroke; stroke: var(--c-stage); stroke-width: 3px; stroke-linejoin: round; }
`;

export function mountSvg(host: HTMLElement, ariaLabel: string): { root: HTMLDivElement; svg: SVGSVGElement } {
  return mountSvgRoot(host, ariaLabel, STYLE);
}

/** Circle of radius `radius` across the tube (which runs along x) at height 0. */
export function ring(x: number, radius: number): Vec3[] {
  return Array.from({ length: 25 }, (_, i): Vec3 => [x, radius * Math.sin((Math.PI * i) / 12), radius * Math.cos((Math.PI * i) / 12)]);
}

/** Glass tube along x: the far half of the wall behind the air, and both rims. */
export function tube(view: View3d, x0: number, x1: number, radius: number): void {
  const parts = 10;
  for (let i = 0; i < parts; i += 1) {
    // from the top over the far side to the bottom
    const [a0, a1] = [(Math.PI * i) / parts, (Math.PI * (i + 1)) / parts];
    const wall = (x: number, a: number): Vec3 => [x, radius * Math.cos(a), -radius * Math.sin(a)];
    const light = Math.round(30 + 26 * Math.cos((a0 + a1) / 2));
    view.face([wall(x0, a0), wall(x1, a0), wall(x1, a1), wall(x0, a1)], `rgb(${light},${light + 14},${light + 34})`, { bias: BEHIND });
  }
  for (const x of [x0, x1]) view.line(ring(x, radius), '#94a3b8', 1.8, { bias: x === x0 ? BEHIND / 2 : -BEHIND });
  for (const y of [-radius, radius]) view.line([[x0, y, 0], [x1, y, 0]], '#94a3b8', 1.4, { bias: BEHIND / 2 });
}

/** One thin layer of air: a see-through disc across the tube. */
export function airLayer(view: View3d, x: number, radius: number, marked: boolean): void {
  const color = marked ? COLORS.marked : COLORS.layer;
  view.face(ring(x, radius), color, { opacity: marked ? 0.75 : 0.22, stroke: color });
}

/** Measure line between two points with small end marks. */
export function measure(view: View3d, x0: number, x1: number, y: number, z: number, color = '#e2e8f0', dash?: string): void {
  view.line([[x0, y, z], [x1, y, z]], color, 1.8, { dash });
  for (const x of [x0, x1]) view.line([[x, y - 5, z], [x, y + 5, z]], color, 1.8);
}
