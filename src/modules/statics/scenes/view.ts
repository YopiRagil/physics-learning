// Shared drawing and formatting helpers for the statics scenes (SVG, viewBox 0 0 400 300). Everything is positioned from
// plain numbers so no element can leave the stage. Colors: mass 1 / left support blue, mass 2 / right support orange,
// weights yellow, support and contact forces green, friction purple, warnings red.
import { formatFixed } from '../../../core/format';
import { arrowPoints, mountSvgRoot, svgEl } from '../../../core/svg';

export const COLORS = {
  first: '#38bdf8',
  second: '#fb923c',
  weight: '#facc15',
  support: '#4ade80',
  friction: '#c084fc',
  warning: '#f87171',
};

const STYLE = `
.st-text { fill: var(--c-stage-text); font: 11px var(--font-body); }
.st-muted { fill: var(--c-stage-muted); font: 10.5px var(--font-body); }
.st-strong { fill: var(--c-stage-text); font: 700 11.5px var(--font-body); }
.st-ok { fill: #4ade80; font: 700 12px var(--font-body); }
.st-bad { fill: #f87171; font: 700 11.5px var(--font-body); }
.st-halo { paint-order: stroke; stroke: var(--c-stage); stroke-width: 3px; stroke-linejoin: round; }
.st-ground { stroke: var(--c-stage-muted); stroke-width: 2; }
.st-hatch { stroke: var(--c-stage-muted); stroke-width: 1.1; }
.st-plank { fill: #a16207; stroke: #fde68a; stroke-width: 1; }
.st-beam { fill: #64748b; stroke: #cbd5e1; stroke-width: 1; }
.st-pivot { fill: #334155; stroke: var(--c-stage-muted); stroke-width: 1.5; stroke-linejoin: round; }
.st-support { fill: none; stroke: var(--c-stage-muted); stroke-width: 1.5; stroke-linejoin: round; }
.st-tick { stroke: #fde68a; stroke-width: 1; opacity: 0.7; }
.st-guide { stroke: var(--c-stage-muted); stroke-width: 1; stroke-dasharray: 3 3; fill: none; }
.st-balance { stroke: #4ade80; stroke-width: 2; stroke-dasharray: 4 3; fill: none; }
.st-dim { stroke: var(--c-stage-muted); stroke-width: 1.2; fill: none; }
.st-ladder { stroke: #e2e8f0; stroke-width: 4; stroke-linecap: round; }
.st-rung { stroke: #94a3b8; stroke-width: 1.5; }
.st-arc { fill: none; stroke: var(--c-stage-muted); stroke-width: 1.2; }
.st-person { stroke: var(--c-body-b); stroke-width: 3; stroke-linecap: round; fill: none; }
.st-head { fill: var(--c-body-b); }
`;

export function mountSvg(host: HTMLElement, ariaLabel: string) {
  return mountSvgRoot(host, ariaLabel, STYLE);
}

/** Force or torque with one decimal, e.g. 1225.8 -> "1.225,8". */
export const one = (value: number): string => formatFixed(value, 1);

/** SVG number attribute with one decimal. */
export const px = (value: number): string => value.toFixed(1);

/** Horizontal ground line from x0 to x1 at y, hatched below. */
export function ground(svg: SVGSVGElement, x0: number, x1: number, y: number): void {
  svg.append(svgEl('line', { class: 'st-ground', x1: x0, x2: x1, y1: y, y2: y }));
  for (let x = x0 + 8; x <= x1; x += 10) svg.append(svgEl('line', { class: 'st-hatch', x1: x, y1: y, x2: x - 7, y2: y + 7 }));
}

/** Vertical wall line at x from y0 to y1, hatched to the right. */
export function wall(svg: SVGSVGElement, x: number, y0: number, y1: number): void {
  svg.append(svgEl('line', { class: 'st-ground', x1: x, x2: x, y1: y0, y2: y1 }));
  for (let y = y0 + 8; y <= y1; y += 10) svg.append(svgEl('line', { class: 'st-hatch', x1: x, y1: y, x2: x + 7, y2: y - 7 }));
}

export interface Arrow {
  /** Draws the arrow from its tail (x0, y0) to its tip (x1, y1); a zero-length arrow is hidden. */
  set(x0: number, y0: number, x1: number, y1: number): void;
  hide(): void;
}

/** A filled arrow polygon added to `parent`. */
export function createArrow(parent: SVGElement, color: string, thickness = 5): Arrow {
  const el = svgEl('polygon', { fill: color, stroke: '#0f172a', 'stroke-width': 0.6, 'stroke-linejoin': 'round' });
  parent.append(el);
  return {
    set(x0, y0, x1, y1) {
      const points = arrowPoints(x0, y0, x1, y1, thickness);
      el.setAttribute('points', points);
      el.setAttribute('visibility', points ? 'visible' : 'hidden');
    },
    hide() {
      el.setAttribute('visibility', 'hidden');
    },
  };
}

/** Sets the x and y attributes of a text element and its content. */
export function place(text: SVGTextElement, x: number, y: number, content: string): void {
  text.setAttribute('x', px(x));
  text.setAttribute('y', px(y));
  text.setAttribute('visibility', 'visible');
  text.textContent = content;
}

export const clamp = (value: number, lo: number, hi: number): number => Math.min(hi, Math.max(lo, value));
