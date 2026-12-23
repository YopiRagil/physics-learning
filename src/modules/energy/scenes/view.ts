// Scene root and shared styles for the three energy scenes (SVG, viewBox 0 0 400 300).
// Colors: potential energy blue, kinetic energy orange, work by the pulling force yellow, friction purple.
import { mountSvgRoot } from '../../../core/svg';

export const COLORS = { potential: '#38bdf8', kinetic: '#fb923c', force: '#facc15', friction: '#c084fc', body: '#f97316', ground: '#475569', solid: '#64748b' };

const STYLE = `
.en-text { fill: var(--c-stage-text); font: 12px var(--font-body); }
.en-muted { fill: var(--c-stage-muted); font: 10.5px var(--font-body); }
.en-strong { fill: var(--c-stage-text); font: 700 12px var(--font-body); }
.en-warn { fill: #fbbf24; font: 700 12px var(--font-body); }
.en-halo { paint-order: stroke; stroke: var(--c-stage); stroke-width: 3px; stroke-linejoin: round; }
.en-axis { stroke: var(--c-stage-muted); stroke-width: 1; fill: none; }
`;

export function mountSvg(host: HTMLElement, ariaLabel: string) {
  return mountSvgRoot(host, ariaLabel, STYLE);
}
