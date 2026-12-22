// Rocket thrust, powered vertical ascent with constant gravity (no air drag) and the Tsiolkovsky equation. SI units.
export const GRAVITY = 9.80665;

export const thrust = (flow: number, exhaust: number): number => flow * exhaust;
export const deltaV = (exhaust: number, massRatio: number): number => exhaust * Math.log(massRatio);

/** State t seconds after lift-off; valid while fuel remains and thrust exceeds the initial weight. */
export function ascent(dry: number, fuel: number, flow: number, exhaust: number, t: number): { mass: number; speed: number; height: number } {
  const start = dry + fuel;
  const mass = start - flow * t;
  const log = Math.log(start / mass);
  return {
    mass,
    speed: exhaust * log - GRAVITY * t,
    height: exhaust * (t - (mass / flow) * log) - 0.5 * GRAVITY * t * t,
  };
}
