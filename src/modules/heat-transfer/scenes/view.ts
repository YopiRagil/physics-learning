// Shared data, drawing and formatting helpers for the heat-transfer scenes (SVG, viewBox 0 0 400 300). Everything is
// positioned from plain numbers so no element can leave the stage. Colors: hot red, cold blue, heat flow orange.
// Conductivities k and convection coefficients h are rounded textbook values (see docs/specs/2026-12-19-heat-transfer-design.md).
import { lightRgb } from '../../../core/color';
import { formatFixed } from '../../../core/format';
import { mountSvgRoot } from '../../../core/svg';
import { shade, type Vec3, type View3d } from '../../../core/view3d';

export const COLORS = {
  hot: '#f87171',
  cold: '#38bdf8',
  heat: '#fb923c',
  profile: '#facc15',
};

export interface Material {
  id: string;
  name: string;
  /** Thermal conductivity, W/(m K), rounded textbook value. */
  k: number;
}

/** Rod materials (Dasar). */
export const ROD_MATERIALS: Material[] = [
  { id: 'copper', name: 'Tembaga', k: 400 },
  { id: 'aluminium', name: 'Aluminium', k: 237 },
  { id: 'iron', name: 'Besi', k: 80 },
  { id: 'glass', name: 'Kaca', k: 1.0 },
  { id: 'wood', name: 'Kayu', k: 0.15 },
  { id: 'styrofoam', name: 'Styrofoam', k: 0.033 },
];

/** Wall materials (Menengah). */
export const WALL_MATERIALS: Material[] = [
  { id: 'brick', name: 'Batu bata', k: 0.8 },
  { id: 'glass', name: 'Kaca', k: 1.0 },
  { id: 'wood', name: 'Kayu', k: 0.15 },
  { id: 'styrofoam', name: 'Styrofoam', k: 0.033 },
];

export interface AirFlow {
  id: string;
  name: string;
  /** Convection coefficient, W/(m^2 K), order of magnitude only. */
  h: number;
}

/** Outside air conditions (Menengah). */
export const AIR_FLOWS: AirFlow[] = [
  { id: 'still', name: 'Udara diam', h: 10 },
  { id: 'breeze', name: 'Angin sepoi', h: 25 },
  { id: 'wind', name: 'Angin kencang', h: 50 },
];

export function findMaterial(list: Material[], id: string): Material {
  return list.find((m) => m.id === id) ?? list[0];
}

export function findAir(id: string): AirFlow {
  return AIR_FLOWS.find((a) => a.id === id) ?? AIR_FLOWS[0];
}

const STYLE = `
.ht-text { fill: var(--c-stage-text); font: 11px var(--font-body); }
.ht-muted { fill: var(--c-stage-muted); font: 10px var(--font-body); }
.ht-strong { fill: var(--c-stage-text); font: 700 11.5px var(--font-body); }
.ht-halo { paint-order: stroke; stroke: var(--c-stage); stroke-width: 3px; stroke-linejoin: round; }
.ht-axis { stroke: var(--c-stage-muted); stroke-width: 1.2; fill: none; }
.ht-grid { stroke: var(--c-stage-muted); stroke-width: 0.5; opacity: 0.35; }
.ht-dash { stroke: var(--c-stage-muted); stroke-width: 1; stroke-dasharray: 3 3; fill: none; }
.ht-frame { fill: none; stroke: var(--c-stage-muted); stroke-width: 1; }
.ht-profile { fill: none; stroke: ${COLORS.profile}; stroke-width: 2.5; stroke-linejoin: round; }
`;

export function mountSvg(host: HTMLElement, ariaLabel: string) {
  return mountSvgRoot(host, ariaLabel, STYLE);
}

/** SVG number attribute with one decimal. */
export const px = (value: number): string => value.toFixed(1);

const SUPERSCRIPT_DIGITS = '⁰¹²³⁴⁵⁶⁷⁸⁹';

/** Integer as superscript text, e.g. -5 -> "⁻⁵", 7 -> "⁷". */
export function superscript(n: number): string {
  return String(n).split('').map((c) => (c === '-' ? '⁻' : SUPERSCRIPT_DIGITS[Number(c)])).join('');
}

