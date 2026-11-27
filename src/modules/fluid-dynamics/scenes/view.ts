// Scene root and shared styles for the three fluid-dynamics scenes (SVG, viewBox 0 0 400 300).
import { LIQUIDS } from '../../../core/physics/constants';
import { svgEl } from '../../../core/svg';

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

/** Fill color of a liquid choice. */
export function liquidColor(id: string): string {
  return findLiquid(id)?.color ?? '#38bdf8';
}

const STYLE = `
.fd-text { fill: var(--c-stage-text); font: 12px var(--font-body); }
.fd-muted { fill: var(--c-stage-muted); font: 10.5px var(--font-body); }
.fd-strong { fill: var(--c-stage-text); font: 700 12px var(--font-body); }
.fd-warn { fill: #fbbf24; font: 700 11px var(--font-body); }
.fd-wall { stroke: var(--c-stage-muted); stroke-width: 2.5; fill: none; stroke-linejoin: round; stroke-linecap: round; }
.fd-dim { stroke: var(--c-stage-muted); stroke-width: 1; stroke-dasharray: 3 3; fill: none; }
.fd-floor { stroke: var(--c-ground); stroke-width: 3; }
.fd-arrow { fill: var(--c-force); }
.fd-dot { fill: #e0f2fe; }
.fd-axis { stroke: var(--c-stage-muted); stroke-width: 1; fill: none; }
`;

/** Creates the scene root with shared styles and an empty SVG. */
export function mountSvg(host: HTMLElement, ariaLabel: string): { root: HTMLDivElement; svg: SVGSVGElement } {
  const root = document.createElement('div');
  root.style.cssText = 'width:100%;height:100%;';
  const style = document.createElement('style');
  style.textContent = STYLE;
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
