// Scene root, shared styles and photon colors for the three quantum scenes (SVG, 400x300).
import { lightRgb } from '../../../core/color';
import { mountSvgRoot } from '../../../core/svg';

export const COLORS: {
  electron: string;
  curve: string;
  warn: string;
  uv: [number, number, number];
  ir: [number, number, number];
} = {
  electron: '#facc15',
  curve: '#38bdf8',
  warn: '#f87171',
  uv: [196, 181, 253], // marker color for ultraviolet (not visible)
  ir: [252, 165, 165], // marker color for infrared (not visible)
};

const STYLE = `
.qm-text { fill: var(--c-stage-text); font: 12px var(--font-body); }
.qm-muted { fill: var(--c-stage-muted); font: 10.5px var(--font-body); }
.qm-strong { fill: var(--c-stage-text); font: 700 12px var(--font-body); }
.qm-axis { stroke: var(--c-stage-muted); stroke-width: 1; fill: none; }
.qm-tick { stroke: var(--c-stage-muted); stroke-width: 1; }
.qm-dim { stroke: var(--c-stage-muted); stroke-width: 1; stroke-dasharray: 3 3; fill: none; }
.qm-halo { paint-order: stroke; stroke: var(--c-stage); stroke-width: 3px; stroke-linejoin: round; }
`;

export function mountSvg(host: HTMLElement, ariaLabel: string): { root: HTMLDivElement; svg: SVGSVGElement } {
  return mountSvgRoot(host, ariaLabel, STYLE);
}

/** "#rrggbb" of an [r, g, b] array, for the solids that shade their colour. */
export function hex(rgb: [number, number, number]): string {
  return `#${rgb.map((part) => part.toString(16).padStart(2, '0')).join('')}`;
}

/**
 * Display color of light of wavelength nm: the visible-color approximation for 380 to 780 nm, a violet marker for
 * ultraviolet and a pink marker for infrared (those are not visible, so the color is only a marker).
 * Returns { rgb: [r, g, b], css: 'rgb(r,g,b)', visible }.
 */
export function photonColor(nm: number): { rgb: [number, number, number]; css: string; visible: boolean } {
  const visible = nm >= 380 && nm <= 780;
  const rgb = visible ? lightRgb(nm) : nm < 380 ? COLORS.uv : COLORS.ir;
  return { rgb, css: `rgb(${rgb[0]},${rgb[1]},${rgb[2]})`, visible };
}
