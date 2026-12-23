// Shared scene root, styles, energy-diagram helper and photon colors for the atom scenes (SVG, viewBox 0 0 400 300).
// Everything is positioned from plain numbers so no element can leave the stage.
import { lightRgb } from '../../../core/color';
import { formatFixed, formatNumber } from '../../../core/format';
import { visibleColor } from '../../../core/physics/em';
import { HYDROGEN_IONIZATION_EV } from '../../../core/physics/constants';
import { levelEnergy } from '../../../core/physics/atom';
import { mountSvgRoot, svgEl } from '../../../core/svg';

export const LEVELS = [1, 2, 3, 4, 5, 6];

export const COLORS = {
  electron: '#facc15',
  nucleus: '#f97316',
  picked: '#38bdf8',
  uv: [196, 181, 253] as [number, number, number], // marker color for ultraviolet (not visible)
  ir: [252, 165, 165] as [number, number, number], // marker color for infrared (not visible)
};

const STYLE = `
.at-text { fill: var(--c-stage-text); font: 11px var(--font-body); }
.at-muted { fill: var(--c-stage-muted); font: 10px var(--font-body); }
.at-strong { fill: var(--c-stage-text); font: 700 11.5px var(--font-body); }
.at-halo { paint-order: stroke; stroke: var(--c-stage); stroke-width: 3px; stroke-linejoin: round; }
.at-dash { stroke: var(--c-stage-muted); stroke-width: 1; stroke-dasharray: 3 3; fill: none; }
.at-axis { stroke: var(--c-stage-muted); stroke-width: 1; fill: none; }
`;

export function mountSvg(host: HTMLElement, ariaLabel: string): { root: HTMLDivElement; svg: SVGSVGElement } {
  return mountSvgRoot(host, ariaLabel, STYLE);
}

/** Level energy as shown on screen, e.g. -3.3996 -> "−3,40" (2 decimals, true minus sign). */
export function energyText(ev: number): string {
  return formatFixed(ev, 2).replace('-', '−');
}

/** Wavelength in nm as shown on screen: 1 decimal below 1000 nm, none above, e.g. 656.46 -> "656,5", 1875.6 -> "1.876". */
export function nmText(nm: number): string {
  return formatNumber(nm, nm < 1000 ? 1 : 0);
}

const SUPERSCRIPT: Record<string, string> = { '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹', '-': '⁻' };

/** Scientific notation keeping trailing zeros of the mantissa, e.g. (6.0e-11, 1) -> "6,0 × 10⁻¹¹". */
export function sci(value: number, digits: number): string {
  if (!Number.isFinite(value)) return '–';
  if (value === 0) return '0';
  const [mantissa, exponent] = value.toExponential(digits).split('e');
  return `${formatFixed(Number(mantissa), digits)} × 10${String(Number(exponent)).split('').map((c) => SUPERSCRIPT[c] ?? c).join('')}`;
}

/** Value with 3 significant digits in plain notation between 0.01 and 1000, scientific outside, e.g. 22.08 -> "22,1". */
export function sig3(value: number): string {
  if (!Number.isFinite(value) || value === 0) return '0';
  const magnitude = Math.abs(value);
  if (magnitude < 0.01 || magnitude >= 1000) return sci(value, 2);
  const digits = Math.max(0, 2 - Math.floor(Math.log10(magnitude) + 1e-9));
  return formatFixed(value, digits);
}

/**
 * Color of light of wavelength nm: the color name from em.visibleColor (380 to 750 nm) with the approximate display color,
 * or a marker color for ultraviolet and infrared (not visible, so only a marker).
 */
export function photonColor(nm: number): { css: string; name: string | null; region: 'ultraungu' | 'tampak' | 'inframerah' } {
  const name = visibleColor(nm * 1e-9);
  const rgb = name ? lightRgb(nm) : nm < 380 ? COLORS.uv : COLORS.ir;
  return { css: `#${rgb.map((part) => Math.round(part).toString(16).padStart(2, '0')).join('')}`, name, region: name ? 'tampak' : nm < 380 ? 'ultraungu' : 'inframerah' };
}

