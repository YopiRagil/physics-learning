/** Maxwell's equations in integral form, the displacement current, and a plane wave front. SI units. */
import { VACUUM_PERMEABILITY as MU0, VACUUM_PERMITTIVITY as EPS0 } from './constants';

export type Law = 'gauss' | 'magnet' | 'faraday' | 'ampere';

export const CORE_AREA = 0.01; // m², area with a changing field in the Faraday picture, example

/** Net outflow through a closed surface, or the total along a closed loop, from the enclosed source. */
export function total(law: Law, strength: number, inside: boolean): number {
  if (!inside || law === 'magnet' || strength === 0) return 0;
  if (law === 'gauss') return (strength * 1e-9) / EPS0; // V·m, charge in nC
  if (law === 'faraday') return -strength * CORE_AREA; // V, strength in T/s
  return MU0 * strength; // T·m, strength in A
}

/** Charging capacitor with round plates; current in A, radius of the plates and of the loop in m. */
export function gapField(current: number, plate: number, loop: number) {
  const area = Math.PI * plate ** 2;
  const share = Math.min(1, (loop / plate) ** 2);
  return {
    rate: current / (EPS0 * area), // V/m per second
    share, // part of the displacement current inside the loop
    gap: (MU0 * current * share) / (2 * Math.PI * loop), // T
    wire: (MU0 * current) / (2 * Math.PI * loop), // T
  };
}

/** Time in s until the field between the plates reaches `field` in V/m. */
export const timeToField = (current: number, plate: number, field: number) => (EPS0 * Math.PI * plate ** 2 * field) / current;

/** Refractive index at the frequency of visible light; the relative permittivity is its square. */
export const MEDIA: Record<string, { name: string; index: number }> = {
  vacuum: { name: 'Hampa', index: 1 },
  water: { name: 'Air', index: 1.333 },
  glass: { name: 'Kaca', index: 1.5 },
};

/** A front of constant fields moving at a trial speed; the two laws each ask for their own magnetic field. */
export function front(electric: number, speed: number, index: number) {
  const eps = EPS0 * index ** 2;
  const allowed = 1 / Math.sqrt(MU0 * eps);
  const magnetic = electric / allowed;
  return {
    allowed,
    faraday: electric / speed, // T, from the loop that holds E
    ampere: MU0 * eps * speed * electric, // T, from the loop that holds B
    magnetic,
    flow: (electric * magnetic) / MU0, // W/m²
    density: eps * electric ** 2, // J/m³, electric and magnetic parts together
  };
}
