// Hubble's law and basic cosmology: recession speed and low redshift, the age of the universe, the scale factor and the distance
// measures of a spatially flat universe with matter and a cosmological constant (flat Lambda-CDM). Units: km/s, Mpc, Gyr unless the name
// says otherwise; H0 in km/s/Mpc. The model is idealized (no radiation, no curvature, constant H0 and density parameters, a rounded
// range of H0 values). Pure functions.

import { SPEED_OF_LIGHT } from './constants';

/** One megaparsec in m: 1 pc = 648000/pi au, au = 149597870700 m. */
export const MEGAPARSEC = 3.0856775814913673e22;

/** One light-year in m (Julian year, c * 365,25 d). */
export const LIGHT_YEAR = 9.4607304725808e15;

/** One gigayear in s (Julian year 365,25 d). */
export const GIGAYEAR = 3.15576e16;

/** Speed of light in km/s. */
export const SPEED_OF_LIGHT_KMS = SPEED_OF_LIGHT / 1000;

/** One megaparsec in millions of light-years. */
export const MEGAPARSEC_IN_MLY = MEGAPARSEC / LIGHT_YEAR / 1e6;

/** Rest wavelength of the hydrogen-alpha line used in the module, nm (rounded). */
export const H_ALPHA_NM = 656.3;

function requirePositive(value: number, name: string): void {
  if (typeof value !== 'number' || !Number.isFinite(value) || value <= 0) throw new RangeError(`${name} must be a positive finite number, got ${value}`);
}

function requireNonNegative(value: number, name: string): void {
  if (typeof value !== 'number' || !Number.isFinite(value) || value < 0) throw new RangeError(`${name} must be a non-negative finite number, got ${value}`);
}

function requireMatterFraction(value: number): void {
  if (typeof value !== 'number' || !Number.isFinite(value) || value <= 0 || value > 1) throw new RangeError(`matter fraction must be in (0, 1], got ${value}`);
}

/** Hubble's law: recession speed v = H0 d, in km/s (H0 in km/s/Mpc, d in Mpc). */
export function recessionSpeed(hubble: number, distanceMpc: number): number {
  requirePositive(hubble, 'hubble');
  requireNonNegative(distanceMpc, 'distanceMpc');
  return hubble * distanceMpc;
}

/** Low-redshift approximation z = v / c (valid for z well below 0,1). */
export function lowRedshift(speedKms: number): number {
  requireNonNegative(speedKms, 'speedKms');
  return speedKms / SPEED_OF_LIGHT_KMS;
}

/** Observed wavelength of a line with rest wavelength lambda: lambda (1 + z). */
export function observedWavelength(restWavelength: number, redshift: number): number {
  requirePositive(restWavelength, 'restWavelength');
  requireNonNegative(redshift, 'redshift');
  return restWavelength * (1 + redshift);
}

/** Distance in million light-years of a distance in Mpc. */
export function mpcToMly(distanceMpc: number): number {
  requireNonNegative(distanceMpc, 'distanceMpc');
  return distanceMpc * MEGAPARSEC_IN_MLY;
}

/** Hubble time 1 / H0, in Gyr. */
export function hubbleTime(hubble: number): number {
  requirePositive(hubble, 'hubble');
  return MEGAPARSEC / (hubble * 1000) / GIGAYEAR;
}

/** Hubble distance c / H0, in Mpc. */
export function hubbleDistance(hubble: number): number {
  requirePositive(hubble, 'hubble');
  return SPEED_OF_LIGHT_KMS / hubble;
}

/** Dimensionless expansion rate E(z) = H(z)/H0 = sqrt(Om (1+z)^3 + (1 - Om)) of a flat universe with matter fraction Om. */
export function expansionRate(redshift: number, matter: number): number {
  requireNonNegative(redshift, 'redshift');
  requireMatterFraction(matter);
  return Math.sqrt(matter * Math.pow(1 + redshift, 3) + (1 - matter));
}

/** Age of a flat universe today, in Gyr: 2 asinh(sqrt(OL/Om)) / (3 H0 sqrt(OL)); for Om = 1 it is 2/(3 H0). */
export function universeAge(hubble: number, matter: number): number {
  requireMatterFraction(matter);
  const th = hubbleTime(hubble);
  const lambda = 1 - matter;
  if (lambda < 1e-9) return (2 / 3) * th;
  return ((2 * Math.asinh(Math.sqrt(lambda / matter))) / (3 * Math.sqrt(lambda))) * th;
}

/** Scale factor a(t) with a = 1 today (t0 = universeAge): a = (Om/OL)^(1/3) sinh(1,5 sqrt(OL) H0 t)^(2/3); a = (1,5 H0 t)^(2/3) for Om = 1. */
export function scaleFactor(timeGyr: number, hubble: number, matter: number): number {
  requireNonNegative(timeGyr, 'timeGyr');
  requireMatterFraction(matter);
  const h0t = timeGyr / hubbleTime(hubble);
  const lambda = 1 - matter;
  if (lambda < 1e-9) return Math.pow(1.5 * h0t, 2 / 3);
  return Math.pow(matter / lambda, 1 / 3) * Math.pow(Math.sinh(1.5 * Math.sqrt(lambda) * h0t), 2 / 3);
}

/** Simpson integral of f over [a, b] with n (even) intervals (2000 intervals are far more accurate than the display for z up to about 10). */
function simpson(f: (x: number) => number, a: number, b: number, n: number): number {
  const h = (b - a) / n;
  let sum = f(a) + f(b);
  for (let i = 1; i < n; i++) sum += f(a + i * h) * (i % 2 === 0 ? 2 : 4);
  return (sum * h) / 3;
}

/** Comoving distance to redshift z, in Mpc: (c/H0) integral dz/E(z). */
export function comovingDistance(redshift: number, hubble: number, matter: number): number {
  requireNonNegative(redshift, 'redshift');
  if (redshift === 0) return 0;
  return hubbleDistance(hubble) * simpson((x) => 1 / expansionRate(x, matter), 0, redshift, 2000);
}

/** Light travel (lookback) time to redshift z, in Gyr: (1/H0) integral dz/((1+z) E(z)). */
export function lookbackTime(redshift: number, hubble: number, matter: number): number {
  requireNonNegative(redshift, 'redshift');
  if (redshift === 0) return 0;
  return hubbleTime(hubble) * simpson((x) => 1 / ((1 + x) * expansionRate(x, matter)), 0, redshift, 2000);
}

/** Luminosity distance (1 + z) times the comoving distance, in Mpc. */
export function luminosityDistance(redshift: number, hubble: number, matter: number): number {
  return (1 + redshift) * comovingDistance(redshift, hubble, matter);
}

/** Angular diameter distance comoving distance / (1 + z), in Mpc. */
export function angularDiameterDistance(redshift: number, hubble: number, matter: number): number {
  return comovingDistance(redshift, hubble, matter) / (1 + redshift);
}

/** Distance modulus m - M = 5 log10(D_L / 10 pc) for a luminosity distance in Mpc (D_L > 0). */
export function distanceModulus(luminosityDistanceMpc: number): number {
  requirePositive(luminosityDistanceMpc, 'luminosityDistanceMpc');
  return 5 * Math.log10((luminosityDistanceMpc * 1e6) / 10);
}

/** Speed fraction v/c that the special-relativistic Doppler formula gives for a redshift z (not the cosmological recession speed). */
export function dopplerSpeedFraction(redshift: number): number {
  requireNonNegative(redshift, 'redshift');
  const s = (1 + redshift) * (1 + redshift);
  return (s - 1) / (s + 1);
}
