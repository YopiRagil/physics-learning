// Scene root, shared styles and a wavelength-to-color approximation for the three wave scenes (SVG, 400x300).
import { mountSvgRoot } from '../../../core/svg';

export const COLORS = { wave1: '#38bdf8', wave2: '#fb923c', sum: '#e2e8f0', marker: '#facc15' };

const STYLE = `
.wv-text { fill: var(--c-stage-text); font: 12px var(--font-body); }
.wv-muted { fill: var(--c-stage-muted); font: 10.5px var(--font-body); }
.wv-strong { fill: var(--c-stage-text); font: 700 12px var(--font-body); }
.wv-axis { stroke: var(--c-stage-muted); stroke-width: 1; fill: none; }
.wv-tick { stroke: var(--c-stage-muted); stroke-width: 1; }
.wv-dim { stroke: var(--c-stage-muted); stroke-width: 1; stroke-dasharray: 3 3; fill: none; }
.wv-wall { fill: #475569; }
`;

export function mountSvg(host: HTMLElement, ariaLabel: string): ReturnType<typeof mountSvgRoot> {
  return mountSvgRoot(host, ariaLabel, STYLE);
}

export { lightRgb } from '../../../core/color';
