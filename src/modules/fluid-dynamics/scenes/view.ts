// Scene root and shared styles for the three fluid-dynamics scenes (SVG, viewBox 0 0 400 300).
import { LIQUIDS } from '../../../core/physics/constants';
import { svgEl } from '../../../core/svg';
import type { Vec3, View3d } from '../../../core/view3d';

/** One entry of LIQUIDS in core/physics/constants. */
export interface Liquid {
  id: string;
  name: string;
  density: number;
  color: string;
  source: string;
}

/** Looks a liquid up by choice-slider id; undefined for an unknown id. */
export function findLiquid(id: string): Liquid | undefined {
  return (LIQUIDS as Record<string, Liquid | undefined>)[id];
}

/** Fill color of a liquid choice. */
export function liquidColor(id: string): string {
  return findLiquid(id)?.color ?? '#38bdf8';
}

const STYLE = `
.fd-text { fill: var(--c-stage-text); font: 12px var(--font-body); }
.fd-muted { fill: var(--c-stage-muted); font: 10.5px var(--font-body); }
.fd-strong { fill: var(--c-stage-text); font: 700 12px var(--font-body); }
.fd-halo { paint-order: stroke; stroke: var(--c-stage); stroke-width: 3px; stroke-linejoin: round; }
.fd-warn { fill: #fbbf24; font: 700 11px var(--font-body); }
`;

/** Creates the scene root with shared styles and an empty SVG. */
export function mountSvg(host: HTMLElement, ariaLabel: string): { root: HTMLDivElement; svg: SVGSVGElement } {
  const root = document.createElement('div');
  root.style.cssText = 'width:100%;height:100%;';
  const style = document.createElement('style');
  style.textContent = STYLE;
  const svg = svgEl('svg', {
    viewBox: '0 0 400 300',
    preserveAspectRatio: 'xMidYMid meet',
    role: 'img',
    'aria-label': ariaLabel,
  });
  svg.style.cssText = 'width:100%;height:100%;display:block;';
  root.append(style, svg);
  host.append(root);
  return { root, svg };
}

/** See-through open tank around `center` with full side lengths `size`; it is painted in front of its contents. */
export function glassTank(view: View3d, center: Vec3, size: Vec3): void {
  const [a, b, c] = size.map((side) => side / 2);
  const corner = (dx: number, dy: number, dz: number): Vec3 => [center[0] + dx * a, center[1] + dy * b, center[2] + dz * c];
  const ring = (dy: number): Vec3[] => [corner(-1, dy, -1), corner(1, dy, -1), corner(1, dy, 1), corner(-1, dy, 1), corner(-1, dy, -1)];
  view.face(ring(-1).slice(0, 4), '#334155', { bias: -3000, stroke: '#64748b' });
  view.box(center, size, '#cbd5e1', { opacity: 0.12, bias: 300 });
  for (const [dx, dz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) view.line([corner(dx, -1, dz), corner(dx, 1, dz)], '#94a3b8', 1.5, { bias: dz > 0 ? 310 : -2900 });
  view.line(ring(1), '#94a3b8', 1.5, { bias: 310 });
  view.line([corner(-1, -1, 1), corner(1, -1, 1)], '#94a3b8', 1.5, { bias: 310 });
}
