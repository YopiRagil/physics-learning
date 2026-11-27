// Scene root and shared styles for the three sound scenes (SVG, 400x300).
import { mountSvgRoot } from '../../../core/svg';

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
.sd-text { fill: var(--c-stage-text); font: 12px var(--font-body); }
.sd-muted { fill: var(--c-stage-muted); font: 10.5px var(--font-body); }
.sd-strong { fill: var(--c-stage-text); font: 700 12px var(--font-body); }
.sd-axis { stroke: var(--c-stage-muted); stroke-width: 1; fill: none; }
.sd-tick { stroke: var(--c-stage-muted); stroke-width: 1; }
.sd-dim { stroke: var(--c-stage-muted); stroke-width: 1; stroke-dasharray: 3 3; fill: none; }
.sd-halo { paint-order: stroke; stroke: var(--c-stage); stroke-width: 3px; stroke-linejoin: round; }
`;

export function mountSvg(host: HTMLElement, ariaLabel: string): { root: HTMLDivElement; svg: SVGSVGElement } {
  return mountSvgRoot(host, ariaLabel, STYLE);
}
