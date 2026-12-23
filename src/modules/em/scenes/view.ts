// Shared scene root, colors and number formatting for the three electromagnetic-wave scenes (SVG, viewBox 0 0 400 300).
// Colors: blue = electric field E, orange = magnetic field B, yellow = the source or light, grey = reference marks.
import { formatFixed, formatSci } from '../../../core/format';
import { mountSvgRoot } from '../../../core/svg';

export const COLORS = { blue: '#38bdf8', orange: '#fb923c', yellow: '#facc15', grey: '#94a3b8' };

const STYLE = `
.em-text { fill: var(--c-stage-text); font: 12px var(--font-body); }
.em-muted { fill: var(--c-stage-muted); font: 10.5px var(--font-body); }
.em-strong { fill: var(--c-stage-text); font: 700 12px var(--font-body); }
.em-big { fill: var(--c-stage-text); font: 700 13px var(--font-body); }
.em-onbar { fill: #0f172a; font: 700 10px var(--font-body); }
.em-halo { paint-order: stroke; stroke: var(--c-stage); stroke-width: 3px; stroke-linejoin: round; }
.em-axis { stroke: var(--c-stage-muted); stroke-width: 1; fill: none; }
.em-guide { stroke: var(--c-stage-muted); stroke-width: 1; stroke-dasharray: 3 3; fill: none; }
`;

export function mountSvg(host: HTMLElement, ariaLabel: string): { root: HTMLDivElement; svg: SVGSVGElement } {
  return mountSvgRoot(host, ariaLabel, STYLE);
}

/** A value with about `digits` significant digits (scientific notation for very small or very large values). */
export function formatSig(value: number, digits = 3): string {
  if (value === 0) return '0';
  const magnitude = Math.floor(Math.log10(Math.abs(value)));
  if (magnitude < -2 || magnitude >= 6) return formatSci(value, digits - 1);
  const rounded = Number(value.toPrecision(digits));
  return formatFixed(rounded, Math.max(0, digits - 1 - magnitude));
}

export interface Scaled {
  value: string;
  unit: string;
}

type UnitTable = readonly (readonly [scale: number, unit: string])[];

const LENGTH_UNITS: UnitTable = [[1e3, 'km'], [1, 'm'], [1e-3, 'mm'], [1e-6, 'μm'], [1e-9, 'nm'], [1e-12, 'pm'], [1e-15, 'fm']];
const TIME_UNITS: UnitTable = [[1, 's'], [1e-3, 'ms'], [1e-6, 'μs'], [1e-9, 'ns'], [1e-12, 'ps'], [1e-15, 'fs']];
const FREQUENCY_UNITS: UnitTable = [[1e21, 'ZHz'], [1e18, 'EHz'], [1e15, 'PHz'], [1e12, 'THz'], [1e9, 'GHz'], [1e6, 'MHz'], [1e3, 'kHz'], [1, 'Hz']];

/** Picks the largest unit in which the value, rounded to 3 significant digits, is at least 1 (the smallest unit otherwise). */
function scaled(value: number, units: UnitTable): Scaled {
  const [scale, unit] = units.find(([s]) => Number((value / s).toPrecision(3)) >= 1) ?? units[units.length - 1];
  return { value: formatSig(value / scale), unit };
}

export const formatLength = (meters: number): Scaled => scaled(meters, LENGTH_UNITS);
export const formatTime = (seconds: number): Scaled => scaled(seconds, TIME_UNITS);
export const formatFrequency = (hertz: number): Scaled => scaled(hertz, FREQUENCY_UNITS);

/** "value unit" in one string. */
export function joined(s: Scaled): string {
  return `${s.value} ${s.unit}`;
}
