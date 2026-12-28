// Stirling engine: a small displacer (gamma) engine, the ideal textbook cycle, and a two-piston (alpha) engine by the isothermal
// Schmidt analysis, forward as an engine and backward as a cooler. SI units, temperatures in kelvin unless the name says celsius.
// Pistons move as pure sines (very long connecting rods). See docs/specs/2026-12-28-stirling-design.md.
import { AVOGADRO_CONSTANT, BOLTZMANN_CONSTANT, STANDARD_ATMOSPHERE } from './constants';

export const GAS_CONSTANT = AVOGADRO_CONSTANT * BOLTZMANN_CONSTANT; // J/(mol K)
export const kelvin = (celsius: number): number => celsius + 273.15;
const TURN = 2 * Math.PI;

/** Mean temperature of dead space with an even temperature gradient between two ends (the usual Schmidt assumption). */
export function meanTemperature(a: number, b: number): number {
  return Math.abs(a - b) < 1e-6 ? a : (a - b) / Math.log(a / b);
}

/** Sum of V/T over the parts of the gas and the total volume at one crank angle; p = nR / filling. */
interface Moment { filling: number; volume: number }

/** Amount of gas times R (J/K) that makes the mean pressure over one turn equal to `mean`. */
function charge(at: (angle: number) => Moment, mean: number): number {
  const steps = 360;
  let sum = 0;
  for (let i = 0; i < steps; i += 1) sum += 1 / at((TURN * i) / steps).filling;
  return (mean * steps) / sum;
}

/** Work of one turn, the integral of p dV, J. `space` picks the volume; by default the whole gas. */
function turnWork(pressure: (angle: number) => number, space: (angle: number) => number): number {
  const steps = 360;
  let work = 0;
  for (let i = 0; i < steps; i += 1) work += pressure((TURN * (i + 0.5)) / steps) * (space((TURN * (i + 1)) / steps) - space((TURN * i) / steps));
  return work;
}

// ---------------------------------------------------------------- Dasar: displacer engine on a warm plate (example sizes)
export const SMALL = { shuttled: 100e-6, piston: 5e-6, dead: 20e-6 }; // m³
/** Example friction: work lost per turn at any speed (J), extra loss per turn for each turn per second, and start-up time (s). */
export const FRICTION = { dry: 0.0095, viscous: 0.02, settle: 2.5, push: 1 };

export interface SmallState { below: number; above: number; volume: number; pressure: number; share: number }

/**
 * Air sealed between a plate below and a plate above. At angle 0 the displacer is highest, so the air is below; the power piston
 * follows a quarter turn later. `share` is the part of the air (by amount) that is below the displacer.
 */
export function smallEngine(below: number, above: number) {
  const spaces = (angle: number) => {
    const under = (SMALL.shuttled / 2) * (1 + Math.cos(angle));
    const over = SMALL.shuttled - under + (SMALL.piston / 2) * (1 + Math.sin(angle));
    return { under, over };
  };
  const moment = (angle: number): Moment => {
    const { under, over } = spaces(angle);
    return { filling: under / below + over / above + SMALL.dead / meanTemperature(below, above), volume: under + over + SMALL.dead };
  };
  const nR = charge(moment, STANDARD_ATMOSPHERE);
  const at = (angle: number): SmallState => {
    const { under, over } = spaces(angle);
    const { filling, volume } = moment(angle);
    return { below: under, above: over, volume, pressure: nR / filling, share: (under / below + SMALL.dead / 2 / meanTemperature(below, above)) / filling };
  };
  return { at, work: turnWork((a) => at(a).pressure, (a) => at(a).volume) };
}

/** Flywheel after a push of one turn per second in the direction the engine works: turns and turns per second after `time` s. */
export function flywheel(work: number, time: number): { turns: number; speed: number; steady: number; stop: number } {
  const steady = (Math.abs(work) - FRICTION.dry) / FRICTION.viscous; // negative: friction wins
  const { settle, push } = FRICTION;
  const stop = steady >= 0 ? Infinity : settle * Math.log((push - steady) / -steady);
  const t = Math.min(time, stop);
  const speed = t >= stop ? 0 : steady + (push - steady) * Math.exp(-t / settle);
  return { turns: steady * t + (push - steady) * settle * (1 - Math.exp(-t / settle)), speed, steady: Math.max(0, steady), stop };
}

