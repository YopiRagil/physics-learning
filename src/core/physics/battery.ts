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

export const FULL = 4.2; // V, highest safe voltage of the example lithium-ion cell

export interface ChargePoint { hours: number; charge: number; current: number; volts: number }
/**
 * Charging from `start` (0 to 1): the current stays at `limit` (A) until the terminals reach `supply` (V), then it follows
 * (supply - resting voltage) / resistance. Ends at `stop` (A) or when full. A supply below the cell gives a negative current.
 */
export function charging(capacity: number, start: number, resistance: number, supply: number, limit = Infinity, stop = 0.05): ChargePoint[] {
  const step = 1 / 2000;
  const flow = (s: number) => Math.min(limit, (supply - restVoltage(s)) / resistance);
  const at = (hours: number, s: number): ChargePoint => ({ hours, charge: s, current: flow(s), volts: restVoltage(s) + flow(s) * resistance });
  const points = [at(0, start)];
  const way = Math.sign(points[0].current);
  let [hours, s] = [0, start];
  while (way !== 0) {
    const next = s + way * step;
    if (next > 1 + 1e-9 || next < -1e-9) break;
    const middle = flow((s + next) / 2);
    if (middle * way < stop) break;
    hours += (capacity * step) / Math.abs(middle);
    s = Math.min(1, Math.max(0, next));
    points.push(at(hours, s));
  }
  return points;
}
/** State of a charging run at `hours`. */
export function chargeAt(points: ChargePoint[], hours: number): ChargePoint {
  const i = points.findIndex((p) => p.hours >= hours);
  if (i < 0) return points[points.length - 1];
  if (i === 0) return points[0];
  const [a, b] = [points[i - 1], points[i]];
  const f = (hours - a.hours) / (b.hours - a.hours);
  const mix = (x: number, y: number) => x + (y - x) * f;
  return { hours, charge: mix(a.charge, b.charge), current: mix(a.current, b.current), volts: mix(a.volts, b.volts) };
}

/** Metals for the negative side: standard potential (V), charge of the ion, molar mass (g/mol), density (g/cm3). */
export const ANODES = {
  lithium: { name: 'Litium', symbol: 'Li', potential: -3.0401, electrons: 1, molar: 6.94, density: 0.534, color: '#e2e8f0' },
  sodium: { name: 'Natrium', symbol: 'Na', potential: -2.71, electrons: 1, molar: 22.99, density: 0.968, color: '#fde68a' },
  magnesium: { name: 'Magnesium', symbol: 'Mg', potential: -2.372, electrons: 2, molar: 24.305, density: 1.738, color: '#cbd5e1' },
  aluminium: { name: 'Aluminium', symbol: 'Al', potential: -1.662, electrons: 3, molar: 26.982, density: 2.7, color: '#93c5fd' },
  zinc: { name: 'Seng', symbol: 'Zn', potential: -0.7618, electrons: 2, molar: 65.38, density: 7.14, color: '#94a3b8' },
  lead: { name: 'Timbal', symbol: 'Pb', potential: -0.126, electrons: 2, molar: 207.2, density: 11.34, color: '#64748b' },
} as const;
export type AnodeKey = keyof typeof ANODES;
/** Charge one gram can give (Ah/g). */
export const gramCharge = (metal: AnodeKey) => (ANODES[metal].electrons * FARADAY) / (3600 * ANODES[metal].molar);

/** Solids that hold lithium: average potential against lithium metal (V) and usable charge (Ah/kg = mAh/g). */
export const HOSTS = {
  graphite: { name: 'grafit', potential: 0.2, charge: 372 },
  titanate: { name: 'titanat', potential: 1.5, charge: 175 },
  metal: { name: 'logam litium', potential: 0, charge: 3861 },
  cobalt: { name: 'kobalt oksida', potential: 3.9, charge: 140 },
  phosphate: { name: 'besi fosfat', potential: 3.45, charge: 170 },
} as const;
export type HostKey = keyof typeof HOSTS;
/** Voltage of the pair and energy per kilogram of the two active materials alone (Wh/kg). */
export function hostPair(minus: HostKey, plus: HostKey) {
  const voltage = HOSTS[plus].potential - HOSTS[minus].potential;
  const charge = 1 / (1 / HOSTS[minus].charge + 1 / HOSTS[plus].charge);
  return { voltage, charge, energy: voltage * charge };
}
