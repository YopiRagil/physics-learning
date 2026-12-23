// Plates and volcanoes: plate travel, lava running down a slope, and gas coming out of rising magma. SI units unless noted.
// See docs/specs/2026-12-23-tectonics-design.md.

const G = 9.81;
/** Distance in km after `age` million years at `speed` mm a year (1 mm/yr is 1 km per million years). */
export const travel = (speed: number, age: number) => speed * age;

export interface Magma {
  name: string;
  silica: string;
  temperature: number; // C
  viscosity: number; // Pa s
  density: number; // kg/m^3
  color: string;
}
export const MAGMAS: Record<string, Magma> = {
  basalt: { name: 'Basal', silica: '45–52%', temperature: 1150, viscosity: 100, density: 2700, color: '#fbbf24' },
  andesite: { name: 'Andesit', silica: '52–63%', temperature: 1000, viscosity: 3500, density: 2500, color: '#f97316' },
  rhyolite: { name: 'Riolit', silica: 'di atas 63%', temperature: 800, viscosity: 1e8, density: 2300, color: '#dc2626' },
};
const DRAG = 0.01; // example value for fast, turbulent lava
/** Speed of a wide lava sheet in m/s: Jeffreys' equation, never faster than a turbulent stream. */
export function lavaSpeed(magma: Magma, slopeDeg: number, thickness: number): number {
  const pull = G * Math.sin((slopeDeg * Math.PI) / 180) * thickness;
  return Math.min((magma.density * pull * thickness) / (3 * magma.viscosity), Math.sqrt(pull / DRAG));
}

const SOLUBILITY = 4.11e-6; // mass fraction per sqrt(Pa), water in silica-rich melt
const STEAM = 8.314462618 / 0.018015; // J/(kg K)
const AIR = 101325;
export const BREAK = 0.75; // share of bubbles at which the foam tears apart
export const pressureAt = (magma: Magma, depth: number) => AIR + magma.density * G * depth;
/** Depth in m at which the first bubbles appear, water in percent of the mass. */
export const bubbleDepth = (magma: Magma, water: number) => Math.max(0, ((water / 100 / SOLUBILITY) ** 2 - AIR) / (magma.density * G));
/** Share of the volume that is gas, when no gas escapes. */
export function gasShare(magma: Magma, water: number, depth: number): number {
  const pressure = pressureAt(magma, depth);
  const free = Math.max(0, water / 100 - SOLUBILITY * Math.sqrt(pressure));
  const gas = (free * STEAM * (magma.temperature + 273.15)) / pressure;
  return gas / (gas + (1 - free) / magma.density);
}
/** Depth in m at which the gas share reaches BREAK. */
export function breakDepth(magma: Magma, water: number): number {
  let [low, high] = [0, bubbleDepth(magma, water)];
  if (gasShare(magma, water, 0) < BREAK) return 0;
  for (let i = 0; i < 50; i += 1) {
    const middle = (low + high) / 2;
    if (gasShare(magma, water, middle) > BREAK) low = middle;
    else high = middle;
  }
  return low;
}
