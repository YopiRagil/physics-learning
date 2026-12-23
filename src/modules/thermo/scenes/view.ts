// Scene root and shared styles for the three thermodynamics scenes (SVG, viewBox 0 0 400 300).
// Colors: heat yellow/red, cold blue, work yellow, internal energy orange.
import { arc } from '../../../core/picture3d';
import { mountSvgRoot } from '../../../core/svg';
import type { Camera, PaintOptions, Vec3, View3d } from '../../../core/view3d';

export const COLORS = {
  ice: '#bae6fd',
  water: '#38bdf8',
  steam: '#cbd5e1',
  hot: '#fb923c',
  heat: '#ef4444',
  work: '#facc15',
  energy: '#fb923c',
  metal: '#94a3b8',
};

const STYLE = `
.th-text { fill: var(--c-stage-text); font: 12px var(--font-body); }
.th-muted { fill: var(--c-stage-muted); font: 10.5px var(--font-body); }
.th-strong { fill: var(--c-stage-text); font: 700 12px var(--font-body); }
.th-axis { stroke: var(--c-stage-muted); stroke-width: 1; fill: none; }
.th-dim { stroke: var(--c-stage-muted); stroke-width: 1; stroke-dasharray: 3 3; fill: none; }
.th-halo { paint-order: stroke; stroke: var(--c-stage); stroke-width: 3px; stroke-linejoin: round; }
`;

export function mountSvg(host: HTMLElement, ariaLabel: string) {
  return mountSvgRoot(host, ariaLabel, STYLE);
}

const GLASS = '#cbd5e1';
type Anchor = 'start' | 'middle' | 'end';

/**
 * A 3D space that keeps stage positions (viewBox px) for everything in the plane z = 0 in the first view, so flat texts and
 * graphs still line up with it. (x0, y0) is the point about which the picture turns. The helpers take stage positions.
 */
export function stageSpace(x0: number, y0: number, yaw = 0, pitch = 0.2) {
  const camera: Camera = { cx: x0, cy: y0, scale: 1 / Math.cos(pitch), yaw, pitch };
  const at = (x: number, y: number, z = 0): Vec3 => [x - x0, y0 - y, z];

  /** Upright round column between two heights. */
  function column(view: View3d, x: number, bottom: number, top: number, radius: number, color: string, options: PaintOptions & { top?: string } = {}): void {
    if (bottom - top > 0.05) view.cylinder(at(x, bottom), radius, bottom - top, color, options);
  }

  /** See-through round vessel, painted over its contents. */
  function glass(view: View3d, x: number, bottom: number, top: number, radius: number, bias = 200): void {
    column(view, x, bottom, top, radius, '#e2e8f0', { opacity: 0.14, bias });
    const [dx, dz] = [radius * Math.cos(camera.yaw), radius * Math.sin(camera.yaw)];
    for (const side of [1, -1]) view.line([at(x + side * dx, bottom, side * dz), at(x + side * dx, top, side * dz)], GLASS, 1.5, { bias: bias + 1 });
    view.line(arc(at(x, top), radius, 0, 2 * Math.PI, 'level'), GLASS, 1.3, { bias: bias + 1 });
    view.line(arc(at(x, bottom), radius, Math.PI - camera.yaw, 2 * Math.PI - camera.yaw, 'level'), GLASS, 1.5, { bias: bias + 1 });
  }

  /** Straight mark (guide, ruler, dimension) in the plane z = 0, in front of the solids. */
  function mark(view: View3d, xa: number, ya: number, xb: number, yb: number, color: string, width = 1.2, dash?: string): void {
    view.line([at(xa, ya), at(xb, yb)], color, width, { bias: 400, dash });
  }

  function text(view: View3d, cls: string, x: number, y: number, content: string, anchor: Anchor = 'start', fill?: string): void {
    view.label(at(x, y), cls, content, { anchor, fill });
  }

  return { camera, at, column, glass, mark, text };
}

/** Linear mix of two #rrggbb colors, again as #rrggbb; t is clamped to 0..1. */
export function mixColor(a: string, b: string, t: number): string {
  const f = Math.min(1, Math.max(0, t));
  const parse = (hex: string): number[] => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  const [r1, g1, b1] = parse(a);
  const [r2, g2, b2] = parse(b);
  const mix = (x: number, y: number): string => Math.round(x + (y - x) * f).toString(16).padStart(2, '0');
  return `#${mix(r1, r2)}${mix(g1, g2)}${mix(b1, b2)}`;
}

/** Color of a body at temperature `t` between `cold` (blue) and `hot` (orange-red), for drawing only. */
export function temperatureColor(t: number, cold: number, hot: number): string {
  const span = hot - cold;
  return mixColor('#38bdf8', '#f97316', span > 0 ? (t - cold) / span : 0);
}
