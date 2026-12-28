// Cooling a processor: warming of one lump, thermal resistances in series with plate fins, a clock that is throttled at a
// temperature limit, and the capillary limit of a copper-water heat pipe. SI units, temperatures in °C (only differences count).
// Sizes and convection coefficients are labelled examples. See docs/specs/2026-12-28-chip-cooling-design.md.
import { STANDARD_GRAVITY } from './constants';

export const LIMIT = 100; // °C, typical highest chip temperature allowed by processor makers
export const K = { aluminium: 200, copper: 400, paste: 4, air: 0.026 }; // W/(m K); the paste is an example
export type Metal = 'aluminium' | 'copper';

/** Example cooler: a square chip under a square base plate with straight plate fins. */
export const COOLER = { chip: 0.015, base: 0.09, baseThick: 0.003, fins: 20, finThick: 0.0005 }; // m
const ALUMINIUM = { density: 2700, heat: 900 }; // kg/m³, J/(kg K)
export const CHIP_CAPACITY = 15; // J/K, chip with its package (example)

/** Temperature `time` s after the heating power is switched on, for a lump that starts at `air`. */
export const warming = (air: number, power: number, resistance: number, tau: number, time: number): number => air + power * resistance * (1 - Math.exp(-time / tau));

// ---------------------------------------------------------------- plate fins
/** 1/m: how fast the temperature falls along a thin fin that loses heat on both faces. */
export const finRate = (h: number, k: number = K.aluminium): number => Math.sqrt((2 * h) / (k * COOLER.finThick));

/** Heat given off by a fin divided by that of a fin as hot as its foot everywhere (insulated tip, corrected length). */
export function finEfficiency(h: number, length: number, k: number = K.aluminium): number {
  const x = finRate(h, k) * (length + COOLER.finThick / 2);
  return Math.tanh(x) / x;
}

/** Excess temperature at `along` (0 foot, 1 tip) divided by that at the foot. */
export function finProfile(h: number, length: number, along: number, k: number = K.aluminium): number {
  const m = finRate(h, k);
  const full = length + COOLER.finThick / 2;
  return Math.cosh(m * (full - along * length)) / Math.cosh(m * full);
}

/** Touched air area of all fins, m²; a length of 0 means a bare plate. */
export const finArea = (length: number): number => (length > 0 ? 2 * COOLER.fins * COOLER.base * (length + COOLER.finThick / 2) : 0);

/** Resistance from the base plate to the air, K/W. */
export function sinkResistance(h: number, length: number, k: number = K.aluminium): number {
  const open = COOLER.base ** 2 - (length > 0 ? COOLER.fins * COOLER.finThick * COOLER.base : 0);
  return 1 / (h * (open + (length > 0 ? finArea(length) * finEfficiency(h, length, k) : 0)));
}

// ---------------------------------------------------------------- Dasar
export type CoolerKind = 'bare' | 'plate' | 'fins';
export const AIRFLOW = { still: 10, fan: 50 }; // W/(m² K), examples
export const FIN_LENGTH = 0.04; // m

export function simpleCooler(kind: CoolerKind, fan: boolean) {
  const h = fan ? AIRFLOW.fan : AIRFLOW.still;
  const length = kind === 'fins' ? FIN_LENGTH : 0;
  const metal = kind === 'bare' ? 0 : COOLER.base ** 2 * COOLER.baseThick + length * COOLER.fins * COOLER.finThick * COOLER.base;
  const resistance = kind === 'bare' ? 1 / (h * COOLER.chip ** 2) : sinkResistance(h, length);
  const capacity = CHIP_CAPACITY + metal * ALUMINIUM.density * ALUMINIUM.heat;
  const area = kind === 'bare' ? COOLER.chip ** 2 : COOLER.base ** 2 + finArea(length);
  return { resistance, capacity, tau: resistance * capacity, area };
}

/** Time until the limit is reached, s (Infinity when it never is). */
export function timeToLimit(air: number, power: number, resistance: number, tau: number): number {
  const rise = power * resistance;
  return rise <= LIMIT - air ? Infinity : -tau * Math.log(1 - (LIMIT - air) / rise);
}

