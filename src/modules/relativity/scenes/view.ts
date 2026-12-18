// Shared scene root, styles and colors for the three relativity scenes (SVG, viewBox 0 0 400 300).
// Colors: blue = the clock or quantity at rest, orange = the moving one, yellow = light, green = the relativistic result,
// red = a warning (beyond c), grey = rest energy and ghost outlines.
import { mountSvgRoot } from '../../../core/svg';

export const COLORS = { blue: '#38bdf8', orange: '#fb923c', yellow: '#facc15', green: '#4ade80', red: '#f87171', grey: '#94a3b8' };

const STYLE = `
.rl-text { fill: var(--c-stage-text); font: 12px var(--font-body); }
.rl-muted { fill: var(--c-stage-muted); font: 10.5px var(--font-body); }
.rl-strong { fill: var(--c-stage-text); font: 700 12px var(--font-body); }
.rl-warn { fill: ${COLORS.red}; font: 700 12px var(--font-body); }
.rl-onbar { fill: #0f172a; font: 700 11px var(--font-body); }
.rl-halo { paint-order: stroke; stroke: var(--c-stage); stroke-width: 3px; stroke-linejoin: round; }
.rl-axis { stroke: var(--c-stage-muted); stroke-width: 1; fill: none; }
.rl-guide { stroke: var(--c-stage-muted); stroke-width: 1; stroke-dasharray: 3 3; fill: none; }
.rl-ghost { fill: none; stroke: var(--c-stage-muted); stroke-width: 1.5; stroke-dasharray: 4 3; stroke-linejoin: round; }
.rl-track { fill: var(--c-border); fill-opacity: 0.18; }
`;

export function mountSvg(host: HTMLElement, ariaLabel: string): { root: HTMLDivElement; svg: SVGSVGElement } {
  return mountSvgRoot(host, ariaLabel, STYLE);
}
