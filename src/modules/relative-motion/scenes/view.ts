// Shared drawing and formatting helpers for the relative-motion scenes (SVG, viewBox 0 0 400 300). Everything is positioned
// from plain numbers so nothing leaves the stage. Colors: body A / boat / rain blue, body B / car orange, current cyan,
// relative velocity yellow (the result the learner should look at).
import { formatFixed } from '../../../core/format';
import { arrowPoints, mountSvgRoot, svgEl } from '../../../core/svg';

export const COLORS = {
  a: '#38bdf8',
  b: '#fb923c',
  current: '#22d3ee',
  relative: '#facc15',
  ground: '#e2e8f0',
};

const STYLE = `
.rm-text { fill: var(--c-stage-text); font: 11px var(--font-body); }
.rm-muted { fill: var(--c-stage-muted); font: 10.5px var(--font-body); }
.rm-strong { fill: var(--c-stage-text); font: 700 11.5px var(--font-body); }
.rm-warn { fill: #fca5a5; font: 700 11px var(--font-body); }
.rm-halo { paint-order: stroke; stroke: var(--c-stage); stroke-width: 3px; stroke-linejoin: round; }
.rm-road { fill: var(--c-ground); }
.rm-lane { fill: none; stroke: var(--c-stage-muted); stroke-width: 1; stroke-dasharray: 6 5; }
.rm-guide { fill: none; stroke: var(--c-stage-muted); stroke-width: 1; stroke-dasharray: 3 3; }
.rm-frame { fill: none; stroke: var(--c-stage-muted); stroke-width: 1; opacity: 0.6; }
.rm-water { fill: #0e3a5c; }
.rm-bank { fill: #3f5233; }
.rm-path { fill: none; stroke: #facc15; stroke-width: 2; stroke-dasharray: 6 4; }
.rm-zero { fill: none; stroke: #4ade80; stroke-width: 1.5; stroke-dasharray: 4 3; }
.rm-streak { stroke: #93c5fd; stroke-width: 1.4; stroke-linecap: round; opacity: 0.85; }
.rm-arc { fill: none; stroke: var(--c-force); stroke-width: 1.2; }
`;

export function mountSvg(host: HTMLElement, ariaLabel: string) {
  return mountSvgRoot(host, ariaLabel, STYLE);
}

export const clamp = (value: number, lo: number, hi: number): number => Math.min(hi, Math.max(lo, value));

/** Value with 3 significant digits, e.g. 3.6056 -> "3,61", 40 -> "40,0", 240 -> "240"; zero (and float noise) -> "0". */
export function sig3(value: number): string {
  if (!Number.isFinite(value)) return '–';
  if (Math.abs(value) < 1e-9) return '0';
  const digits = Math.min(6, Math.max(0, 2 - Math.floor(Math.log10(Math.abs(value)) + 1e-9)));
  return formatFixed(value, digits);
}

/** Whole metres per second with the sign kept, e.g. -10 -> "−10" (true minus sign), 0 -> "0". */
export function signedInt(value: number): string {
  const rounded = Math.round(value) + 0;
  return rounded < 0 ? `−${formatFixed(-rounded, 0)}` : formatFixed(rounded, 0);
}

/** Signed value with 2 decimals and a true minus sign; float noise and -0 show as "0,00". */
export function signed2(value: number): string {
  const text = formatFixed(value, 2);
  return text.startsWith('-') ? `−${text.slice(1)}` : text;
}

export interface Arrow {
  /** Draws the arrow from (x0, y0) to its tip (x1, y1); a zero-length arrow is hidden. */
  set(x0: number, y0: number, x1: number, y1: number): boolean;
  hide(): void;
}

/** A filled arrow polygon added to `parent`. set() returns false when the arrow is too short to draw. */
export function createArrow(parent: SVGElement, color: string, thickness = 4): Arrow {
  const el = svgEl('polygon', { fill: color });
  parent.append(el);
  return {
    set(x0, y0, x1, y1) {
      const points = arrowPoints(x0, y0, x1, y1, thickness);
      el.setAttribute('points', points);
      el.setAttribute('visibility', points ? 'visible' : 'hidden');
      return points !== '';
    },
    hide() {
      el.setAttribute('visibility', 'hidden');
    },
  };
}

/** Rough text width in drawing units (bold 11.5 px or regular 10.5 px), used only to keep labels on the stage. */
export function textWidth(text: string, bold = true): number {
  return text.length * (bold ? 6.4 : 5.6);
}

/** Puts `text` centred at (x, y), shifted so the whole label stays between xMin and xMax (default: the stage). */
export function placeLabel(el: SVGTextElement, text: string, x: number, y: number, bold = true, xMin = 4, xMax = 396): void {
  const half = textWidth(text, bold) / 2;
  el.textContent = text;
  el.setAttribute('text-anchor', 'middle');
  el.setAttribute('x', clamp(x, xMin + half, xMax - half).toFixed(1));
  el.setAttribute('y', clamp(y, 12, 294).toFixed(1));
}

export function setLine(el: SVGLineElement, x1: number, y1: number, x2: number, y2: number): void {
  el.setAttribute('x1', x1.toFixed(1));
  el.setAttribute('y1', y1.toFixed(1));
  el.setAttribute('x2', x2.toFixed(1));
  el.setAttribute('y2', y2.toFixed(1));
}

export function show(el: SVGElement, visible: boolean): void {
  el.setAttribute('visibility', visible ? 'visible' : 'hidden');
}

/** A side-view car (no lettering, so it can be mirrored) facing +x (right), drawn around (0, 0) = middle of the road contact line; translate the group to place it. */
export function carShape(color: string, stroke: string): SVGGElement {
  const group = svgEl('g');
  group.append(
    svgEl('rect', { x: -22, y: -16, width: 44, height: 11, rx: 3, fill: color, stroke, 'stroke-width': 1.2 }),
    svgEl('path', { d: 'M -13 -16 L -9 -24 L 7 -24 L 13 -16 Z', fill: color, stroke, 'stroke-width': 1.2 }),
    svgEl('path', { d: 'M 8 -23 L 12 -16.5 L 1 -16.5 L 1 -23 Z', fill: '#e2e8f0', opacity: 0.8 }),
    svgEl('circle', { cx: -12, cy: -4, r: 4, fill: '#1e293b', stroke: '#94a3b8', 'stroke-width': 1 }),
    svgEl('circle', { cx: 12, cy: -4, r: 4, fill: '#1e293b', stroke: '#94a3b8', 'stroke-width': 1 }),
  );
  return group;
}

/**
 * Writes "base" + subscript "sub" + "tail" into `el` (e.g. v, AB, " = 10 m/s") centred at (x, y) and kept between xMin and xMax.
 * Returns the estimated width.
 */
export function placeSubLabel(el: SVGTextElement, base: string, sub: string, tail: string, x: number, y: number, xMin = 4, xMax = 396): number {
  el.replaceChildren(base, svgEl('tspan', { 'font-size': '75%', dy: 3 }, sub), svgEl('tspan', { dy: -3 }, tail.replace(/^ /, '\u00a0')));
  const width = textWidth(base + tail, true) + textWidth(sub, true) * 0.75;
  const half = width / 2;
  el.setAttribute('text-anchor', 'middle');
  el.setAttribute('x', clamp(x, xMin + half, xMax - half).toFixed(1));
  el.setAttribute('y', clamp(y, 12, 294).toFixed(1));
  return width;
}
