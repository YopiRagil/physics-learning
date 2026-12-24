// Plasma physics (SI units). Sources and simplifications: docs/specs/2026-12-24-plasma-design.md.
import { BOLTZMANN_CONSTANT, ELECTRON_MASS, ELEMENTARY_CHARGE, HYDROGEN_IONIZATION_EV, PLANCK_CONSTANT, PROTON_MASS, STANDARD_ATMOSPHERE, VACUUM_PERMEABILITY, VACUUM_PERMITTIVITY } from './constants';

// ---- Dasar: hydrogen atoms torn apart by heat, at constant pressure ----

/** Saha: (free electrons × protons) / atoms in equilibrium, 1/m3. */
export const sahaDensity = (kelvin: number) =>
  ((2 * Math.PI * ELECTRON_MASS * BOLTZMANN_CONSTANT * kelvin) / PLANCK_CONSTANT ** 2) ** 1.5 * Math.exp((-HYDROGEN_IONIZATION_EV * ELEMENTARY_CHARGE) / (BOLTZMANN_CONSTANT * kelvin));

/** Part of the hydrogen atoms that has lost its electron, 0..1. */
export function ionizedShare(kelvin: number, pressure = STANDARD_ATMOSPHERE): number {
  return 1 / Math.sqrt(1 + pressure / (sahaDensity(kelvin) * BOLTZMANN_CONSTANT * kelvin));
}
/** Free electrons per m3 at that temperature and pressure. */
export function freeElectrons(kelvin: number, pressure = STANDARD_ATMOSPHERE): number {
  const share = ionizedShare(kelvin, pressure);
  return ((share / (1 + share)) * pressure) / (BOLTZMANN_CONSTANT * kelvin);
}

// ---- Menengah: plasma oscillation and radio waves ----

/** Plasma frequency, Hz (not rad/s). */
export const plasmaFrequency = (density: number) => Math.sqrt((density * ELEMENTARY_CHARGE ** 2) / (VACUUM_PERMITTIVITY * ELECTRON_MASS)) / (2 * Math.PI);
/** Field that pulls a displaced sheet of electrons back, V/m. */
export const restoringField = (density: number, shift: number) => (density * ELEMENTARY_CHARGE * shift) / VACUUM_PERMITTIVITY;
/** Density that just reflects a wave arriving `degrees` from the vertical, 1/m3. */
export const reflectingDensity = (frequency: number, degrees: number) => {
  const f = frequency * Math.cos((degrees * Math.PI) / 180);
  return (4 * Math.PI ** 2 * f ** 2 * VACUUM_PERMITTIVITY * ELECTRON_MASS) / ELEMENTARY_CHARGE ** 2;
};
export const reflects = (density: number, frequency: number, degrees: number) => frequency * Math.cos((degrees * Math.PI) / 180) < plasmaFrequency(density);

/** Ray [x, y] through a flat layer whose density rises evenly from its bottom (y = 0) to its middle (y = half) and falls again.
 *  It starts on the ground at x = 0, y = -below, and ends on the ground or `above` over the layer. */
export function ray(density: number, frequency: number, degrees: number, below: number, half: number, above: number): [number, number][] {
  const [sin, cos] = [Math.sin((degrees * Math.PI) / 180), Math.cos((degrees * Math.PI) / 180)];
  const peak = (plasmaFrequency(density) / frequency) ** 2; // 1 - index^2 in the middle
  const start = (below * sin) / cos;
  const through = peak < cos ** 2;
  // inside the layer dx/dy = sin / sqrt(cos^2 - peak y / half), so x is a known function of q = that square root
  const last = through ? Math.sqrt(cos ** 2 - peak) : 0;
  const steps = 24;
  const climb = Array.from({ length: steps + 1 }, (_, i): [number, number] => {
    const q = cos + ((last - cos) * i) / steps;
    return [start + ((2 * sin * half) / peak) * (cos - q), (half * (cos ** 2 - q ** 2)) / peak];
  });
  const [turnX] = climb[steps];
  const mirror = climb.slice(0, -1).reverse().map(([x, y]): [number, number] => [2 * turnX - x, through ? 2 * half - y : y]);
  const end = 2 * turnX - start;
  return [[0, -below], ...climb, ...mirror, through ? [end + (above * sin) / cos, 2 * half + above] : [end + start, -below]];
}

// ---- Lanjut: screening and magnetic field; temperatures as kT in eV ----

export const EV_KELVIN = ELEMENTARY_CHARGE / BOLTZMANN_CONSTANT;
/** Debye length of the electrons, m. */
export const debyeLength = (density: number, ev: number) => Math.sqrt((VACUUM_PERMITTIVITY * ev) / (density * ELEMENTARY_CHARGE));
/** Electrons inside a ball of one Debye length. */
export const debyeNumber = (density: number, ev: number) => (4 / 3) * Math.PI * density * debyeLength(density, ev) ** 3;
/** Screened potential divided by the potential without plasma; r in Debye lengths. */
export const screening = (r: number) => Math.exp(-r);
/** Share of the charge that is already covered inside r Debye lengths. */
export const covered = (r: number) => 1 - (1 + r) * Math.exp(-r);

/** Gyration radius at the speed √(2kT/m) across the field, m. */
export const gyroRadius = (ev: number, tesla: number, mass = ELECTRON_MASS) => Math.sqrt(2 * mass * ev * ELEMENTARY_CHARGE) / (ELEMENTARY_CHARGE * tesla);
export const protonRadius = (ev: number, tesla: number) => gyroRadius(ev, tesla, PROTON_MASS);
/** Turns per second of an electron around a field line, Hz. */
export const gyroFrequency = (tesla: number) => (ELEMENTARY_CHARGE * tesla) / (2 * Math.PI * ELECTRON_MASS);
/** Pressure of electrons and ions together at equal temperature, Pa. */
export const plasmaPressure = (density: number, ev: number) => 2 * density * ev * ELEMENTARY_CHARGE;
export const magneticPressure = (tesla: number) => tesla ** 2 / (2 * VACUUM_PERMEABILITY);
export const beta = (density: number, ev: number, tesla: number) => plasmaPressure(density, ev) / magneticPressure(tesla);
