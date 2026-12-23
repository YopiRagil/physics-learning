// Wind turbine: power in the wind, the Betz limit, power curve and the twist of a blade. SI units.
// See docs/specs/2026-12-23-wind-turbine-design.md for the sources.
export const AIR_DENSITY = 1.225;
export const BETZ = 16 / 27;
export const CUT_IN = 3;
export const CUT_OUT = 25;
export const REAL_CP = 0.45; // example of a large modern turbine
export const TIP_LIMIT = 80; // m/s, example noise limit
export const BEST_RATIO = 8; // tip speed / wind speed, example

export const windPower = (radius: number, speed: number) => 0.5 * AIR_DENSITY * Math.PI * radius ** 2 * speed ** 3;
/** Share of the wind power taken out when the air leaves with `rest` times its first speed. */
export const powerShare = (rest: number) => 0.5 * (1 + rest) * (1 - rest * rest);

/** Working point of a turbine: electrical power (W), rotor speed (rad/s) and the reason for the limit. */
export function operate(radius: number, wind: number, rated: number) {
  if (wind < CUT_IN) return { power: 0, turn: 0, state: 'calm' as const };
  if (wind >= CUT_OUT) return { power: 0, turn: 0, state: 'storm' as const };
  const turn = Math.min(BEST_RATIO * wind, TIP_LIMIT) / radius;
  const free = REAL_CP * windPower(radius, wind);
  return free < rated ? { power: free, turn, state: 'partial' as const } : { power: rated, turn, state: 'full' as const };
}
/** Wind at which the rated power is reached, m/s. */
export const ratedWind = (radius: number, rated: number) => Math.cbrt(rated / (REAL_CP * 0.5 * AIR_DENSITY * Math.PI * radius ** 2));

/** Air as felt by a blade section at `station` (0 to 1 of the length): the disc slows the wind to two thirds. */
export function section(wind: number, ratio: number, station: number) {
  const axial = (2 / 3) * wind;
  const around = ratio * wind * station;
  return { axial, around, felt: Math.hypot(axial, around), angle: Math.atan2(axial, around) };
}
