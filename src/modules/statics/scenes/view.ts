// Shared drawing and formatting helpers for the statics scenes (SVG, viewBox 0 0 400 300; the pictures are 3D).
// Colors: mass 1 / left support blue, mass 2 / right support orange, weights yellow, support and contact forces green,
// friction purple, warnings red.
import { formatFixed } from '../../../core/format';
import { mountSvgRoot } from '../../../core/svg';

export const COLORS = {
  first: '#38bdf8',
  second: '#fb923c',
  weight: '#facc15',
  support: '#4ade80',
  friction: '#c084fc',
};

const STYLE = `
.st-text { fill: var(--c-stage-text); font: 11px var(--font-body); }
.st-muted { fill: var(--c-stage-muted); font: 10.5px var(--font-body); }
.st-strong { fill: var(--c-stage-text); font: 700 11.5px var(--font-body); }
.st-ok { fill: #4ade80; font: 700 12px var(--font-body); }
.st-bad { fill: #f87171; font: 700 11.5px var(--font-body); }
.st-halo { paint-order: stroke; stroke: var(--c-stage); stroke-width: 3px; stroke-linejoin: round; }
`;

export function mountSvg(host: HTMLElement, ariaLabel: string) {
  return mountSvgRoot(host, ariaLabel, STYLE);
}

/** Force or torque with one decimal, e.g. 1225.8 -> "1.225,8". */
export const one = (value: number): string => formatFixed(value, 1).replace('-', '−');
