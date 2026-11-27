// Scene root and shared styles for the three energy scenes (SVG, viewBox 0 0 400 300).
// Colors: potential energy blue, kinetic energy orange, work by the pulling force yellow, friction purple.
import { mountSvgRoot } from '../../../core/svg';

export const COLORS = { potential: '#38bdf8', kinetic: '#fb923c', force: '#facc15', friction: '#c084fc' };

const STYLE = `
.en-text { fill: var(--c-stage-text); font: 12px var(--font-body); }
.en-muted { fill: var(--c-stage-muted); font: 10.5px var(--font-body); }
.en-strong { fill: var(--c-stage-text); font: 700 12px var(--font-body); }
.en-warn { fill: #fbbf24; font: 700 12px var(--font-body); }
.en-floor { stroke: var(--c-ground); stroke-width: 3; }
.en-tick { stroke: var(--c-stage-muted); stroke-width: 1; }
.en-dim { stroke: var(--c-stage-muted); stroke-width: 1; stroke-dasharray: 3 3; fill: none; }
.en-surface { fill: #1e293b; stroke: var(--c-stage-muted); stroke-width: 1.5; stroke-linejoin: round; }
.en-block { fill: var(--c-body-b); stroke: #7c2d12; stroke-width: 1.5; }
.en-ball { fill: var(--c-body-b); stroke: #7c2d12; stroke-width: 1.5; }
.en-axis { stroke: var(--c-stage-muted); stroke-width: 1; fill: none; }
.en-arrow-force { fill: var(--c-force); }
.en-arrow-friction { fill: #c084fc; }
`;

export function mountSvg(host: HTMLElement, ariaLabel: string) {
  return mountSvgRoot(host, ariaLabel, STYLE);
}
