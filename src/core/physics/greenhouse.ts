// Greenhouse effect: radiative equilibrium with a one-layer grey atmosphere, and CO2 forcing and warming.

/** Stefan-Boltzmann constant, W/m^2/K^4 (exact from the 2019 SI constants). */
export const STEFAN_BOLTZMANN = 5.670374419e-8;
/** Total solar irradiance at 1 AU, W/m^2 (Kopp & Lean 2011). */
export const SOLAR_IRRADIANCE = 1361;
/** Pre-industrial CO2 concentration, ppm. */
export const PREINDUSTRIAL_CO2 = 280;

/** Sunlight absorbed per square metre, averaged over the whole sphere. */
export const absorbedSunlight = (albedo: number, irradiance = SOLAR_IRRADIANCE): number => (irradiance * (1 - albedo)) / 4;

/** Equilibrium temperature without an atmosphere that absorbs infrared, K. */
export const equilibriumTemperature = (albedo: number, irradiance = SOLAR_IRRADIANCE): number =>
  (absorbedSunlight(albedo, irradiance) / STEFAN_BOLTZMANN) ** 0.25;

/** Surface temperature under one layer that absorbs the share `absorptivity` (0..1) of the surface infrared, K. */
export const surfaceTemperature = (albedo: number, absorptivity: number, irradiance = SOLAR_IRRADIANCE): number =>
  equilibriumTemperature(albedo, irradiance) * (2 / (2 - absorptivity)) ** 0.25;

/** Radiative forcing of CO2 relative to 280 ppm, W/m^2 (Myhre et al. 1998). */
export const co2Forcing = (ppm: number): number => 5.35 * Math.log(ppm / PREINDUSTRIAL_CO2);

/** Long-term equilibrium warming for a sensitivity in deg C per doubling of CO2. */
export const equilibriumWarming = (ppm: number, sensitivity: number): number =>
  sensitivity * Math.log2(ppm / PREINDUSTRIAL_CO2);
