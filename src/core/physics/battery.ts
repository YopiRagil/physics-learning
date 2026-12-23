// Batteries: cell voltage from electrode potentials, internal resistance, cells together, and a lithium-ion discharge. SI units.
// See docs/specs/2026-12-23-battery-design.md for the sources.
export const FARADAY = 96485.332;

/** Standard reduction potential (V), electrons per ion, molar mass (g/mol). */
export const METALS = {
  magnesium: { name: 'Magnesium', symbol: 'Mg', potential: -2.372, electrons: 2, molar: 24.305, color: '#cbd5e1' },
  zinc: { name: 'Seng', symbol: 'Zn', potential: -0.762, electrons: 2, molar: 65.38, color: '#94a3b8' },
  iron: { name: 'Besi', symbol: 'Fe', potential: -0.44, electrons: 2, molar: 55.845, color: '#78716c' },
  copper: { name: 'Tembaga', symbol: 'Cu', potential: 0.337, electrons: 2, molar: 63.546, color: '#d97706' },
  silver: { name: 'Perak', symbol: 'Ag', potential: 0.7996, electrons: 1, molar: 107.868, color: '#e2e8f0' },
} as const;
export type MetalKey = keyof typeof METALS;

export const cellVoltage = (minus: MetalKey, plus: MetalKey) => METALS[plus].potential - METALS[minus].potential;
/** Mass (g) dissolved from, or plated on, an electrode by a current (A) flowing for `seconds`. */
export const plated = (metal: MetalKey, current: number, seconds: number) => (current * seconds * METALS[metal].molar) / (METALS[metal].electrons * FARADAY);

export type Arrangement = 'series' | 'parallel';
/** Voltage and internal resistance of `count` equal cells together. */
export const pack = (arrangement: Arrangement, count: number, emf: number, internal: number) =>
  arrangement === 'series' ? { emf: count * emf, internal: count * internal } : { emf, internal: internal / count };

export function loaded(emf: number, internal: number, load: number) {
  const current = emf / (internal + load);
  return { current, voltage: current * load, power: current ** 2 * load, heat: current ** 2 * internal };
}

/** Resting voltage of an example lithium-ion cell against its charge (0 to 1); the shape is typical, not one product. */
const REST: [number, number][] = [[0, 3], [0.05, 3.35], [0.1, 3.45], [0.2, 3.55], [0.4, 3.65], [0.6, 3.8], [0.8, 4], [1, 4.2]];
export function restVoltage(charge: number): number {
  const i = Math.max(1, REST.findIndex(([s]) => s >= charge));
  const [[s0, v0], [s1, v1]] = [REST[i - 1], REST[i]];
  return v0 + ((v1 - v0) * (charge - s0)) / (s1 - s0);
}
export const CUTOFF = 2.8; // V, the device stops here

/** Full discharge at a steady current: charge left at the cutoff, time (s), energy delivered and turned to heat (Wh). */
export function discharge(capacity: number, current: number, resistance: number) {
  const steps = 1000;
  let energy = 0;
  let left = 1;
  for (let i = 0; i < steps; i += 1) {
    const s = 1 - (i + 0.5) / steps;
    const v = restVoltage(s) - current * resistance;
    if (v < CUTOFF) break;
    energy += (v * capacity) / steps;
    left = 1 - (i + 1) / steps;
  }
  const hours = ((1 - left) * capacity) / current;
  return { left, seconds: hours * 3600, energy, heat: current ** 2 * resistance * hours };
}
