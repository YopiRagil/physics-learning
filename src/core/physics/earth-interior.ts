// Inside the Earth: layers, a rough temperature curve, gravity and pressure from four layers of constant density, and heat from below.
// Depths in km. The densities are rounded averages chosen so that the total mass is right; see docs/specs/2026-12-23-earth-interior-design.md.
import { G } from './constants';

export const RADIUS = 6371;
export interface Layer {
  name: string;
  state: string;
  /** Depth range, km. */
  top: number;
  bottom: number;
  density: number; // kg/m^3
  color: string;
}
export const LAYERS: Layer[] = [
  { name: 'Kerak', state: 'padat', top: 0, bottom: 35, density: 2800, color: '#a3734c' },
  { name: 'Mantel', state: 'padat, mengalir sangat lambat', top: 35, bottom: 2890, density: 4470, color: '#dc5b2e' },
  { name: 'Inti luar', state: 'cair', top: 2890, bottom: 5150, density: 11000, color: '#f59e0b' },
  { name: 'Inti dalam', state: 'padat', top: 5150, bottom: RADIUS, density: 12900, color: '#fde68a' },
];
export const layerAt = (depth: number) => LAYERS.find((layer) => depth < layer.bottom) ?? LAYERS[3];

/** Rough estimate, degrees C: [depth, temperature]. */
const HEAT: [number, number][] = [[0, 15], [35, 700], [120, 1350], [660, 1600], [2700, 2400], [2890, 3700], [5150, 5400], [RADIUS, 5600]];
export function temperatureAt(depth: number): number {
  const i = Math.max(1, HEAT.findIndex(([d]) => d >= depth));
  const [[d0, t0], [d1, t1]] = [HEAT[i - 1], HEAT[i]];
  return t0 + ((t1 - t0) * (depth - d0)) / (d1 - d0);
}

/** Mass, kg, inside a radius in km. */
export function massInside(r: number): number {
  let sum = 0;
  for (const { top, bottom, density } of LAYERS) {
    const [inner, outer] = [RADIUS - bottom, Math.min(r, RADIUS - top)];
    if (outer > inner) sum += (4 / 3) * Math.PI * (outer ** 3 - inner ** 3) * 1e9 * density;
  }
  return sum;
}
/** Gravity, m/s^2, at a depth. */
export const gravityAt = (depth: number) => (depth >= RADIUS ? 0 : (G * massInside(RADIUS - depth)) / ((RADIUS - depth) * 1000) ** 2);
/** The same for an Earth of one density: it falls evenly to zero. */
export const evenGravity = (depth: number) => gravityAt(0) * (1 - depth / RADIUS);
/** Pressure, Pa, in steps of 5 km from the surface to the centre. */
const PRESSURE = (() => {
  const list = [0];
  for (let d = 0; d < RADIUS; d += 5) list.push(list[list.length - 1] + layerAt(d + 2.5).density * gravityAt(d + 2.5) * 5000);
  return list;
})();
export function pressureAt(depth: number): number {
  const i = Math.min(PRESSURE.length - 2, Math.floor(depth / 5));
  return PRESSURE[i] + (PRESSURE[i + 1] - PRESSURE[i]) * (depth / 5 - i);
}

/** Conductivity of rock, W/(m K), rounded examples. */
export const ROCKS: Record<string, { label: string; conductivity: number }> = {
  granite: { label: 'granit', conductivity: 3 },
  sandstone: { label: 'batu pasir', conductivity: 2.5 },
  clay: { label: 'batu lempung', conductivity: 1.5 },
};
export const GROUND = 25; // C at the surface
export const rockTemperature = (gradient: number, depth: number) => GROUND + gradient * depth;
/** Heat flow, mW/m^2, for a gradient in K/km. */
export const heatFlow = (conductivity: number, gradient: number) => conductivity * gradient;
/** Heat, W, that water brings up when it cools back to the surface temperature. */
export const wellPower = (kgPerSecond: number, temperature: number) => kgPerSecond * 4186 * (temperature - GROUND);
