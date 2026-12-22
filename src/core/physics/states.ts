// States of water: heating curve at 1 atm and the boiling point against pressure (Clausius-Clapeyron).
const C_ICE = 2100; // J/(kg K)
const C_WATER = 4186;
const C_STEAM = 2010;
export const LATENT_FUSION = 334e3; // J/kg
export const LATENT_VAPOR = 2256e3;
export const START_CELSIUS = -20;

export type Phase = 'es' | 'melebur' | 'air' | 'mendidih' | 'uap';

export function phaseAt(celsius: number): 'padat' | 'cair' | 'gas' {
  return celsius < 0 ? 'padat' : celsius < 100 ? 'cair' : 'gas';
}

/** Temperature and phase of water that started at -20 deg C after receiving `perKg` joules per kilogram. */
export function heatingState(perKg: number): { celsius: number; phase: Phase; share: number } {
  const ice = C_ICE * -START_CELSIUS;
  if (perKg < ice) return { celsius: START_CELSIUS + perKg / C_ICE, phase: 'es', share: 0 };
  let rest = perKg - ice;
  if (rest < LATENT_FUSION) return { celsius: 0, phase: 'melebur', share: rest / LATENT_FUSION };
  rest -= LATENT_FUSION;
  if (rest < C_WATER * 100) return { celsius: rest / C_WATER, phase: 'air', share: 0 };
  rest -= C_WATER * 100;
  if (rest < LATENT_VAPOR) return { celsius: 100, phase: 'mendidih', share: rest / LATENT_VAPOR };
  return { celsius: 100 + (rest - LATENT_VAPOR) / C_STEAM, phase: 'uap', share: 1 };
}

/** Boiling point of water, deg C, at a pressure in kPa (latent heat taken constant). */
export function boilingPoint(kpa: number): number {
  const inverse = 1 / 373.15 - (8.314462618 / (LATENT_VAPOR * 0.018015)) * Math.log(kpa / 101.325);
  return 1 / inverse - 273.15;
}
