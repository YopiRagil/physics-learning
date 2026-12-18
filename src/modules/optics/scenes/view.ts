// Scene root and shared styles for the three optics scenes (SVG, viewBox 0 0 400 300).
import { mountSvgRoot } from '../../../core/svg';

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
.op-axis { stroke: var(--c-stage-muted); stroke-width: 1; fill: none; }
.op-dim { stroke: var(--c-stage-muted); stroke-width: 1; stroke-dasharray: 4 3; fill: none; }
.op-halo { paint-order: stroke; stroke: var(--c-stage); stroke-width: 3px; stroke-linejoin: round; }
`;

export function mountSvg(host: HTMLElement, ariaLabel: string): ReturnType<typeof mountSvgRoot> {
  return mountSvgRoot(host, ariaLabel, STYLE);
}

export interface Vec {
  x: number;
  y: number;
}

/** SVG arc path of radius r around (cx, cy) from unit vector a to unit vector b (the smaller angle between them). */
export function arcBetween(cx: number, cy: number, r: number, a: Vec, b: Vec): string {
  const sweep = a.x * b.y - a.y * b.x > 0 ? 1 : 0;
  const f = (n: number): string => n.toFixed(1);
  return `M ${f(cx + a.x * r)} ${f(cy + a.y * r)} A ${r} ${r} 0 0 ${sweep} ${f(cx + b.x * r)} ${f(cy + b.y * r)}`;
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