/**
 * Three significant figures with Indonesian decimals; scientific notation below 0.001 and from 100 000.
 * E.g. 1.25 -> "1,25", 64 -> "64,0", 0.00528 -> "0,00528", 303030 -> "3,03 × 10⁵", 6.6e-5 -> "6,60 × 10⁻⁵", 1515.2 -> "1.515".
 */
export function sig3(value: number): string {
  const abs = Math.abs(value);
  if (abs === 0) return '0';
  if (abs < 1e-3 || abs >= 1e5) {
    const [mantissa, exponent] = value.toExponential(2).split('e');
    return `${formatFixed(Number(mantissa), 2).replace('-', '−')} × 10${superscript(Number(exponent))}`;
  }
  const digits = Math.max(0, 2 - Math.floor(Math.log10(abs)));
  return formatFixed(value, digits).replace('-', '−');
}

/** Four significant figures; scientific notation from 100 000 W. E.g. 459.3, 45.93, 893.1, 6.417 × 10⁷, 0. */
export function sig4(value: number): string {
  const abs = Math.abs(value);
  if (abs === 0) return '0';
  if (abs >= 1e5) {
    const [mantissa, exponent] = value.toExponential(3).split('e');
    return `${formatFixed(Number(mantissa), 3)} × 10${superscript(Number(exponent))}`;
  }
  return formatFixed(value, Math.max(0, 3 - Math.floor(Math.log10(abs)))).replace('-', '−');
}

/** Rounded textbook value as shown on screen, e.g. 0.033 -> "0,033", 1 -> "1,0", 400 -> "400". */
export function kText(value: number): string {
  if (value >= 10) return formatFixed(value, 0);
  if (value >= 1) return formatFixed(value, 1);
  return String(value).replace('.', ',');
}

/** Wavelength as shown on screen: nm with one decimal below 1 µm, µm with four significant figures from 1 µm. */
export function wavelengthText(meters: number): { value: string; unit: string } {
  const nm = meters * 1e9;
  if (nm < 1000) return { value: formatFixed(nm, 1), unit: 'nm' };
  const um = meters * 1e6;
  return { value: formatFixed(um, um < 10 ? 3 : 2), unit: 'µm' };
}

/** Color between cold blue (fraction 0) and hot red (fraction 1), clamped, as "#rrggbb". */
export function tempColor(fraction: number): string {
  const f = Math.min(1, Math.max(0, fraction));
  return toHex([56, 189, 248].map((v, i) => v + ([248, 113, 113][i] - v) * f));
}

/** "#rrggbb" of three channel values 0..255. */
export function toHex(rgb: number[]): string {
  return `#${rgb.map((v) => Math.round(v).toString(16).padStart(2, '0')).join('')}`;
}

/** Approximate display color of visible light of wavelength nm as "#rrggbb" (only an approximation). */
export const lightHex = (nm: number): string => toHex(lightRgb(nm));

/** Solid round rod along x from x0 to x1 with its axis through the origin; colorAt runs from 0 (x0) to 1 (x1). */
export function rod(view: View3d, x0: number, x1: number, radius: number, colorAt: (along: number) => string): void {
  const facets = 14;
  const parts = 10;
  const middle = view.at([0, 0, 0]).depth;
  const point = (along: number, angle: number): Vec3 => [x0 + (x1 - x0) * along, radius * Math.sin(angle), radius * Math.cos(angle)];
  for (let i = 0; i < facets; i += 1) {
    const [a0, a1] = [(2 * Math.PI * i) / facets, (2 * Math.PI * (i + 1)) / facets];
    const angle = (a0 + a1) / 2;
    if (view.at([0, Math.sin(angle), Math.cos(angle)]).depth <= middle) continue; // turned away from the viewer
    const light = 0.8 + 0.3 * Math.sin(angle);
    for (let k = 0; k < parts; k += 1) {
      const [p0, p1] = [k / parts, (k + 1) / parts];
      view.face([point(p0, a0), point(p1, a0), point(p1, a1), point(p0, a1)], shade(colorAt((p0 + p1) / 2), light));
    }
  }
}
