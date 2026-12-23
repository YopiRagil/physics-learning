// Shared drawing helpers for the circular-motion scenes (SVG, viewBox 0 0 400 300; the pictures are 3D): clamped
// labels, number formatting and the note about scaled time.
// Colors: velocity blue, centripetal force / acceleration orange, friction green, normal force blue, weight light grey.
import { mountSvgRoot } from '../../../core/svg';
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
.ci-track { fill: none; stroke: var(--c-stage-muted); stroke-width: 1; }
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
