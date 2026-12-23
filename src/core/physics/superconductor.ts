// Superconductors: levitation, critical field, a sphere in a field, and the SQUID. SI units.
// See docs/specs/2026-12-23-superconductor-design.md for the sources.
import { STANDARD_GRAVITY } from './constants';

const MU0 = 4e-7 * Math.PI;
/** Magnetic flux quantum h/2e, Wb (exact, CODATA 2022). */
export const FLUX_QUANTUM = 2.067833848e-15;

/** Critical temperature (K) of the plates that can carry a magnet, and the liquids that cool them (K). */
export const PLATES = { niobium: { name: 'Niobium', tc: 9.26 }, ybco: { name: 'YBCO (keramik)', tc: 92 } };
export type PlateKey = keyof typeof PLATES;
export const COOLANTS = { nitrogen: { name: 'nitrogen cair', t: 77 }, helium: { name: 'helium cair', t: 4.2 } };
export type CoolantKey = keyof typeof COOLANTS;

/** Example cube magnet (neodymium): remanence in T, density in kg/m^3. */
export const MAGNET = { remanence: 1.2, density: 7500 };

/** Height of the middle of a cube magnet (side in m, moment horizontal) above a perfect diamagnet: mirror dipole at distance 2h. */
export function floatHeight(side: number): number {
  const moment = (MAGNET.remanence * side ** 3) / MU0;
  const weight = MAGNET.density * side ** 3 * STANDARD_GRAVITY;
  return ((3 * MU0 * moment ** 2) / (4 * Math.PI * 16 * weight)) ** 0.25;
}

/** Type I metals: critical temperature (K) and critical field at 0 K (mT). */
export const METALS = {
  lead: { name: 'Timbal', tc: 7.19, bc: 80 },
  mercury: { name: 'Raksa', tc: 4.15, bc: 40 },
  tin: { name: 'Timah', tc: 3.72, bc: 30 },
};
export type MetalKey = keyof typeof METALS;

export const criticalField = (metal: MetalKey, temperature: number) => METALS[metal].bc * Math.max(0, 1 - (temperature / METALS[metal].tc) ** 2);

/** Field inside a sphere of the metal, mT: 0, partly let in from 2/3 of the critical field, or all of it. */
export function insideField(applied: number, critical: number): number {
  if (applied >= critical) return applied;
  return Math.max(0, 3 * applied - 2 * critical);
}

/** Distance from the axis of the field line that is `far` from the axis far away, at height y; sphere of radius 1, q = 1 - Bi/B. */
export function fieldLine(far: number, y: number, q: number): number {
  const flux = (s: number) => {
    const r = Math.hypot(s, y);
    return r < 1 ? s * s * (1 - q) : s * s * (1 - q / r ** 3);
  };
  let low = 0;
  let high = far + 2;
  for (let i = 0; i < 40; i += 1) {
    const mid = (low + high) / 2;
    if (flux(mid) < far * far) low = mid;
    else high = mid;
  }
  return high;
}

/** Example SQUID: critical current of one junction (A) and its resistance (ohm). */
export const JUNCTION = { current: 10e-6, resistance: 2 };
/** Largest current without voltage for `turns` flux quanta through the ring, A. */
export const squidCritical = (turns: number) => 2 * JUNCTION.current * Math.abs(Math.cos(Math.PI * turns));
export const squidVoltage = (bias: number, turns: number) => (JUNCTION.resistance / 2) * Math.sqrt(Math.max(0, bias ** 2 - squidCritical(turns) ** 2));
