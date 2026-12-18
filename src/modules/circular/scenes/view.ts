// Shared drawing helpers for the circular-motion scenes (SVG, viewBox 0 0 400 300): arrows, clamped labels, number
// formatting and the note about scaled time. Everything is positioned from plain numbers so nothing leaves the stage.
// Colors: velocity blue, centripetal force / acceleration orange, friction green, normal force blue, weight light grey.
import { arrowPoints, mountSvgRoot, svgEl } from '../../../core/svg';
import { formatFixed, formatNumber } from '../../../core/format';

export const COLORS = {
  velocity: '#38bdf8',
  centripetal: '#fb923c',
  friction: '#4ade80',
  normal: '#38bdf8',
  weight: '#e2e8f0',
  warning: '#f87171',
};

const STYLE = `
.ci-muted { fill: var(--c-stage-muted); font: 10.5px var(--font-body); }
.ci-strong { fill: var(--c-stage-text); font: 700 12px var(--font-body); }
.ci-ok { fill: #4ade80; font: 700 12px var(--font-body); }
.ci-bad { fill: #f87171; font: 700 12px var(--font-body); }
.ci-halo { paint-order: stroke; stroke: var(--c-stage); stroke-width: 3px; stroke-linejoin: round; }
.ci-road { fill: none; stroke: var(--c-ground); }
.ci-ground { fill: var(--c-ground); stroke: var(--c-stage-muted); stroke-width: 1.5; stroke-linejoin: round; }
.ci-lane { fill: none; stroke: var(--c-stage-muted); stroke-width: 1; stroke-dasharray: 5 4; }
.ci-guide { fill: none; stroke: var(--c-stage-muted); stroke-width: 1; stroke-dasharray: 3 3; }
.ci-track { fill: none; stroke: var(--c-stage-muted); stroke-width: 1; }
.ci-ball { fill: var(--c-body-b); stroke: #7c2d12; stroke-width: 1.5; }
.ci-car { fill: var(--c-body-a); stroke: #1e3a8a; stroke-width: 1.5; }
.ci-box { fill: #475569; stroke: #94a3b8; stroke-width: 1.5; }
.ci-car-front { fill: #e2e8f0; opacity: 0.85; }
`;

export function mountSvg(host: HTMLElement, ariaLabel: string) {
  return mountSvgRoot(host, ariaLabel, STYLE);
}

export const clamp = (value: number, lo: number, hi: number): number => Math.min(hi, Math.max(lo, value));

/** Real seconds a full run takes; the simulated time is stretched or squeezed to fit, and the screen says so. */
export const REAL_SECONDS = 10;

/** One sentence telling the learner how the simulated time relates to real time (empty when they are about equal). */
export function rateNote(rate: number): string {
  if (Math.abs(rate - 1) < 0.05) return '';
  const factor = rate < 1 ? 1 / rate : rate;
  const digits = factor >= 10 ? 0 : 1;
  return `Waktu pada layar berjalan ${formatNumber(factor, digits)} kali lebih ${rate < 1 ? 'lambat' : 'cepat'} dari waktu sebenarnya supaya gerakannya mudah diikuti.`;
}

/** Force in newtons with enough decimals for the size (0,031 N ... 236,9 N ... 22.500 N). */
export function formatForce(value: number): string {
  if (value < 1) return formatFixed(value, 3);
  if (value < 100) return formatFixed(value, 2);
  if (value < 1000) return formatFixed(value, 1);
  return formatFixed(value, 0);
}

export interface Arrow {
  /** Draws the arrow from (x0, y0) to its tip (x1, y1); a zero-length arrow is hidden. */
  set(x0: number, y0: number, x1: number, y1: number): void;
  hide(): void;
  /** Filled (a force that acts) or outline only (a force that would be needed but is not available). */
  setDashed(dashed: boolean): void;
  el: SVGPolygonElement;
}

/** A filled arrow polygon added to `svg`. */
export function createArrow(svg: SVGSVGElement, color: string, thickness = 5): Arrow {
  const el = svgEl('polygon', { fill: color });
  svg.append(el);
  return {
    el,
    set(x0, y0, x1, y1) {
      const points = arrowPoints(x0, y0, x1, y1, thickness);
      el.setAttribute('points', points);
      el.setAttribute('visibility', points ? 'visible' : 'hidden');
    },
    hide() {
      el.setAttribute('visibility', 'hidden');
    },
    setDashed(dashed) {
      el.setAttribute('fill', dashed ? 'none' : color);
      el.setAttribute('stroke', dashed ? color : 'none');
      el.setAttribute('stroke-width', '1.5');
      el.setAttribute('stroke-dasharray', dashed ? '4 2' : 'none');
    },
  };
}

/** Rough text width in drawing units (font size 12 bold or 10.5 regular), used only to keep labels on the stage. */
export function textWidth(text: string, bold = true): number {
  return text.length * (bold ? 6.6 : 5.6);
}

/** Puts `text` centred at (x, y), shifted if needed so the whole label stays inside the 400x300 stage. */
export function placeLabel(el: SVGTextElement, text: string, x: number, y: number, bold = true): void {
  const half = textWidth(text, bold) / 2;
  el.textContent = text;
  el.setAttribute('text-anchor', 'middle');
  el.setAttribute('x', clamp(x, 4 + half, 396 - half).toFixed(1));
  el.setAttribute('y', clamp(y, 12, 294).toFixed(1));
}

/** Position on a circle of radius `radius` around (cx, cy), angle in rad counter-clockwise from the right (screen y points down). */
export function onCircle(cx: number, cy: number, radius: number, angle: number): { x: number; y: number } {
  return { x: cx + radius * Math.cos(angle), y: cy - radius * Math.sin(angle) };
}

/** Unit tangent of the counter-clockwise motion at `angle` in screen coordinates. */
export function tangent(angle: number): { x: number; y: number } {
  return { x: -Math.sin(angle), y: -Math.cos(angle) };
}
