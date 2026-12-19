// Shared drawing and formatting helpers for the Doppler, sound level and beats scenes (SVG, viewBox 0 0 400 300).
// Colors: source orange, observer blue, wavefronts light grey, sum of two tones yellow.
import { formatFixed, formatNumber } from '../../../core/format';
import { speedOfSound } from '../../../core/physics/sound';
import { mountSvgRoot } from '../../../core/svg';

export const COLORS = {
  source: '#fb923c',
  observer: '#38bdf8',
  front: '#cbd5e1',
  first: '#38bdf8',
  second: '#fb923c',
  sum: '#facc15',
  meter: '#22c55e',
};

/** Air temperature used for the speed of sound in this module, degrees C. */
export const AIR_TEMPERATURE_C = 20;
/** Speed of sound in air at 20 degrees C, m/s (331.3 sqrt(1 + T/273.15) from core/physics/sound.ts, about 343.2 m/s). */
export const SOUND_SPEED = speedOfSound(AIR_TEMPERATURE_C);

const STYLE = `
.dp-text { fill: var(--c-stage-text); font: 11px var(--font-body); }
.dp-muted { fill: var(--c-stage-muted); font: 10.5px var(--font-body); }
.dp-strong { fill: var(--c-stage-text); font: 700 11.5px var(--font-body); }
.dp-halo { paint-order: stroke; stroke: var(--c-stage); stroke-width: 3px; stroke-linejoin: round; }
.dp-front { fill: none; stroke: ${COLORS.front}; stroke-width: 1.4; opacity: 0.75; }
.dp-axis { stroke: var(--c-stage-muted); stroke-width: 1.2; fill: none; }
.dp-guide { stroke: var(--c-stage-muted); stroke-width: 1; stroke-dasharray: 3 3; fill: none; }
.dp-panel { fill: none; stroke: var(--c-stage-muted); stroke-width: 1; opacity: 0.6; }
.dp-wave { fill: none; stroke-width: 1.4; stroke-linejoin: round; }
.dp-sum { fill: none; stroke: ${COLORS.sum}; stroke-width: 2; stroke-linejoin: round; }
`;

export function mountSvg(host: HTMLElement, ariaLabel: string) {
  return mountSvgRoot(host, ariaLabel, STYLE);
}

/** Signed value inside a formula: negative numbers in parentheses with a real minus sign, e.g. -30 -> "(−30)". */
export function signed(value: number, digits = 0): string {
  const text = plain(value, digits);
  return text.startsWith('−') ? `(${text})` : text;
}

/** Signed value for a label or readout with a real minus sign: "−30", "0", "20" (values that round to zero show "0"). */
export function plain(value: number, digits = 0): string {
  const rounded = Number(value.toFixed(digits));
  const text = formatNumber(Math.abs(rounded), digits);
  return rounded < 0 ? `−${text}` : text;
}

/** Speed of sound as shown everywhere in the module: "343,2". */
export const SOUND_SPEED_TEXT = formatFixed(SOUND_SPEED, 1);

export const fmt = (v: number) => v.toFixed(1);
