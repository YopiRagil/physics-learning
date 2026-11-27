// Scene root and shared styles for the three Newton scenes (SVG, viewBox 0 0 400 300).
// Arrow colors are the same everywhere: applied force yellow, weight pink, normal green, friction purple, tension blue.
import { mountSvgRoot } from '../../../core/svg';

const STYLE = `
.nw-text { fill: var(--c-stage-text); font: 12px var(--font-body); }
.nw-muted { fill: var(--c-stage-muted); font: 10.5px var(--font-body); }
.nw-strong { fill: var(--c-stage-text); font: 700 12px var(--font-body); }
.nw-floor { stroke: var(--c-ground); stroke-width: 3; }
.nw-tick { stroke: var(--c-stage-muted); stroke-width: 1; }
.nw-block { fill: var(--c-body-b); stroke: #7c2d12; stroke-width: 1.5; }
.nw-block-b { fill: var(--c-body-a); stroke: #1e3a8a; stroke-width: 1.5; }
.nw-surface { fill: #1e293b; stroke: var(--c-stage-muted); stroke-width: 1.5; stroke-linejoin: round; }
.nw-applied { fill: var(--c-force); }
.nw-weight { fill: #fb7185; }
.nw-normal { fill: #4ade80; }
.nw-friction { fill: #c084fc; }
.nw-tension { fill: #38bdf8; }
.nw-string { stroke: var(--c-stage-text); stroke-width: 1.5; fill: none; }
`;

export function mountSvg(host: HTMLElement, ariaLabel: string) {
  return mountSvgRoot(host, ariaLabel, STYLE);
}
