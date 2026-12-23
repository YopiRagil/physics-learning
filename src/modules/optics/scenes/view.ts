// Scene root and shared styles for the three optics scenes (SVG, viewBox 0 0 400 300).
import { BEHIND } from '../../../core/picture3d';
import { mountSvgRoot } from '../../../core/svg';
import { shade, type Vec3, type View3d } from '../../../core/view3d';

export const COLORS = {
  incident: '#facc15',
  reflected: '#f472b6',
  refracted: '#38bdf8',
  critical: '#fb923c',
  ray1: '#facc15',
  ray2: '#4ade80',
  ray3: '#f472b6',
  object: '#e2e8f0',
  image: '#fb923c',
  glass: '#7dd3fc',
};

const STYLE = `
.op-text { fill: var(--c-stage-text); font: 12px var(--font-body); }
.op-muted { fill: var(--c-stage-muted); font: 10.5px var(--font-body); }
.op-strong { fill: var(--c-stage-text); font: 700 12px var(--font-body); }
.op-halo { paint-order: stroke; stroke: var(--c-stage); stroke-width: 3px; stroke-linejoin: round; }
`;

export function mountSvg(host: HTMLElement, ariaLabel: string): ReturnType<typeof mountSvgRoot> {
  return mountSvgRoot(host, ariaLabel, STYLE);
}

export interface Vec {
  x: number;
  y: number;
}

/** Light beam between two points of the plane z = 0: a soft glow and a bright core. */
export function beam(view: View3d, from: Vec, to: Vec, color: string, dash?: string): void {
  const path: Vec3[] = [[from.x, from.y, 0], [to.x, to.y, 0]];
  if (!dash) view.line(path, color, 5, { opacity: 0.25, bias: 300 });
  view.line(path, color, 1.8, { bias: 301, dash, opacity: dash ? 0.8 : undefined });
}

/** See-through solid made by moving the outline (counter-clockwise, in the xy plane) along z: far face, side walls, near face. */
export function glassSolid(view: View3d, outline: Vec[], depth: number, color: string, opacity: number, edge = color): void {
  const half = depth / 2;
  const at = ({ x, y }: Vec, z: number): Vec3 => [x, y, z];
  view.face(outline.map((p) => at(p, -half)), color, { opacity, bias: BEHIND, stroke: edge });
  outline.forEach((p, i) => {
    const q = outline[(i + 1) % outline.length];
    const light = 0.8 + 0.4 * (Math.abs(q.x - p.x) / (Math.hypot(q.x - p.x, q.y - p.y) || 1));
    view.face([at(p, half), at(q, half), at(q, -half), at(p, -half)], shade(color, light), { opacity, bias: BEHIND / 2 });
  });
  view.face(outline.map((p) => at(p, half)), color, { opacity: opacity * 0.6, bias: BEHIND / 4, stroke: edge });
}

/**
 * Clips the segment (x0,y0)-(x1,y1) to the stage rectangle (Liang-Barsky), or returns null when nothing is left.
 * Used for rays that run off the picture, so no element ends up outside the 400x300 viewBox.
 */
export function clipSegment(x0: number, y0: number, x1: number, y1: number, pad = 3): [number, number, number, number] | null {
  const xmin = pad;
  const xmax = 400 - pad;
  const ymin = pad;
  const ymax = 300 - pad;
  const dx = x1 - x0;
  const dy = y1 - y0;
  let t0 = 0;
  let t1 = 1;
  const edges: [number, number][] = [[-dx, x0 - xmin], [dx, xmax - x0], [-dy, y0 - ymin], [dy, ymax - y0]];
  for (const [p, q] of edges) {
    if (p === 0) {
      if (q < 0) return null;
    } else {
      const r = q / p;
      if (p < 0) {
        if (r > t1) return null;
        if (r > t0) t0 = r;
      } else {
        if (r < t0) return null;
        if (r < t1) t1 = r;
      }
    }
  }
  return [x0 + t0 * dx, y0 + t0 * dy, x0 + t1 * dx, y0 + t1 * dy];
}
