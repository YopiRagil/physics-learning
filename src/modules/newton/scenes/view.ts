// Scene root, shared styles and colors for the three Newton scenes (SVG, viewBox 0 0 400 300; the pictures are 3D).
// Arrow colors are the same everywhere: applied force yellow, weight pink, normal green, friction purple, tension blue.
import { mountSvgRoot } from '../../../core/svg';

const STYLE = `
.nw-text { fill: var(--c-stage-text); font: 12px var(--font-body); }
.nw-muted { fill: var(--c-stage-muted); font: 10.5px var(--font-body); }
.nw-strong { fill: var(--c-stage-text); font: 700 12px var(--font-body); }
.nw-halo { paint-order: stroke; stroke: var(--c-stage); stroke-width: 3px; stroke-linejoin: round; }
`;

export function mountSvg(host: HTMLElement, ariaLabel: string) {
  return mountSvgRoot(host, ariaLabel, STYLE);
}

export const COLORS = {
  applied: '#facc15',
  weight: '#fb7185',
  normal: '#4ade80',
  friction: '#c084fc',
  tension: '#38bdf8',
  block: '#f97316',
  blockB: '#3b82f6',
  ground: '#475569',
  table: '#64748b',
  string: '#e2e8f0',
};