// ---------------------------------------------------------------- Menengah: ideal cycle
export const IDEAL = { amount: 0.04, smallest: 500e-6, cv: 2.5 }; // mol of air, m³, cv in units of R

export interface Ideal { work: number; hotHeat: number; coldHeat: number; stored: number; extra: number; efficiency: number; carnot: number }

/** Two isotherms and two constant-volume steps; `effect` (0..1) is the part of the constant-volume heat the regenerator returns. */
export function idealCycle(hot: number, cold: number, ratio: number, effect: number): Ideal {
  const nR = IDEAL.amount * GAS_CONSTANT;
  const hotHeat = nR * hot * Math.log(ratio);
  const coldHeat = nR * cold * Math.log(ratio);
  const stored = IDEAL.cv * nR * (hot - cold);
  const extra = (1 - effect) * stored;
  const work = hotHeat - coldHeat;
  return { work, hotHeat, coldHeat, stored, extra, efficiency: work / (hotHeat + extra), carnot: 1 - cold / hot };
}

/** Pressure when `hotVolume` and `coldVolume` (m³) are filled at the two temperatures, Pa. */
export const idealPressure = (hotVolume: number, coldVolume: number, hot: number, cold: number): number =>
  (IDEAL.amount * GAS_CONSTANT) / (hotVolume / hot + coldVolume / cold);

// ---------------------------------------------------------------- Lanjut: two pistons on one crank pin, Schmidt analysis
export const ALPHA = { swept: 100e-6, mean: 100e3, drag: 0.16 }; // m³ of each cylinder, Pa, J lost per turn for each turn per second (example)
export const CP = { air: 3.5, helium: 2.5 }; // heat capacity at constant pressure in units of R

export interface AlphaResult {
  /** Gas state at a crank angle that grows in the direction the engine turns. */
  at: (angle: number) => { hot: number; cold: number; volume: number; pressure: number };
  /** Per turn as an engine, J: work out, heat into the hot space, heat out of the cold space, heat the regenerator must hold. */
  work: number;
  hotHeat: number;
  coldHeat: number;
  stored: number;
}

/** `phase` rad is how far the hot space leads the cold one; `dead` is the dead volume divided by the swept volume of one cylinder. */
export function alphaEngine(hot: number, cold: number, phase: number, dead: number, cp: number): AlphaResult {
  const half = ALPHA.swept / 2;
  const hotSpace = (a: number) => half * (1 - Math.cos(a + phase / 2));
  const coldSpace = (a: number) => half * (1 - Math.cos(a - phase / 2));
  const still = dead * ALPHA.swept;
  const middle = meanTemperature(hot, cold);
  const moment = (a: number): Moment => ({ filling: hotSpace(a) / hot + coldSpace(a) / cold + still / middle, volume: hotSpace(a) + coldSpace(a) + still });
  const nR = charge(moment, ALPHA.mean);
  const pressure = (a: number) => nR / moment(a).filling;
  const hotHeat = turnWork(pressure, hotSpace);
  const coldHeat = -turnWork(pressure, coldSpace);
  let [least, most] = [Infinity, 0]; // gas in the hot space, times R, J/K
  for (let i = 0; i < 360; i += 1) {
    const a = (TURN * i) / 360;
    const inside = (pressure(a) * hotSpace(a)) / hot;
    least = Math.min(least, inside);
    most = Math.max(most, inside);
  }
  return {
    at: (a) => ({ hot: hotSpace(a), cold: coldSpace(a), volume: moment(a).volume, pressure: pressure(a) }),
    work: hotHeat - coldHeat,
    hotHeat,
    coldHeat,
    stored: cp * (most - least) * Math.abs(hot - cold),
  };
}

/** Shaft power in W at `perSecond` turns per second when the flow loss per turn grows in step with the speed. */
export const shaftPower = (work: number, perSecond: number): number => perSecond * (work - ALPHA.drag * perSecond);
