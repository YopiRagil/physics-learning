// Piezoelectric crystals: charge and voltage from a force, change of length from a voltage, and a quartz tuning fork as a clock.
// SI units unless noted. See docs/specs/2026-12-24-piezoelectric-design.md.
import { VACUUM_PERMITTIVITY } from './constants';

export interface Material {
  name: string;
  /** Piezoelectric coefficient along the force, C/N (also m/V). */
  d: number;
  /** Relative permittivity. */
  kappa: number;
}
export const MATERIALS: Record<string, Material> = {
  quartz: { name: 'Kuarsa', d: 2.3e-12, kappa: 4.5 },
  pzt: { name: 'PZT', d: 374e-12, kappa: 1700 }, // PZT-5A
};

export const AIR_BREAKDOWN = 3e6; // V/m
/** Voltage that makes a spark jump over `gap` metres of air. */
export const sparkVoltage = (gap: number) => AIR_BREAKDOWN * gap;

export const capacitance = (m: Material, area: number, thickness: number) => (VACUUM_PERMITTIVITY * m.kappa * area) / thickness;

/** Charge, voltage and stored electric energy after a force; `extra` is the capacitance connected in parallel. */
export function squeeze(m: Material, force: number, area: number, thickness: number, extra = 0) {
  const charge = m.d * force;
  const own = capacitance(m, area, thickness);
  const voltage = charge / (own + extra);
  return { charge, own, voltage, energy: 0.5 * charge * voltage };
}

/** Change of length with a voltage across the same faces. */
export const stretch = (m: Material, voltage: number) => m.d * voltage;

/** The rod in a gas lighter (example size). */
export const LIGHTER = { area: Math.PI * 0.0025 ** 2, thickness: 0.01 };

// ---- quartz tuning fork ----
export const CLOCK = 32768; // Hz = 2^15
export const BEST_TEMPERATURE = 25; // °C
export const DAY = 86400;
/** Change of the fork's own frequency with temperature, as a fraction. */
export const drift = (temperature: number) => -0.04e-6 * (temperature - BEST_TEMPERATURE) ** 2;
export const ownFrequency = (temperature: number) => CLOCK * (1 + drift(temperature));

/** Vibration compared with exact resonance (series branch of the equivalent circuit). */
export const response = (frequency: number, own: number, q: number) => 1 / Math.sqrt(1 + (q * (frequency / own - own / frequency)) ** 2);
/** Time for the vibration to grow to 63%. */
export const ringTime = (own: number, q: number) => q / (Math.PI * own);

/** Equivalent circuit: example capacitances, the rest follows from the frequency and Q. */
export const MOTIONAL = 3e-15;
export const PLATES = 1.4e-12;
export function equivalent(own: number, q: number) {
  const w = 2 * Math.PI * own;
  return { inductance: 1 / (w * w * MOTIONAL), resistance: 1 / (w * MOTIONAL * q), parallel: own * Math.sqrt(1 + MOTIONAL / PLATES) };
}

/** Lowest frequency of a bar held at one end: length and thickness in the bending direction. */
export const prong = (length: number, thickness: number, young = 1e11, density = 2625) =>
  ((1.8751 ** 2 / (2 * Math.PI)) * thickness * Math.sqrt(young / (12 * density))) / length ** 2;
