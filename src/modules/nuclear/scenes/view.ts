// Shared drawing helpers for the nuclear scenes (SVG, viewBox 0 0 400 300): text styles, colors, the run-time note and a
// small linear plot frame. Everything is positioned from plain numbers so no element can leave the stage.
import { formatNumber, formatSci } from '../../../core/format';
import { mountSvgRoot, svgEl } from '../../../core/svg';

const STYLE = `
.nu-text { fill: var(--c-stage-text); font: 12px var(--font-body); }
.nu-muted { fill: var(--c-stage-muted); font: 10.5px var(--font-body); }
.nu-strong { fill: var(--c-stage-text); font: 700 12px var(--font-body); }
.nu-halo { paint-order: stroke; stroke: var(--c-stage); stroke-width: 3px; stroke-linejoin: round; }
.nu-axis { stroke: var(--c-stage-muted); stroke-width: 1; fill: none; }
.nu-curve { fill: none; stroke-width: 2.5; stroke-linejoin: round; stroke-linecap: round; }
`;

export const COLORS = {
  theory: '#fb923c',
  sample: '#38bdf8',
  proton: '#ef4444',
  neutron: '#38bdf8',
  highlight: '#facc15',
};

export function mountSvg(host: HTMLElement, ariaLabel: string) {
  return mountSvgRoot(host, ariaLabel, STYLE);
}

/** Real seconds a full run takes; the simulated time is stretched or squeezed to fit, and the screen says so. */
export const REAL_SECONDS = 13;

/** One sentence telling the learner how the simulated time relates to real time (empty when they are about equal). */
export function rateNote(rate: number): string {
  if (Math.abs(rate - 1) < 0.05) return '';
  const factor = rate < 1 ? 1 / rate : rate;
  const digits = factor >= 10 ? 0 : 1;
  return `Waktu pada layar berjalan ${formatNumber(factor, digits)} kali lebih ${rate < 1 ? 'lambat' : 'cepat'} dari waktu sebenarnya supaya gerakannya mudah diikuti.`;
}

/** A positive quantity: plain number for ordinary sizes, scientific notation when very large or very small (never "0" for a nonzero value). */
export function quantity(value: number): string {
  if (value === 0) return '0';
  if (value >= 1e5 || value < 0.01) return formatSci(value, 2);
  if (value >= 1000) return formatNumber(value, 0);
  if (value >= 100) return formatNumber(value, 1);
  return formatNumber(value, 2);
}

/** A plot box with a frame; callers add ticks and curves. */
export interface Box {
  x: number;
  y: number;
  width: number;
  height: number;
}

/** A tick label and its short tick mark on the bottom axis of a box. */
export function bottomTick(box: Box, px: number, label: string): SVGElement[] {
  const bottom = box.y + box.height;
  return [
    svgEl('line', { class: 'nu-axis', x1: px, y1: bottom, x2: px, y2: bottom + 3 }),
    svgEl('text', { class: 'nu-muted', x: px, y: bottom + 14, 'text-anchor': 'middle' }, label),
  ];
}

/** A horizontal grid line with its label on the left of a box. */
export function leftTick(box: Box, py: number, label: string, strong: boolean): SVGElement[] {
  return [
    svgEl('line', { class: 'nu-axis', x1: box.x, y1: py, x2: box.x + box.width, y2: py, 'stroke-opacity': strong ? 0.9 : 0.25 }),
    svgEl('text', { class: 'nu-muted', x: box.x - 4, y: py + 3.5, 'text-anchor': 'end' }, label),
  ];
}

/** Frame of a plot box. */
export function frame(box: Box): SVGElement {
  return svgEl('rect', { x: box.x, y: box.y, width: box.width, height: box.height, fill: 'none', stroke: 'var(--c-border)', 'stroke-opacity': 0.5 });
}
