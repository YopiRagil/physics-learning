// Thermal expansion of solids and liquids: linear, area and volume expansion, the overflow of a liquid from its container, the
// anomalous density of water, and the bimetallic strip. SI units (m, m^2, m^3, K, kg/m^3) unless the name says otherwise; temperatures
// in degrees Celsius. Coefficients are rounded textbook averages near room temperature and are treated as constant (real coefficients
// change slowly with temperature). The bimetal uses the equal-thickness, equal-modulus idealization. Pure functions.

/** Reference temperature at which lengths, areas and volumes are given, deg C. */
export const REFERENCE_TEMPERATURE = 20;

export interface SolidMaterial {
  id: string;
  name: string;
  /** Linear expansion coefficient, 1/K. */
  alpha: number;
}

/** Solids offered by the module (rounded textbook values). */
export const SOLIDS: Record<string, SolidMaterial> = {
  aluminium: { id: 'aluminium', name: 'Aluminium', alpha: 23e-6 },
  brass: { id: 'brass', name: 'Kuningan', alpha: 19e-6 },
  copper: { id: 'copper', name: 'Tembaga', alpha: 17e-6 },
  iron: { id: 'iron', name: 'Besi', alpha: 12e-6 },
  glass: { id: 'glass', name: 'Kaca biasa', alpha: 9e-6 },
};

export interface LiquidMaterial {
  id: string;
  name: string;
  /** Volume expansion coefficient, 1/K; null for water, whose volume follows the density formula (water is not linear). */
  gamma: number | null;
}

/** Liquids offered by the module (rounded textbook averages; sources differ by about 10 %). */
export const LIQUIDS: Record<string, LiquidMaterial> = {
  ethanol: { id: 'ethanol', name: 'Etanol', gamma: 1.1e-3 },
  glycerin: { id: 'glycerin', name: 'Gliserin', gamma: 5.0e-4 },
  mercury: { id: 'mercury', name: 'Raksa', gamma: 1.8e-4 },
  water: { id: 'water', name: 'Air', gamma: null },
};

export interface BimetalPair {
  id: string;
  name: string;
  /** Strip that expands more (larger alpha). */
  high: SolidMaterial;
  /** Strip that expands less (smaller alpha). */
  low: SolidMaterial;
}

/** Bimetal pairs offered by the module. */
export const BIMETALS: Record<string, BimetalPair> = {
  alfe: { id: 'alfe', name: 'Aluminium dan besi', high: SOLIDS.aluminium, low: SOLIDS.iron },
  brfe: { id: 'brfe', name: 'Kuningan dan besi', high: SOLIDS.brass, low: SOLIDS.iron },
  cufe: { id: 'cufe', name: 'Tembaga dan besi', high: SOLIDS.copper, low: SOLIDS.iron },
};

function requireFinite(value: number, name: string): void {
  if (typeof value !== 'number' || !Number.isFinite(value)) throw new RangeError(`${name} must be a finite number, got ${value}`);
}

function requirePositive(value: number, name: string): void {
  if (typeof value !== 'number' || !Number.isFinite(value) || value <= 0) throw new RangeError(`${name} must be a positive finite number, got ${value}`);
}

/** Temperature change from the reference temperature, K. */
export function temperatureChange(temperature: number): number {
  requireFinite(temperature, 'temperature');
  return temperature - REFERENCE_TEMPERATURE;
}

/** Linear expansion: change in length dL = alpha L0 dT, in the unit of L0. */
export function lengthChange(alpha: number, length: number, deltaT: number): number {
  requirePositive(alpha, 'alpha');
  requirePositive(length, 'length');
  requireFinite(deltaT, 'deltaT');
  return alpha * length * deltaT;
}

/** Area expansion (small dT): dA = 2 alpha A0 dT, in the unit of A0. */
export function areaChange(alpha: number, area: number, deltaT: number): number {
  requirePositive(alpha, 'alpha');
  requirePositive(area, 'area');
  requireFinite(deltaT, 'deltaT');
  return 2 * alpha * area * deltaT;
}

/** Volume expansion coefficient of a solid, gamma = 3 alpha (small alpha dT). */
export function solidVolumeCoefficient(alpha: number): number {
  requirePositive(alpha, 'alpha');
  return 3 * alpha;
}

