// Processor speed: clock ticks, the longest path, program time, pipelining and many cores. SI units unless a name says ps or GHz.
// Sources and the list of example values: docs/specs/2026-12-28-processor-speed-design.md.

/** Clock period in ps for a rate in GHz. */
export const periodPs = (ghz: number): number => 1000 / ghz;

/** Work finished per second, in billions, when every tick finishes `perTick` tasks. */
export const taskRate = (ghz: number, perTick: number): number => ghz * perTick;
/** Whole ticks passed after `ns`. The tiny shift keeps an exact tick from being lost to rounding. */
export const ticksIn = (ghz: number, ns: number): number => Math.floor(ghz * ns + 1e-9);

/** Example register, ps: time to show new data after the tick, and time the next data must be ready before the tick. */
export const REGISTER = { out: 30, setup: 20 };
/** Shortest safe clock period for a path of `gates` gates, ps. */
export const pathTime = (gates: number, gateDelay: number): number => REGISTER.out + gates * gateDelay + REGISTER.setup;
/** Highest safe clock rate, GHz. */
export const maxClock = (gates: number, gateDelay: number): number => 1000 / pathTime(gates, gateDelay);
export type Catch = 'right' | 'unsure' | 'wrong';
/** What the receiving register holds after the tick: new data, data that came inside the setup time, or old data. */
export function caught(ghz: number, gates: number, gateDelay: number): Catch {
  const period = periodPs(ghz);
  if (pathTime(gates, gateDelay) <= period + 1e-9) return 'right';
  return REGISTER.out + gates * gateDelay <= period + 1e-9 ? 'unsure' : 'wrong';
}

/** Time to run a program, s: billions of instructions × ticks per instruction ÷ GHz. */
export const programTime = (billions: number, cpi: number, ghz: number): number => (billions * cpi) / ghz;

/** Example logic of one whole instruction, ps. */
export const LOGIC = 2000;
/** Pipeline of `stages` equal stages. `flushes` = wrong branch guesses per instruction, each wasting stages − 1 ticks. */
export function pipeline(stages: number, flushes: number, overhead: number) {
  const period = LOGIC / stages + overhead;
  const cpi = 1 + flushes * (stages - 1);
  const perInstruction = period * cpi;
  return { period, ghz: 1000 / period, cpi, perInstruction, latency: stages * period, gain: (LOGIC + overhead) / perInstruction };
}
/** Depth with the shortest time per instruction (the derivative of period × cpi is zero there); Infinity without wrong guesses. */
export const bestDepth = (flushes: number, overhead: number): number => (flushes > 0 ? Math.sqrt((LOGIC * (1 - flushes)) / (overhead * flushes)) : Infinity);

/** Amdahl: gain with `cores` cores when the part `shared` (0..1) of the work can be divided. */
export const amdahl = (shared: number, cores: number): number => 1 / (1 - shared + shared / cores);
export const amdahlLimit = (shared: number): number => 1 / (1 - shared);
