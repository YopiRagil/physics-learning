// Scene root and shared styles for the three thermodynamics scenes (SVG, viewBox 0 0 400 300).
// Colors: heat yellow/red, cold blue, work yellow, internal energy orange.
import { mountSvgRoot } from '../../../core/svg';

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
.th-glass { fill: none; stroke: var(--c-stage-text); stroke-width: 2; stroke-linejoin: round; }
`;

export function mountSvg(host: HTMLElement, ariaLabel: string) {
  return mountSvgRoot(host, ariaLabel, STYLE);
}

/** Linear mix of two #rrggbb colors; t is clamped to 0..1. */
export function mixColor(a: string, b: string, t: number): string {
  const f = Math.min(1, Math.max(0, t));
  const parse = (hex: string): number[] => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  const [r1, g1, b1] = parse(a);
  const [r2, g2, b2] = parse(b);
  const mix = (x: number, y: number): number => Math.round(x + (y - x) * f);
  return `rgb(${mix(r1, r2)},${mix(g1, g2)},${mix(b1, b2)})`;
}

/** Color of a body at temperature `t` between `cold` (blue) and `hot` (orange-red), for drawing only. */
export function temperatureColor(t: number, cold: number, hot: number): string {
  const span = hot - cold;
  return mixColor('#38bdf8', '#f97316', span > 0 ? (t - cold) / span : 0);
}