/** Volume change dV = gamma V0 dT, in the unit of V0. */
export function volumeChange(gamma: number, volume: number, deltaT: number): number {
  requirePositive(gamma, 'gamma');
  requirePositive(volume, 'volume');
  requireFinite(deltaT, 'deltaT');
  return gamma * volume * deltaT;
}

/**
 * Density of air-free water at 1 atm, kg/m^3, for 0 to 40 deg C (Tanaka et al. 2001 formula, rounded form):
 * rho = 999.974950 (1 - (T - 3.983035)^2 (T + 301.797) / (522528.9 (T + 69.34881))).
 */
export function waterDensity(temperature: number): number {
  requireFinite(temperature, 'temperature');
  if (temperature < 0 || temperature > 40) throw new RangeError(`temperature must be between 0 and 40 deg C, got ${temperature}`);
  const t = temperature;
  return 999.97495 * (1 - ((t - 3.983035) * (t - 3.983035) * (t + 301.797)) / (522528.9 * (t + 69.34881)));
}

/** Volume of a liquid at `temperature` for a volume `volume0` at the reference temperature (water follows its density). */
export function liquidVolume(liquid: LiquidMaterial, volume0: number, temperature: number): number {
  requirePositive(volume0, 'volume0');
  if (liquid.gamma === null) return (volume0 * waterDensity(REFERENCE_TEMPERATURE)) / waterDensity(temperature);
  return volume0 + volumeChange(liquid.gamma, volume0, temperatureChange(temperature));
}

/** Change in volume of the liquid relative to the reference temperature, in the unit of volume0. */
export function liquidVolumeChange(liquid: LiquidMaterial, volume0: number, temperature: number): number {
  return liquidVolume(liquid, volume0, temperature) - volume0;
}

/** Change in the inner volume of a glass container: gamma = 3 alpha_glass (same unit as volume0). */
export function containerVolumeChange(volume0: number, temperature: number): number {
  return volumeChange(solidVolumeCoefficient(SOLIDS.glass.alpha), volume0, temperatureChange(temperature));
}

/** Overflow (positive) or drop (negative) of a liquid in a filled glass container: liquid volume change minus container volume change. */
export function overflowVolume(liquid: LiquidMaterial, volume0: number, temperature: number): number {
  return liquidVolumeChange(liquid, volume0, temperature) - containerVolumeChange(volume0, temperature);
}

/**
 * Radius of curvature of a bimetal strip of total thickness h (two bonded strips of equal thickness, equal elastic moduli),
 * R = 2 h / (3 (alpha_high - alpha_low) dT), in m. The strip bends toward the side of the metal that expands LESS when dT > 0.
 * Returns Infinity when dT = 0.
 */
export function bimetalRadius(pair: BimetalPair, totalThickness: number, deltaT: number): number {
  requirePositive(totalThickness, 'totalThickness');
  requireFinite(deltaT, 'deltaT');
  if (deltaT === 0) return Infinity;
  return (2 * totalThickness) / (3 * (pair.high.alpha - pair.low.alpha) * Math.abs(deltaT));
}

/** Deflection of the free end of a strip of length L clamped at the other end, delta = R (1 - cos(L / R)), in m (0 when R is Infinity). */
export function bimetalTipDeflection(radius: number, length: number): number {
  requirePositive(length, 'length');
  if (radius === Infinity) return 0;
  requirePositive(radius, 'radius');
  return radius * (1 - Math.cos(length / radius));
}

/** Bending angle of the free end, L / R, in rad. */
export function bimetalBendAngle(radius: number, length: number): number {
  requirePositive(length, 'length');
  return radius === Infinity ? 0 : length / radius;
}

/** Temperature change needed for the small-deflection tip movement delta: dT = 4 h delta / (3 (alpha_high - alpha_low) L^2), in K. */
export function temperatureChangeForDeflection(pair: BimetalPair, totalThickness: number, length: number, deflection: number): number {
  requirePositive(totalThickness, 'totalThickness');
  requirePositive(length, 'length');
  requirePositive(deflection, 'deflection');
  return (4 * totalThickness * deflection) / (3 * (pair.high.alpha - pair.low.alpha) * length * length);
}
