// Stars: black-body luminosity and colour peak, rough main-sequence scaling laws, distance, flux and magnitude. SI units unless a
// name says otherwise. Nominal solar values are the IAU 2015 nominal constants; the main-sequence power laws are rough textbook
// approximations (real stars scatter widely around them).

/** Stefan-Boltzmann constant, W m^-2 K^-4 (CODATA 2018). */
export const STEFAN_BOLTZMANN = 5.670374419e-8;
/** Wien displacement constant, m K (CODATA 2018). */
export const WIEN_CONSTANT = 2.897771955e-3;
export const SUN_LUMINOSITY = 3.828e26;
export const SUN_RADIUS = 6.957e8;
export const SUN_TEMPERATURE = 5772;
/** Absolute bolometric magnitude of the Sun (IAU 2015 zero point). */
export const SUN_BOLOMETRIC_MAGNITUDE = 4.74;
export const PARSEC = 3.0857e16;
export const LIGHT_YEAR = 9.4607e15;

/** Luminosity, W, of a black-body sphere of radius r (m) and surface temperature T (K). */
export function luminosity(radius: number, temperature: number): number {
  return 4 * Math.PI * radius * radius * STEFAN_BOLTZMANN * temperature ** 4;
}

/** Wavelength of the peak of the black-body spectrum, m. */
export function peakWavelength(temperature: number): number {
  return WIEN_CONSTANT / temperature;
}

/** Rough main-sequence star of mass m (solar masses, about 0.1 to 20): L = m^3.5, R = m^0.8 (both solar units). */
export function mainSequence(mass: number): { luminosity: number; radius: number; temperature: number; lifetimeGyr: number } {
  const lum = mass ** 3.5;
  const radius = mass ** 0.8;
  return {
    luminosity: lum,
    radius,
    temperature: SUN_TEMPERATURE * (lum / (radius * radius)) ** 0.25,
    lifetimeGyr: (10 * mass) / lum,
  };
}

export type Fate = 'red-dwarf' | 'white-dwarf' | 'neutron-star' | 'black-hole';

/** Very rough end state from the initial mass in solar masses (the boundaries are uncertain). */
export function fate(mass: number): Fate {
  if (mass < 0.5) return 'red-dwarf';
  if (mass < 8) return 'white-dwarf';
  if (mass < 20) return 'neutron-star';
  return 'black-hole';
}

/** Flux, W/m^2, at distance d (m) from a source of luminosity L (W). */
export function flux(lum: number, distance: number): number {
  return lum / (4 * Math.PI * distance * distance);
}

/** Apparent bolometric magnitude of a star with luminosity in solar units at distance in parsec. */
export function apparentMagnitude(solarLuminosity: number, parsec: number): number {
  return SUN_BOLOMETRIC_MAGNITUDE - 2.5 * Math.log10(solarLuminosity) + 5 * Math.log10(parsec / 10);
}

/** Annual parallax in arcseconds of a star at the given distance in parsec. */
export function parallax(parsec: number): number {
  return 1 / parsec;
}
