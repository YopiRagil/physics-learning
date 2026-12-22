// Electric power from sunlight, wind and falling water, and life-cycle emissions of an electricity mix. SI units.

/** Air density, kg/m^3 (about 15 deg C at sea level). */
export const AIR_DENSITY = 1.225;
/** Assumed example efficiencies. */
export const SOLAR_EFFICIENCY = 0.2;
export const WIND_POWER_COEFFICIENT = 0.4;
export const HYDRO_EFFICIENCY = 0.9;
/** Betz limit: the largest share of the wind's kinetic power a turbine can extract. */
export const BETZ_LIMIT = 16 / 27;

export const solarPower = (irradiance: number, area: number): number => SOLAR_EFFICIENCY * irradiance * area;

export const windPower = (speed: number, radius: number): number =>
  0.5 * AIR_DENSITY * Math.PI * radius * radius * speed ** 3 * WIND_POWER_COEFFICIENT;

export const hydroPower = (flow: number, head: number): number => HYDRO_EFFICIENCY * 1000 * 9.81 * flow * head;

export interface Source {
  id: string;
  name: string;
  /** Median life-cycle emissions, g CO2-eq per kWh (IPCC AR5 WG3 Annex III, 2014). */
  emission: number;
  renewable: boolean;
}

export const SOURCES: readonly Source[] = [
  { id: 'coal', name: 'Batu bara', emission: 820, renewable: false },
  { id: 'gas', name: 'Gas (siklus gabungan)', emission: 490, renewable: false },
  { id: 'solar', name: 'Surya skala besar', emission: 48, renewable: true },
  { id: 'geothermal', name: 'Panas bumi', emission: 38, renewable: true },
  { id: 'hydro', name: 'Air', emission: 24, renewable: true },
  { id: 'nuclear', name: 'Nuklir', emission: 12, renewable: false },
  { id: 'wind', name: 'Angin darat', emission: 11, renewable: true },
];

/** Average emissions and renewable share of a mix given as shares in any common unit. Returns null for an empty mix. */
export function mixResult(shares: Record<string, number>): { emission: number; renewableShare: number } | null {
  const total = SOURCES.reduce((sum, s) => sum + (shares[s.id] ?? 0), 0);
  if (total <= 0) return null;
  const emission = SOURCES.reduce((sum, s) => sum + (shares[s.id] ?? 0) * s.emission, 0) / total;
  const renewableShare = SOURCES.reduce((sum, s) => sum + (s.renewable ? (shares[s.id] ?? 0) : 0), 0) / total;
  return { emission, renewableShare };
}
