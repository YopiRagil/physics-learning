// Scene root, shared styles and colors for the three magnetism scenes (SVG, 400x300).
import { mountSvgRoot, svgEl } from '../../../core/svg';

export const COLORS = {
  positive: '#ef4444',
  negative: '#3b82f6',
  velocity: '#38bdf8',
  force: '#facc15',
  magnetic: '#ef4444',
  loop: '#f59e0b',
  flux: '#a78bfa',
  emf: '#34d399',
  current: '#e879f9',
};

const STYLE = `
.mg-text { fill: var(--c-stage-text); font: 12px var(--font-body); }
.mg-muted { fill: var(--c-stage-muted); font: 10.5px var(--font-body); }
.mg-strong { fill: var(--c-stage-text); font: 700 12px var(--font-body); }
.mg-axis { stroke: var(--c-stage-muted); stroke-width: 1; fill: none; }
.mg-tick { stroke: var(--c-stage-muted); stroke-width: 1; }
.mg-dim { stroke: var(--c-stage-muted); stroke-width: 1; stroke-dasharray: 3 3; fill: none; }
.mg-halo { paint-order: stroke; stroke: var(--c-stage); stroke-width: 3px; stroke-linejoin: round; }
.mg-field { stroke: var(--c-stage-muted); stroke-width: 1; fill: none; opacity: 0.55; }
`;

export function mountSvg(host: HTMLElement, ariaLabel: string): { root: HTMLDivElement; svg: SVGSVGElement } {
  return mountSvgRoot(host, ariaLabel, STYLE);
}

/**
 * Small crosses (x) marking a field that points into the page, on a grid of the given x and y positions (px).
 * Returns one SVG path.
 */
export function fieldCrosses(xs: number[], ys: number[], size = 3): SVGPathElement {
  const d: string[] = [];
  for (const x of xs) {
    for (const y of ys) d.push(`M${x - size} ${y - size}L${x + size} ${y + size}M${x - size} ${y + size}L${x + size} ${y - size}`);
  }
  return svgEl('path', { class: 'mg-field', d: d.join('') });
}

/** Rounds a positive step up to a 'nice' value of the form 1, 2 or 5 times a power of ten. */
export function niceStep(raw: number): number {
  const exponent = Math.floor(Math.log10(raw));
  const base = raw / 10 ** exponent;
  const nice = base <= 1 ? 1 : base <= 2 ? 2 : base <= 5 ? 5 : 10;
  return nice * 10 ** exponent;
}
