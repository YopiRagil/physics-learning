// Heat transfer in SI units (W, K, m, m^2): conduction through a slab, convection from a surface to a moving fluid (Newton's law of
// cooling), a wall with a convective film in series, and thermal radiation (Stefan-Boltzmann and Wien). Steady state only.
// Pure functions, no DOM access.

/** Stefan-Boltzmann constant, W/(m^2 K^4) (CODATA 2018). */
export const STEFAN_BOLTZMANN = 5.670374419e-8;

/** Wien displacement constant, m K (CODATA 2018). */
export const WIEN_CONSTANT = 2.897771955e-3;

function requirePositive(value: number, name: string): void {
  if (typeof value !== 'number' || !Number.isFinite(value) || value <= 0) throw new RangeError(`${name} must be a positive finite number, got ${value}`);
}

/** Thermal resistance of a slab, K/W: L / (k A). */
export function conductionResistance(conductivity: number, area: number, length: number): number {
  requirePositive(conductivity, 'conductivity');
  requirePositive(area, 'area');
  requirePositive(length, 'length');
  return length / (conductivity * area);
}

/** Heat flow through a slab, W: k A (Thot - Tcold) / L (positive from hot to cold; the temperature difference may be zero). */
export function conductionPower(conductivity: number, area: number, length: number, deltaT: number): number {
  if (!Number.isFinite(deltaT)) throw new RangeError('deltaT must be finite');
  return deltaT / conductionResistance(conductivity, area, length);
}

/** Thermal resistance of a convective film, K/W: 1 / (h A). */
export function convectionResistance(coefficient: number, area: number): number {
  requirePositive(coefficient, 'coefficient');
  requirePositive(area, 'area');
  return 1 / (coefficient * area);
}

/** Convective heat flow, W: h A (Tsurface - Tfluid). */
export function convectionPower(coefficient: number, area: number, deltaT: number): number {
  if (!Number.isFinite(deltaT)) throw new RangeError('deltaT must be finite');
  return deltaT / convectionResistance(coefficient, area);
}

export interface WallFlow {
  /** Resistance of the wall, K/W. */
  wallResistance: number;
  /** Resistance of the outer convective film, K/W. */
  filmResistance: number;
  /** Heat flow through both, W. */
  power: number;
  /** Temperature of the outer surface of the wall, K (or deg C: same scale as the inputs). */
  surfaceTemperature: number;
  /** Fraction of the total temperature difference that falls across the wall, 0..1. */
  wallShare: number;
}

/**
 * A wall (thickness `length`, conductivity `conductivity`, area `area`) whose inner face is held at `inner` and which loses heat to air
 * at `outer` through a convective film `coefficient`. The two resistances are in series: P = (inner - outer) / (R_wall + R_film).
 */
export function wallWithFilm(conductivity: number, length: number, area: number, coefficient: number, inner: number, outer: number): WallFlow {
  const wallResistance = conductionResistance(conductivity, area, length);
  const filmResistance = convectionResistance(coefficient, area);
  const total = wallResistance + filmResistance;
  const power = (inner - outer) / total;
  return { wallResistance, filmResistance, power, surfaceTemperature: inner - power * wallResistance, wallShare: wallResistance / total };
}

/** Power radiated by a grey surface, W: emissivity * sigma * A * T^4 (T in kelvin). */
export function radiatedPower(emissivity: number, area: number, temperature: number): number {
  requirePositive(emissivity, 'emissivity');
  if (emissivity > 1) throw new RangeError('emissivity must be at most 1');
  requirePositive(area, 'area');
  requirePositive(temperature, 'temperature');
  return emissivity * STEFAN_BOLTZMANN * area * temperature ** 4;
}

/** Net radiated power to surroundings at `surroundings` kelvin, W: emissivity * sigma * A * (T^4 - Ts^4); negative when the body is colder. */
export function netRadiatedPower(emissivity: number, area: number, temperature: number, surroundings: number): number {
  return radiatedPower(emissivity, area, temperature) - radiatedPower(emissivity, area, surroundings);
}

/** Wavelength of peak emission of a blackbody, m: b / T. */
export function wienPeak(temperature: number): number {
  requirePositive(temperature, 'temperature');
  return WIEN_CONSTANT / temperature;
}