// ---------------------------------------------------------------- Menengah: layers in series
/** Resistances in K/W: filling between chip and base, spreading from the small chip into the base, base to air. */
export function chain(filling: number, thickness: number, metal: Metal, h: number, length: number) {
  const area = COOLER.chip ** 2;
  const gap = thickness / (filling * area);
  // small round spot of the same area, evenly warm, on a thick plate: R = 1 / (4 k a)
  const spread = 1 / (4 * K[metal] * Math.sqrt(area / Math.PI));
  const sink = sinkResistance(h, length, K[metal]);
  return { gap, spread, sink, total: gap + spread + sink };
}

// ---------------------------------------------------------------- Lanjut: clock with a temperature limit
export const CLOCK = { top: 5, low: 1, step: 0.05, every: 1, ahead: 20 }; // GHz, GHz, GHz, s, s
export const TURBO_TIME = 600; // s

/** Example law: heat grows with the cube of the clock when the voltage is raised along with it. */
export const clockPower = (full: number, ghz: number): number => full * (ghz / CLOCK.top) ** 3;
/** Clock that can be held for ever at the limit, GHz. */
export const steadyClock = (full: number, resistance: number, air: number): number => Math.min(CLOCK.top, CLOCK.top * Math.cbrt((LIMIT - air) / resistance / full));

export interface TurboRun { temperature: number[]; clock: number[] }

/** Clock control in steps of CLOCK.every: one step down when the temperature, carried on at its present
 *  pace for CLOCK.ahead seconds, would pass the limit; otherwise one step up, at most the top clock. */
export function turboRun(full: number, resistance: number, capacity: number, air: number): TurboRun {
  const run: TurboRun = { temperature: [air], clock: [CLOCK.top] };
  for (let i = 0; i < TURBO_TIME / CLOCK.every; i += 1) {
    const [t, f] = [run.temperature[i], run.clock[i]];
    const goal = air + clockPower(full, f) * resistance;
    const next: number = goal + (t - goal) * Math.exp(-CLOCK.every / (resistance * capacity));
    run.temperature.push(next);
    run.clock.push(Math.min(CLOCK.top, Math.max(CLOCK.low, f + (next + ((next - t) / CLOCK.every) * CLOCK.ahead > LIMIT ? -CLOCK.step : CLOCK.step))));
  }
  return run;
}

// ---------------------------------------------------------------- Lanjut: heat pipe
/** Water at 60 °C: densities, viscosities, surface tension, latent heat. */
export const WATER = { liquid: 983, vapor: 0.13, thick: 4.66e-4, thin: 1.1e-5, tension: 0.0662, latent: 2.358e6 };
/** Example pipe, m: outer radius, inside of the copper wall, vapour core, whole length, ends; and the porosity of the wick. */
export const PIPE = { outer: 0.003, wall: 0.0027, core: 0.0019, length: 0.2, end: 0.05, porosity: 0.4 };
export const EFFECTIVE = PIPE.length - PIPE.end; // half of each end plus the part between them

/** Permeability of sintered copper grains whose pores have this radius, m² (pore = 0.21 grain diameter, Blake-Kozeny). */
export function permeability(pore: number): number {
  const grain = pore / 0.21;
  return (grain ** 2 * PIPE.porosity ** 3) / (150 * (1 - PIPE.porosity) ** 2);
}

/** Pressures in Pa at `power` W; `tilt` rad is positive when the hot end is higher. */
export function pipePressures(power: number, pore: number, tilt: number) {
  const flow = power / WATER.latent; // kg/s
  const wick = Math.PI * (PIPE.wall ** 2 - PIPE.core ** 2);
  return {
    flow,
    capillary: (2 * WATER.tension) / pore,
    liquid: (WATER.thick * EFFECTIVE * flow) / (WATER.liquid * permeability(pore) * wick),
    vapor: (8 * WATER.thin * EFFECTIVE * flow) / (WATER.vapor * Math.PI * PIPE.core ** 4),
    gravity: WATER.liquid * STANDARD_GRAVITY * PIPE.length * Math.sin(tilt),
  };
}

/** Largest power the wick can feed, W: capillary = liquid + vapour + gravity. */
export function capillaryLimit(pore: number, tilt: number): number {
  const p = pipePressures(1, pore, tilt);
  return Math.max(0, (p.capillary - p.gravity) / (p.liquid + p.vapor));
}

/** Temperature difference a solid copper rod of the same size would need for the same power, K. */
export const copperDifference = (power: number): number => (power * EFFECTIVE) / (K.copper * Math.PI * PIPE.outer ** 2);
