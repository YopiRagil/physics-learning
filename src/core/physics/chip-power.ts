// Heat in a chip: switching energy, power against frequency and voltage, and transistor scaling with leakage. SI units unless noted.
// All chip data are round example values, not a real product. Sources: docs/specs/2026-12-28-chip-power-design.md.
import { BOLTZMANN_CONSTANT as k, ELEMENTARY_CHARGE as q } from './constants';

/** Capacitance that one gate output drives, F (example). */
export const SWITCH_CAP = 1e-15;
/** Example chip area, cm². */
export const CHIP_AREA = 1.5;
/** Example electric hotplate: 1,500 W on a disc 18 cm across, W/cm². */
export const HOTPLATE = 1500 / (Math.PI * 9 ** 2);

/** Energy that the supply gives, and that ends as heat, in one fill and one emptying, J. */
export const tickEnergy = (cap: number, volts: number): number => cap * volts ** 2;
/** Dynamic power, W. `cap` is the capacitance that is really switched every tick (alpha times C). */
export const dynamicPower = (cap: number, volts: number, hertz: number): number => tickEnergy(cap, volts) * hertz;

/** Capacitance switched per tick by one example core, F. */
export const CORE_CAP = 20e-9;
/** Voltage that always suffices in the example, V. */
export const TOP_VOLTS = 1.4;
/** Lowest voltage that lets the example core run at `ghz`, V. A straight line with a floor, not measured data. */
export const neededVolts = (ghz: number): number => Math.max(0.6, 0.4 + 0.2 * ghz);

/** `cores` equal cores that share `ticks` of work and together run `ghz` billion ticks per second. */
export function runTask(ghz: number, cores: number, volts: number, ticks: number) {
  const power = dynamicPower(CORE_CAP, volts, ghz * 1e9);
  const time = ticks / (ghz * 1e9);
  return { each: ghz / cores, volts, power, time, energy: power * time };
}

/** Subthreshold slope factor of the example transistor (1 is the ideal limit). */
export const SLOPE_FACTOR = 1.5;
/** Gate voltage that changes the leakage tenfold, V. */
export const swing = (kelvin: number, factor = SLOPE_FACTOR): number => (factor * Math.LN10 * k * kelvin) / q;
/** Current of the example transistor when the gate is exactly at the threshold, A. */
export const THRESHOLD_CURRENT = 2e-6;
/** Current with the gate at 0 V, A. */
export const leakCurrent = (threshold: number, kelvin: number): number => THRESHOLD_CURRENT * 10 ** (-threshold / swing(kelvin));
/** Leakage power of a billion switched-off transistors at 1 V, W. */
export const billionLeak = (threshold: number, kelvin: number): number => 1e9 * leakCurrent(threshold, kelvin);

export type Plan = 'dennard' | 'race' | 'hold';
/** Shrink per generation: lengths divided by the square root of 2, so twice as many transistors fit. */
export const KAPPA = Math.SQRT2;
/** Starting point of the example, before shrinking. */
export const START = { length: 130, volts: 1.3, threshold: 0.33, ghz: 2, active: 40, count: 1e8 };

/** Example chip after `n` generations. Powers in W/cm², length in nm, count per cm². */
export function generation(plan: Plan, n: number, kelvin: number) {
  const s = KAPPA ** n;
  const down = plan === 'dennard' ? s : 1;
  const volts = START.volts / down;
  const threshold = START.threshold / down;
  const ghz = START.ghz * (plan === 'hold' ? 1 : s);
  const count = START.count * s ** 2;
  // capacitance per area grows by s; power per area is that times V² f
  const active = START.active * s * (volts / START.volts) ** 2 * (ghz / START.ghz);
  // leakage per transistor scales with its width, 1/s
  const leak = (count / s) * leakCurrent(threshold, kelvin) * volts;
  return { length: START.length / s, volts, threshold, ghz, count, active, leak, total: active + leak };
}
/** Part of the chip that must stay off to respect the cooling limit. */
export const darkShare = (total: number, limit: number): number => Math.max(0, 1 - limit / total);

/** Least heat for erasing one bit, J (Landauer). */
export const landauer = (kelvin: number): number => k * kelvin * Math.LN2;
