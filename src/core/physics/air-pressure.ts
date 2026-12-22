// Atmospheric pressure and liquid columns: communicating vessels with one or two liquids, the standard atmosphere versus altitude
// (International Standard Atmosphere, troposphere), the height of a barometer column, and the open-tube manometer. SI units
// (m, Pa, kg/m^3). Pure functions.

import { STANDARD_ATMOSPHERE, STANDARD_GRAVITY } from './constants';

/** Pascals in one millimetre of mercury (conventional: 13 595.1 kg/m^3 x 9.806 65 m/s^2 x 0.001 m). */
export const PASCAL_PER_MMHG = 133.322387415;

/** Densities used by the module, kg/m^3. Water at 20 deg C and olive oil as in constants.ts; mercury is the conventional value
 * (0 deg C) that defines the millimetre of mercury, so 101 325 Pa is 760 mmHg to within 0.0002 %. */
export const DENSITY = {
  water: 998.2,
  oil: 910,
  mercury: 13595.1,
} as const;

export type LiquidKey = keyof typeof DENSITY;

/** Standard sea-level temperature, K, and the temperature lapse rate in the troposphere, K/m (ICAO standard atmosphere). */
export const ISA_SEA_LEVEL_TEMPERATURE = 288.15;
export const ISA_LAPSE_RATE = 0.0065;
/** g M / (R L) for the standard atmosphere, dimensionless (ICAO: 5.255 876). */
export const ISA_EXPONENT = 5.255876;

/** Hydrostatic pressure of a liquid column, Pa: rho g h. */
export function columnPressure(rho: number, height: number): number {
  return rho * STANDARD_GRAVITY * height;
}

/** Height of a liquid column that gives a pressure, m: p / (rho g). */
export function columnHeight(pressure: number, rho: number): number {
  return pressure / (rho * STANDARD_GRAVITY);
}

/**
 * Two immiscible liquids at rest in a U-tube. The lighter liquid stands on top of the heavier one in one arm with a column of height
 * `lightHeight`, measured from the level of the interface; the heavier liquid in the other arm stands above that same level with a
 * column of height `heavyHeight`. Equal pressure at the interface level gives rho_light h_light = rho_heavy h_heavy.
 */
export function heavyColumnHeight(rhoLight: number, rhoHeavy: number, lightHeight: number): number {
  return (rhoLight * lightHeight) / rhoHeavy;
}

/** Atmospheric pressure at an altitude, Pa, in the standard atmosphere (valid below 11 km). */
export function atmosphericPressure(altitude: number): number {
  return (
    STANDARD_ATMOSPHERE *
    Math.pow(1 - (ISA_LAPSE_RATE * altitude) / ISA_SEA_LEVEL_TEMPERATURE, ISA_EXPONENT)
  );
}

/** Pascals to millimetres of mercury. */
export function pascalToMmHg(pressure: number): number {
  return pressure / PASCAL_PER_MMHG;
}

/** Pascals to standard atmospheres. */
export function pascalToAtm(pressure: number): number {
  return pressure / STANDARD_ATMOSPHERE;
}

/**
 * Open-tube manometer: gas at absolute pressure pGas on one side, the atmosphere on the open side. Returns the height of the open-arm
 * surface above the gas-arm surface, m: (pGas - pAtm) / (rho g). Negative when the gas pressure is below the atmosphere (the open arm
 * is lower).
 */
export function manometerDifference(pGas: number, pAtm: number, rho: number): number {
  return (pGas - pAtm) / (rho * STANDARD_GRAVITY);
}
