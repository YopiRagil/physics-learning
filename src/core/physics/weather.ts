// Water cycle and local winds: evaporation, the sea and land breeze, and the water that runs off after rain. SI units.
// See docs/specs/2026-12-23-weather-design.md for the sources.
const LATENT = 2.45e6; // J/kg near 20 C
const AIR_DENSITY = 1.2;

/** Water that evaporates in a day, mm, when this much of the sunshine (W/m2, day average) goes into it. */
export const evaporation = (power: number) => (power * 86400) / LATENT;

/** Temperatures (C) of land and sea over the day; `swing` is how far the land warms and cools around the sea average. */
export function shore(hour: number, swing: number, cloud: number) {
  const s = swing * (1 - 0.7 * cloud);
  const land = 27 + s * Math.sin((2 * Math.PI * (hour - 8)) / 24) + 0.15 * s;
  const sea = 27 + 0.08 * s * Math.sin((2 * Math.PI * (hour - 11)) / 24);
  return { land, sea };
}
const LAYER = 500; // m, height of the moving air
/** Pressure difference (Pa) that drives the wind; positive blows from the sea to the land. */
export const push = (land: number, sea: number) => (AIR_DENSITY * 9.81 * LAYER * (land - sea)) / (273.15 + sea);
/** Example wind speed: friction leaves four tenths of the ideal speed. */
export const breeze = (pressure: number) => Math.sign(pressure) * 0.4 * Math.sqrt((2 * Math.abs(pressure)) / AIR_DENSITY);

/** Share of the rain that runs off and how long the land holds the water back (s); examples. */
export const LANDS = {
  forest: { name: 'Hutan', share: 0.2, hold: 4 * 3600, color: '#166534' },
  village: { name: 'Desa dan kebun', share: 0.45, hold: 2 * 3600, color: '#65a30d' },
  city: { name: 'Kota beton', share: 0.9, hold: 0.6 * 3600, color: '#64748b' },
} as const;
export type LandKey = keyof typeof LANDS;
/** Flow in the river (m3/s) at a time (s) after the rain starts; rain in mm/h, area in m2, length of the rain in s. */
export function runoff(land: LandKey, rain: number, area: number, lasting: number, time: number): number {
  const { share, hold } = LANDS[land];
  const inflow = (share * (rain / 1000) * area) / 3600;
  const grown = inflow * (1 - Math.exp(-Math.min(time, lasting) / hold));
  return time <= lasting ? grown : grown * Math.exp(-(time - lasting) / hold);
}
