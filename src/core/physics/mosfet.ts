// The n-channel MOSFET: a lamp switched by a gate, the long-channel (square law) model, and the limits of shrinking. SI units.
// Sources and the list of example values: docs/specs/2026-12-28-mosfet-design.md.
import { BOLTZMANN_CONSTANT, ELECTRON_MASS, ELEMENTARY_CHARGE, PLANCK_CONSTANT, VACUUM_PERMITTIVITY } from './constants';

/** Relative permittivity. The HfO2 value is an example; films are reported from about 20 to 25. */
export const PERMITTIVITY = { sio2: 3.9, silicon: 11.7, hfo2: 22 } as const;

// --- Dasar: a power MOSFET that switches a lamp (example part) -------------------------------------------------------------------

/** Threshold V, strength K in I = K (V_G - V_T)² (A/V²), lamp ohm (taken as constant), resistor in the gate lead ohm. */
export const SWITCH = { threshold: 2, strength: 0.5, lamp: 12, lead: 1000 };

/** Current through the lamp, A, with the MOSFET between the lamp and the minus pole of the battery. */
export function lampCurrent(gate: number, battery: number): number {
  const over = gate - SWITCH.threshold;
  if (over <= 1e-9) return 0;
  const { strength: k, lamp } = SWITCH;
  const limit = k * over * over;
  if (battery - limit * lamp >= over) return limit;
  // linear region: k (2 over V - V²) = (battery - V) / lamp, smaller root
  const a = k * lamp;
  const b = 2 * over * a + 1;
  const drop = (b - Math.sqrt(b * b - 4 * a * battery)) / (2 * a);
  return (battery - drop) / lamp;
}

/** Gate voltage and gate current at `time` s: driven to `drive` V until `off`, then to 0 V, through the resistor in the lead. */
export function gateCharge(time: number, drive: number, capacitance: number, off: number) {
  const tau = SWITCH.lead * capacitance;
  if (time <= off) {
    const left = Math.exp(-time / tau);
    return { voltage: drive * (1 - left), current: (drive / SWITCH.lead) * left };
  }
  const peak = drive * (1 - Math.exp(-off / tau));
  const voltage = peak * Math.exp(-(time - off) / tau);
  return { voltage, current: -voltage / SWITCH.lead };
}

// --- Menengah: square law ------------------------------------------------------------------------------------------------------

/** Example long-channel device: threshold V, electron mobility m²/(V s), oxide m, width m. */
export const LONG = { threshold: 0.5, mobility: 0.04, oxide: 4e-9, width: 10e-6 };

/** Gate capacitance per area, F/m², for an oxide equivalent to `thickness` m of SiO2. */
export const oxideCapacitance = (thickness: number): number => (PERMITTIVITY.sio2 * VACUUM_PERMITTIVITY) / thickness;

export type Region = 'off' | 'linear' | 'saturation';

/** Drain current A and channel charge per area (C/m²) at both ends. */
export function squareLaw(gate: number, drain: number, length: number) {
  const over = Math.max(0, gate - LONG.threshold);
  const cox = oxideCapacitance(LONG.oxide);
  const region: Region = over < 1e-9 ? 'off' : drain >= over - 1e-9 ? 'saturation' : 'linear';
  const used = Math.min(drain, over);
  const current = LONG.mobility * cox * (LONG.width / length) * (over * used - (used * used) / 2);
  return { over, region, current, used, atSource: cox * over, atDrain: cox * (over - used) };
}

/** Part of the channel length (0..1) that a carrier has covered after the part `phase` of its trip, when the charge falls from
 *  `a` to `b` along the channel: the charge must speed up where it is thin, so that the current is the same everywhere. */
export function along(phase: number, a: number, b: number): number {
  if (a - b < 1e-6 * a) return phase;
  const q = Math.cbrt(a ** 3 - phase * (a ** 3 - b ** 3));
  return (a * a - q * q) / (a * a - b * b);
}

/** Charge at the part `x` (0..1) of the channel length, same unit as a and b. */
export const chargeAt = (x: number, a: number, b: number): number => Math.sqrt(Math.max(0, a * a - x * (a * a - b * b)));

/** Long-channel estimate of the transit time L²/(µ V), s. */
export const transitTime = (length: number, voltage: number, mobility = LONG.mobility): number => (length * length) / (mobility * voltage);

// --- Lanjut: limits of shrinking -------------------------------------------------------------------------------------------------

/** Gate voltage for ten times the current below threshold, V per decade. `ratio` is C_d / C_ox. */
export const swing = (temperature: number, ratio: number): number => (Math.LN10 * BOLTZMANN_CONSTANT * temperature * (1 + ratio)) / ELEMENTARY_CHARGE;

/** Example current at the threshold, A. */
export const THRESHOLD_CURRENT = 1e-7;

export const leakCurrent = (gate: number, threshold: number, s: number): number => THRESHOLD_CURRENT * 10 ** ((gate - threshold) / s);

/** Barrier eV and tunnelling mass (times the electron mass) of the insulators; the SiO2 layer under the HfO2 film, m. */
export const BARRIER = { sio2: { height: 3.1, mass: 0.4 }, hfo2: { height: 1.5, mass: 0.2 } } as const;
export const INTERLAYER = 0.5e-9;

/** 2 kappa of a barrier with no field across it, 1/m. */
export const decay = ({ height, mass }: { height: number; mass: number }): number => (4 * Math.PI * Math.sqrt(2 * mass * ELECTRON_MASS * height * ELEMENTARY_CHARGE)) / PLANCK_CONSTANT;

/** Thickness of the HfO2 film that gives, with the SiO2 layer under it, the equivalent oxide thickness `eot`, m. */
export const filmThickness = (eot: number): number => ((eot - INTERLAYER) * PERMITTIVITY.hfo2) / PERMITTIVITY.sio2;

/** log10 of the tunnelling current compared with 2 nm of SiO2 (exponential factor only). */
export function tunnelOrders(eot: number, kind: 'sio2' | 'hfo2'): number {
  const reference = decay(BARRIER.sio2) * 2e-9;
  const path = kind === 'sio2' ? decay(BARRIER.sio2) * eot : decay(BARRIER.sio2) * INTERLAYER + decay(BARRIER.hfo2) * filmThickness(eot);
  return (reference - path) / Math.LN10;
}

/** Effective number of gates and the thickness of the silicon body (example), m. */
export const GATES = { flat: 1, fin: 3, around: 4 } as const;
export type Shape = keyof typeof GATES;
export const BODY = 8e-9;

/** Natural length of the drain's reach into the channel, m. */
export const naturalLength = (shape: Shape, eot: number): number => Math.sqrt((PERMITTIVITY.silicon / PERMITTIVITY.sio2) * BODY * eot / GATES[shape]);

/** Part of the drain voltage felt at the part `x` (0..1) of the channel: solution of f'' = f / lambda², f(0) = 0, f(L) = 1. */
export const drainReach = (x: number, length: number, lambda: number): number => Math.sinh((x * length) / lambda) / Math.sinh(length / lambda);

/** Rule of thumb: the gate stays in charge when L is at least this many natural lengths. */
export const SAFE = 5;

/** Short device: mobility m²/(V s), top speed of electrons in the channel m/s, drain voltage V. */
export const SHORT = { mobility: 0.04, top: 8e4, drain: 0.7 };

/** Mean speed m/s and transit time s in the average field V/L with velocity saturation. */
export function shortTransit(length: number) {
  const ideal = (SHORT.mobility * SHORT.drain) / length;
  const speed = ideal / (1 + ideal / SHORT.top);
  return { ideal, speed, time: length / speed, idealTime: length / ideal };
}
