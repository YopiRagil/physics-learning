// Scene root, shared styles and charge colors for the three electrostatics scenes (SVG, 400x300).
import { mountSvgRoot } from '../../../core/svg';

export const COLORS = {
  positive: '#ef4444',
  negative: '#3b82f6',
  neutral: '#94a3b8',
  field1: '#a78bfa',
  field2: '#34d399',
  total: '#facc15',
};

const STYLE = `
.es-text { fill: var(--c-stage-text); font: 12px var(--font-body); }
.es-muted { fill: var(--c-stage-muted); font: 10.5px var(--font-body); }
.es-strong { fill: var(--c-stage-text); font: 700 12px var(--font-body); }
.es-axis { stroke: var(--c-stage-muted); stroke-width: 1; fill: none; }
.es-tick { stroke: var(--c-stage-muted); stroke-width: 1; }
.es-dim { stroke: var(--c-stage-muted); stroke-width: 1; stroke-dasharray: 3 3; fill: none; }
.es-halo { paint-order: stroke; stroke: var(--c-stage); stroke-width: 3px; stroke-linejoin: round; }
.es-sign { fill: #ffffff; font: 700 17px var(--font-body); }
`;

export function mountSvg(host: HTMLElement, ariaLabel: string): ReturnType<typeof mountSvgRoot> {
  return mountSvgRoot(host, ariaLabel, STYLE);
}

/** Drawing color of a charge by its sign (neutral grey for zero). */
export function chargeColor(q: number): string {
  if (q > 0) return COLORS.positive;
  if (q < 0) return COLORS.negative;
  return COLORS.neutral;
}

/** Sign drawn inside a charge: '+', '−' (a real minus sign) or '0'. */
export function chargeSign(q: number): string {
  if (q > 0) return '+';
  if (q < 0) return '−';
  return '0';
}

/** A signed charge as text with its unit, e.g. '+5 µC', '−2 µC', '0 µC' (value already in the unit shown). */
export function chargeText(value: number, unit: string): string {
  const magnitude = Math.abs(value);
  const sign = value > 0 ? '+' : value < 0 ? '−' : '';
  return `${sign}${magnitude} ${unit}`;
}
