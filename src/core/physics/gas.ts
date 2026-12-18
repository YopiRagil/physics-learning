// Ideal gas and kinetic theory in SI units (K, Pa, m^3, mol, kg, m/s, J). Pure functions, no DOM access.
import { AVOGADRO_CONSTANT, BOLTZMANN_CONSTANT } from './constants';
import { GAS_CONSTANT } from './thermo';

function requirePositive(value: number, name: string): void {
  if (typeof value !== 'number' || !Number.isFinite(value) || value <= 0) throw new RangeError(`${name} must be a positive finite number, got ${value}`);
}

/** A gas with its molar mass in kg/mol (textbook values from standard atomic weights, rounded; to be confirmed by the reviewer). */
export interface Gas {
  id: string;
  name: string;
  formula: string;
  molarMass: number;
}

export const GASES: Record<string, Gas> = {
  h2: { id: 'h2', name: 'Hidrogen', formula: 'H₂', molarMass: 2.016e-3 },
  he: { id: 'he', name: 'Helium', formula: 'He', molarMass: 4.0026e-3 },
  n2: { id: 'n2', name: 'Nitrogen', formula: 'N₂', molarMass: 28.014e-3 },
  o2: { id: 'o2', name: 'Oksigen', formula: 'O₂', molarMass: 31.998e-3 },
  co2: { id: 'co2', name: 'Karbon dioksida', formula: 'CO₂', molarMass: 44.009e-3 },
};

/** Mass of one molecule, kg: M / N_A. */
export function moleculeMass(molarMass: number): number {
  requirePositive(molarMass, 'molarMass');
  return molarMass / AVOGADRO_CONSTANT;
}

/** Pressure of n mol of ideal gas at temperature T (K) in volume V (m^3), Pa: n R T / V. */
export function idealPressure(moles: number, temperature: number, volume: number): number {
  requirePositive(moles, 'moles');
  requirePositive(temperature, 'temperature');
  requirePositive(volume, 'volume');
  return (moles * GAS_CONSTANT * temperature) / volume;
}

/** Pressure from molecular motion, Pa: (1/3) (N / V) m v_rms^2, with N molecules of mass m (kg) in V (m^3). */
export function kineticPressure(molecules: number, volume: number, mass: number, vrmsValue: number): number {
  requirePositive(molecules, 'molecules');
  requirePositive(volume, 'volume');
  requirePositive(mass, 'mass');
  requirePositive(vrmsValue, 'vrms');
  return ((molecules / volume) * mass * vrmsValue * vrmsValue) / 3;
}

/** Mean translational kinetic energy per molecule, J: (3/2) k T. */
export function meanKineticEnergy(temperature: number): number {
  requirePositive(temperature, 'temperature');
  return 1.5 * BOLTZMANN_CONSTANT * temperature;
}

/** Root-mean-square speed, m/s: sqrt(3 k T / m). */
export function vrms(temperature: number, mass: number): number {
  requirePositive(temperature, 'temperature');
  requirePositive(mass, 'mass');
  return Math.sqrt((3 * BOLTZMANN_CONSTANT * temperature) / mass);
}

/** Mean speed, m/s: sqrt(8 k T / (pi m)). */
export function meanSpeed(temperature: number, mass: number): number {
  requirePositive(temperature, 'temperature');
  requirePositive(mass, 'mass');
  return Math.sqrt((8 * BOLTZMANN_CONSTANT * temperature) / (Math.PI * mass));
}

/** Most probable speed, m/s: sqrt(2 k T / m). */
export function mostProbableSpeed(temperature: number, mass: number): number {
  requirePositive(temperature, 'temperature');
  requirePositive(mass, 'mass');
  return Math.sqrt((2 * BOLTZMANN_CONSTANT * temperature) / mass);
}

/** Maxwell-Boltzmann speed density, s/m (the area under the curve is 1): 4 pi (m / 2 pi k T)^(3/2) v^2 exp(-m v^2 / 2 k T). */
export function maxwellDensity(speed: number, temperature: number, mass: number): number {
  requirePositive(temperature, 'temperature');
  requirePositive(mass, 'mass');
  if (typeof speed !== 'number' || !Number.isFinite(speed) || speed < 0) throw new RangeError(`speed must be a finite number of at least 0, got ${speed}`);
  const kT = BOLTZMANN_CONSTANT * temperature;
  return 4 * Math.PI * Math.pow(mass / (2 * Math.PI * kT), 1.5) * speed * speed * Math.exp((-mass * speed * speed) / (2 * kT));
}

/** Complementary error function with fractional error below 1.2e-7 everywhere (Chebyshev fit, Numerical Recipes "erfcc"). */
export function erfc(z: number): number {
  const x = Math.abs(z);
  const t = 1 / (1 + 0.5 * x);
  const poly =
    -x * x -
    1.26551223 +
    t * (1.00002368 + t * (0.37409196 + t * (0.09678418 + t * (-0.18628806 + t * (0.27886807 + t * (-1.13520398 + t * (1.48851587 + t * (-0.82215223 + t * 0.17087277))))))));
  const ans = t * Math.exp(poly);
  return z >= 0 ? ans : 2 - ans;
}

/** Fraction of molecules with speed above v0 (m/s): erfc(x / sqrt(2)) + sqrt(2/pi) x exp(-x^2 / 2), x = v0 / sqrt(k T / m). */
export function fractionAbove(v0: number, temperature: number, mass: number): number {
  requirePositive(temperature, 'temperature');
  requirePositive(mass, 'mass');
  if (typeof v0 !== 'number' || !Number.isFinite(v0) || v0 < 0) throw new RangeError(`v0 must be a finite number of at least 0, got ${v0}`);
  const x = v0 / Math.sqrt((BOLTZMANN_CONSTANT * temperature) / mass);
  return erfc(x / Math.SQRT2) + Math.sqrt(2 / Math.PI) * x * Math.exp((-x * x) / 2);
}
