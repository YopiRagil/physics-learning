// Drawing helpers shared by the three fluid-statics scenes (SVG, viewBox 0 0 400 300).
import { LIQUIDS } from '../../../core/physics/constants';
import { svgEl } from '../../../core/svg';

// Shared drawing helpers live in core/svg.js; scenes import them from here.
export { arrowPoints, subLabel, svgEl } from '../../../core/svg';

/** One entry of LIQUIDS in core/physics/constants. */
export interface Liquid {
  id: string;
  name: string;
  density: number;
  color: string;
  source: string;
}

/** Looks a liquid up by choice-slider id; undefined for an unknown id. */
export function findLiquid(id: string): Liquid | undefined {
  return (LIQUIDS as Record<string, Liquid | undefined>)[id];
}

/** Fill color of a liquid choice, e.g. liquidColor('raksa'). */
export function liquidColor(id: string): string {
  return findLiquid(id)?.color ?? '#38bdf8';
}

const STYLE = `
.fs-text { fill: var(--c-stage-text); font: 12px var(--font-body); }
.fs-muted { fill: var(--c-stage-muted); font: 10.5px var(--font-body); }
.fs-strong { fill: var(--c-stage-text); font: 700 12px var(--font-body); }
.fs-wall { stroke: var(--c-stage-muted); stroke-width: 3; fill: none; stroke-linejoin: round; }
.fs-surface { stroke: var(--c-stage-text); stroke-width: 1; stroke-dasharray: 4 3; opacity: 0.6; }
.fs-floor { stroke: var(--c-ground); stroke-width: 3; }
.fs-tick { stroke: var(--c-stage-muted); stroke-width: 1; }
.fs-dim { stroke: var(--c-stage-muted); stroke-width: 1; stroke-dasharray: 3 3; fill: none; }
.fs-cube { fill: var(--c-body-b); stroke: #7c2d12; stroke-width: 1.5; }
.fs-weight { fill: #fb7185; }
.fs-buoy { fill: var(--c-force); }
.fs-normal { fill: #4ade80; }
.fs-liquid { opacity: 0.35; }
.fs-axis { stroke: var(--c-stage-muted); stroke-width: 1; fill: none; }
`;

/** Creates the scene root with shared styles and an empty SVG. `reduceMotion` turns the CSS glide off. */
export function mountSvg(host: HTMLElement, ariaLabel: string, reduceMotion: boolean): { root: HTMLDivElement; svg: SVGSVGElement } {
  const root = document.createElement('div');
  root.style.cssText = 'width:100%;height:100%;';
  const style = document.createElement('style');
  style.textContent = STYLE + (reduceMotion ? '' : '.fs-glide { transition: transform 0.5s ease; }');
  const svg = svgEl('svg', {
    viewBox: '0 0 400 300',
    preserveAspectRatio: 'xMidYMid meet',
    role: 'img',
    'aria-label': ariaLabel,
  });
  svg.style.cssText = 'width:100%;height:100%;display:block;';
  root.append(style, svg);
  host.append(root);
  return { root, svg };
}
