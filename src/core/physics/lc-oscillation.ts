// LC oscillation, damped series RLC release, parallel RLC, first-order RC filters and a radio tuner. Exact solutions, SI units.
// Sources and derivations: docs/specs/2026-12-28-lc-oscillation-design.md.

/** Undamped angular frequency, rad/s. */
export const angular = (L: number, C: number): number => 1 / Math.sqrt(L * C);
export const naturalFrequency = (L: number, C: number): number => angular(L, C) / (2 * Math.PI);
export const period = (L: number, C: number): number => 2 * Math.PI * Math.sqrt(L * C);
/** Largest current when a capacitor at `volts` is released into the coil, A. */
export const peakCurrent = (volts: number, L: number, C: number): number => volts * Math.sqrt(C / L);
export const storedEnergy = (volts: number, C: number): number => 0.5 * C * volts ** 2;

/** Resistance of critical damping in a series circuit, ohm. */
export const criticalResistance = (L: number, C: number): number => 2 * Math.sqrt(L / C);
export const dampingRatio = (R: number, L: number, C: number): number => R / criticalResistance(L, C);
export const isCritical = (zeta: number): boolean => Math.abs(zeta - 1) < 1e-6;

export interface Released {
  /** Capacitor voltage as a part of its starting value. */
  v: number;
  /** Current out of the plate that started positive, as a part of V0 sqrt(C/L). */
  i: number;
  /** Shares of the starting energy; they add up to 1. */
  electric: number;
  magnetic: number;
  heat: number;
}

/** Capacitor released at t = 0 with no current; x = w0 t. zeta = 0 is the ideal LC circuit. */
export function release(zeta: number, x: number): Released {
  let v: number;
  let i: number;
  if (isCritical(zeta)) {
    v = Math.exp(-x) * (1 + x);
    i = Math.exp(-x) * x;
  } else if (zeta < 1) {
    const d = Math.sqrt(1 - zeta ** 2);
    const fade = Math.exp(-zeta * x);
    v = fade * (Math.cos(d * x) + (zeta / d) * Math.sin(d * x));
    i = (fade * Math.sin(d * x)) / d;
  } else {
    const b = Math.sqrt(zeta ** 2 - 1);
    const slow = Math.exp(-(zeta - b) * x);
    const fast = Math.exp(-(zeta + b) * x);
    v = ((zeta + b) * slow - (zeta - b) * fast) / (2 * b);
    i = (slow - fast) / (2 * b);
  }
  return { v, i, electric: v * v, magnetic: i * i, heat: zeta === 0 ? 0 : Math.max(0, 1 - v * v - i * i) };
}

/** Curve that touches the swinging voltage, as a part of V0 (under-damped only). */
export const envelope = (zeta: number, x: number): number => Math.exp(-zeta * x) / Math.sqrt(1 - zeta ** 2);
/** Depth of the first swing to the other sign, as a part of V0. */
export const overshoot = (zeta: number): number => (zeta < 1 && !isCritical(zeta) ? Math.exp((-Math.PI * zeta) / Math.sqrt(1 - zeta ** 2)) : 0);

/** Value of w0 t after which the voltage stays within `part` of the start value. */
export function settling(zeta: number, part = 0.02): number {
  const step = 0.002;
  for (let k = Math.round(60 / step); k > 0; k -= 1) if (Math.abs(release(zeta, k * step).v) > part) return (k + 1) * step;
  return 0;
}

export interface Parallel {
  /** Peak voltage across all branches, V. */
  volts: number;
  /** Phase of that voltage ahead of the source current, rad. */
  phase: number;
  /** Peak branch currents, A. */
  resistor: number;
  coil: number;
  capacitor: number;
}

/** Parallel RLC fed by a current source of peak `amps`, steady state. */
export function parallel(amps: number, f: number, R: number, L: number, C: number): Parallel {
  const w = 2 * Math.PI * f;
  const susceptance = w * C - 1 / (w * L);
  const volts = amps / Math.hypot(1 / R, susceptance);
  return { volts, phase: -Math.atan(R * susceptance), resistor: volts / R, coil: volts / (w * L), capacitor: volts * w * C };
}
export const parallelQuality = (R: number, L: number, C: number): number => R * Math.sqrt(C / L);

export type FilterKind = 'low' | 'high';
export const cornerFrequency = (R: number, C: number): number => 1 / (2 * Math.PI * R * C);
/** Output over input and phase of the output ahead of the input (rad) of an unloaded RC filter. */
export function rcFilter(kind: FilterKind, f: number, corner: number): { gain: number; phase: number } {
  const u = f / corner;
  return kind === 'low' ? { gain: 1 / Math.hypot(1, u), phase: -Math.atan(u) } : { gain: u / Math.hypot(1, u), phase: Math.atan(1 / u) };
}
export const decibel = (gain: number): number => 20 * Math.log10(gain);

/** Response of a resonant circuit of quality Q tuned to f0, as a part of its peak. */
export const selectivity = (f: number, f0: number, Q: number): number => 1 / Math.hypot(1, Q * (f / f0 - f0 / f));