export interface Diagram {
  /** px of the level line with the given energy (eV): yTop is E = 0, yBottom is n = 1. */
  y(ev: number): number;
  /** Highlights the picked levels (color per level) and places their labels apart from each other. */
  highlight(picked: Map<number, string>): void;
}

const LABEL_GAP = 11;

/** Height (px) of a level energy (eV) between yTop (E = 0) and yBottom (n = 1), linear in the energy. */
export const energyHeight = (ev: number, yTop: number, yBottom: number): number => yTop + (-ev / HYDROGEN_IONIZATION_EV) * (yBottom - yTop);

/**
 * Heights of the labels of an energy diagram. The upper levels crowd together, so only levels 1 to 3 and the picked ones get
 * labels, at least LABEL_GAP apart; the label of the ionisation line is left out when they need its place.
 */
export function placeLabels(isPicked: (n: number) => boolean, y: (ev: number) => number): { heights: Map<number, number>; crowdsTop: boolean } {
  const labeled = LEVELS.filter((n) => isPicked(n) || n <= 3);
  const crowdsTop = labeled.some((n) => y(levelEnergy(n)) - y(0) < LABEL_GAP);
  let previousY = crowdsTop ? -Infinity : y(0);
  const heights = new Map<number, number>();
  for (const n of [...labeled].sort((a, b) => b - a)) { // top to bottom = high n to low n
    previousY = Math.max(y(levelEnergy(n)), previousY + LABEL_GAP);
    heights.set(n, previousY);
  }
  return { heights, crowdsTop };
}

/**
 * Hydrogen energy-level diagram for n = 1 to 6 with the ionisation line (E = 0). Linear energy scale, so the upper levels
 * crowd together (see placeLabels).
 */
export function createDiagram(svg: SVGSVGElement, box: { x0: number; x1: number; yTop: number; yBottom: number }): Diagram {
  const y = (ev: number): number => energyHeight(ev, box.yTop, box.yBottom);
  const ionLine = svgEl('line', { class: 'at-dash', x1: box.x0, x2: box.x1, y1: box.yTop, y2: box.yTop });
  const ionLabels = [
    svgEl('text', { class: 'at-muted', x: box.x0 - 5, y: box.yTop + 3.5, 'text-anchor': 'end' }, 'n = ∞'),
    svgEl('text', { class: 'at-muted', x: box.x1 + 5, y: box.yTop + 3.5 }, '0 eV'),
  ];
  const lines = new Map<number, SVGLineElement>();
  const nLabels = new Map<number, SVGTextElement>();
  const eLabels = new Map<number, SVGTextElement>();
  for (const n of LEVELS) {
    const ly = y(levelEnergy(n));
    lines.set(n, svgEl('line', { x1: box.x0, x2: box.x1, y1: ly, y2: ly, stroke: 'var(--c-stage-muted)', 'stroke-width': 1.5 }));
    nLabels.set(n, svgEl('text', { class: 'at-muted', x: box.x0 - 5, 'text-anchor': 'end' }, `n = ${n}`));
    eLabels.set(n, svgEl('text', { class: 'at-muted', x: box.x1 + 5 }, `${energyText(levelEnergy(n))} eV`));
  }
  svg.append(ionLine, ...ionLabels, ...LEVELS.flatMap((n) => [lines.get(n)!, nLabels.get(n)!, eLabels.get(n)!]));

  return {
    y,
    highlight(picked) {
      const { heights: labelY, crowdsTop } = placeLabels((n) => picked.has(n), y);
      ionLabels.forEach((label) => { label.style.display = crowdsTop ? 'none' : ''; });
      for (const n of LEVELS) {
        const color = picked.get(n);
        lines.get(n)!.setAttribute('stroke', color ?? 'var(--c-stage-muted)');
        lines.get(n)!.setAttribute('stroke-width', color ? '3' : '1.5');
        const shown = labelY.has(n);
        for (const label of [nLabels.get(n)!, eLabels.get(n)!]) {
          label.style.display = shown ? '' : 'none';
          if (shown) label.setAttribute('y', (labelY.get(n)! + 3.5).toFixed(1));
          label.setAttribute('class', color ? 'at-text' : 'at-muted');
        }
      }
    },
  };
}
