// Leidenfrost effect: water drops on a hot plate at 1 atm. SI units; temperatures in °C where named `celsius`.
// Sources and everything taken from memory or chosen as an example: docs/specs/2026-12-28-leidenfrost-design.md.

export const G = 9.81; // m/s²
export const BOIL = 100; // °C at 1 atm
/** Water near its boiling point: density, surface tension, latent heat, specific heat and conductivity. */
export const WATER = { density: 958, tension: 0.0589, latent: 2.257e6, heat: 4200, conductivity: 0.68 };
/** Example threshold; the real one changes with the liquid, the metal and its roughness. */
export const LEIDENFROST_POINT = 193; // °C
export const CAPILLARY = Math.sqrt(WATER.tension / (WATER.density * G)); // m
const STEFAN = 5.670374419e-8; // W/(m² K⁴)

/** Steam in the film, at the mean of plate and boiling temperature: straight-line fits to table values, ideal-gas density. */
export function steam(plate: number) {
  const mean = (plate + BOIL) / 2;
  return {
    conductivity: 0.0245 + 9.5e-5 * (mean - 100), // W/(m K)
    viscosity: 1.23e-5 + 4e-8 * (mean - 100), // Pa s
    density: (101325 * 0.018015) / (8.314 * (mean + 273.15)), // kg/m³
  };
}

/** Heat flux by conduction through a layer, W/m². */
export const conduction = (conductivity: number, difference: number, thickness: number): number => (conductivity * difference) / thickness;
export const filmFlux = (plate: number, film: number): number => conduction(steam(plate).conductivity, plate - BOIL, film);
/** Upper bound (black surfaces) of the radiated flux from plate to drop, W/m². */
export const radiation = (plate: number): number => STEFAN * ((plate + 273.15) ** 4 - (BOIL + 273.15) ** 4);
/** Speed at which the underside of the water evaporates, m/s. */
export const meltDown = (flux: number): number => flux / (WATER.density * WATER.latent);

export interface Shape {
  volume: number; // m³
  /** Radius of the flat underside. */
  base: number;
  /** Largest radius seen from above. */
  wide: number;
  height: number;
  /** Outline from the top centre to the edge of the underside: [radius, depth below the top]. */
  outline: [number, number][];
}

/** Resting drop that does not wet the plate (contact angle 180°): Young-Laplace outline with radius of curvature `top` at the apex. */
function dropShape(top: number): Shape {
  let [r, z, angle, volume, wide] = [0, 0, 0, 0, 0];
  const step = Math.min(top, CAPILLARY) / 160;
  const outline: [number, number][] = [[0, 0]];
  const slope = (rr: number, zz: number, a: number) => 2 / top + zz / CAPILLARY ** 2 - (rr < 1e-9 ? 1 / top : Math.sin(a) / rr);
  for (let n = 0; angle < Math.PI && n < 20000; n += 1) {
    const half = angle + (slope(r, z, angle) * step) / 2;
    const [rm, zm] = [r + (Math.cos(angle) * step) / 2, z + (Math.sin(angle) * step) / 2];
    const [dr, dz] = [Math.cos(half) * step, Math.sin(half) * step];
    angle += slope(rm, zm, half) * step;
    volume += Math.PI * (r + dr / 2) ** 2 * dz;
    r += dr;
    z += dz;
    wide = Math.max(wide, r);
    if (n % 8 === 0) outline.push([r, z]);
  }
  outline.push([r, z]);
  return { volume, base: Math.max(r, 0), wide, height: z, outline };
}

let table: Shape[] | undefined;
/** Shape of a floating drop of this volume (m³), between table entries. */
export function shapeOf(volume: number): Shape {
  table ??= Array.from({ length: 90 }, (_, k) => dropShape(1e-4 * 10 ** (k / 20))).filter((shape, k, all) => k === 0 || shape.volume > all[k - 1].volume);
  const k = Math.min(table.length - 1, Math.max(1, table.findIndex((shape) => shape.volume >= volume)));
  const [a, b] = [table[k - 1], table[k]];
  const f = Math.min(1, Math.max(0, Math.log(volume / a.volume) / Math.log(b.volume / a.volume)));
  const mix = (x: number, y: number) => x * (y / x) ** f;
  const [wide, height] = [mix(a.wide, b.wide), mix(a.height, b.height)];
  const near = f < 0.5 ? a : b;
  return { volume, wide, height, base: mix(a.base, b.base), outline: near.outline.map(([r, z]) => [(r * wide) / near.wide, (z * height) / near.height]) };
}
export const ballVolume = (radius: number): number => (4 / 3) * Math.PI * radius ** 3;

/** Film under a floating drop: the steam it makes must leave through the gap, and the pressure this takes carries the weight.
 *  Flat gap, steam at rest on both walls: e⁴ = 3 μ k ΔT a² / (2 ρ_v L p). */
export function floating(volume: number, plate: number) {
  const shape = shapeOf(volume);
  const gas = steam(plate);
  const pressure = (WATER.density * G * volume) / (Math.PI * shape.base ** 2);
  const film = ((3 * gas.viscosity * gas.conductivity * (plate - BOIL) * shape.base ** 2) / (2 * gas.density * WATER.latent * pressure)) ** 0.25;
  const flux = filmFlux(plate, film);
  const outflow = (flux * shape.base) / (2 * WATER.latent * gas.density * film); // mean steam speed at the rim, m/s
  return { shape, pressure, film, flux, outflow };
}

/** Measured drops shrink this much faster than the two simple heat flows below predict; set from one measured lifetime
 *  (3.7 mm wide radius, 350 °C, 176.5 s) and then within 12% of the measured straight line down to 0.9 mm. */
export const RATE_FIX = 1.675;
/** Simple model of the heat into a floating drop, W: through the film, and like a free ball in steam as hot as the plate. */
export function heatInto(volume: number, plate: number) {
  const { shape, flux } = floating(volume, plate);
  const below = flux * Math.PI * shape.base ** 2;
  const size = Math.cbrt((3 * volume) / (4 * Math.PI));
  const sides = 4 * Math.PI * size * steam(plate).conductivity * (plate - BOIL);
  return { below, sides, total: below + sides };
}
/** Lifetime of a floating drop, s. */
export function floatingLife(volume: number, plate: number): number {
  let life = 0;
  const steps = 60;
  for (let k = 0; k < steps; k += 1) {
    // equal steps in the cube root of the volume, down to nothing
    const [from, to] = [volume * (1 - k / steps) ** 3, volume * (1 - (k + 1) / steps) ** 3];
    life += (WATER.density * WATER.latent * (from - to)) / heatInto(volume * (1 - (k + 0.5) / steps) ** 3, plate).total;
  }
  return life / RATE_FIX;
}

/** Example heat flux into a drop that touches the plate, W/m² (made up, with the known shape: a steep rise to a peak near 150 °C). */
const CONTACT: [number, number][] = [[80, 2e3], [100, 1.5e4], [110, 5e4], [120, 1.8e5], [130, 4.5e5], [140, 8e5], [150, 9.5e5], [160, 7e5]];
export const PEAK_END = 160; // °C, above this the drop starts to lift in places
const logMix = (a: number, b: number, f: number) => a * (b / a) ** f;
function contactLife(volume: number, plate: number): number {
  const k = Math.max(1, CONTACT.findIndex(([t]) => t >= plate));
  const [[t0, q0], [t1, q1]] = [CONTACT[k - 1], CONTACT[k]];
  const flux = logMix(q0, q1, (plate - t0) / (t1 - t0));
  const spread = 2.6 * Math.cbrt((3 * volume) / (4 * Math.PI)); // radius of the wet spot
  return (WATER.density * volume * WATER.latent) / (flux * Math.PI * spread ** 2);
}
export type Mode = 'quiet' | 'boil' | 'mixed' | 'float';
export const modeAt = (plate: number): Mode => (plate <= BOIL ? 'quiet' : plate <= PEAK_END ? 'boil' : plate < LEIDENFROST_POINT ? 'mixed' : 'float');
/** Lifetime of a drop on a pan at any temperature from 80 °C, s. */
export function lifetime(volume: number, plate: number): number {
  if (plate >= LEIDENFROST_POINT) return floatingLife(volume, plate);
  if (plate <= PEAK_END) return contactLife(volume, plate);
  return logMix(contactLife(volume, PEAK_END), floatingLife(volume, LEIDENFROST_POINT), (plate - PEAK_END) / (LEIDENFROST_POINT - PEAK_END));
}

/** Boiling curve of water on a wide plate, from the classic correlations. `excess` is plate minus boiling temperature, K. */
const LIQUID = { viscosity: 2.79e-4, heat: 4217, prandtl: 1.76, steam: 0.598, surface: 0.013 };
const lift = G * (WATER.density - LIQUID.steam);
const rohsenow = (excess: number) => LIQUID.viscosity * WATER.latent * Math.sqrt(lift / WATER.tension) * ((LIQUID.heat * excess) / (LIQUID.surface * WATER.latent * LIQUID.prandtl)) ** 3;
export const CRITICAL_FLUX = 0.131 * WATER.latent * Math.sqrt(LIQUID.steam) * (WATER.tension * lift) ** 0.25;
export const MINIMUM_EXCESS = 120; // K, example for the return point of a pool of water
export const PEAK_EXCESS = 30; // K
/** Natural convection next to the plate, a common estimate for turbulent flow over a wide plate: h ≈ 0.15 k (…)^(1/3). */
const convection = (excess: number) => 0.15 * WATER.conductivity * ((G * 7.5e-4 * excess) / (2.9e-7 * 1.68e-7)) ** (1 / 3) * excess;
function filmBoiling(excess: number): number {
  const gas = steam(BOIL + excess);
  const latent = WATER.latent + 0.4 * 2000 * excess;
  const h = 0.425 * ((gas.conductivity ** 3 * gas.density * lift * latent) / (gas.viscosity * excess * CAPILLARY)) ** 0.25;
  return h * excess + 0.75 * radiation(BOIL + excess);
}
export type Stage = 'still' | 'bubbles' | 'patchy' | 'film';
const ONSET = 5; // K
export const stageAt = (excess: number): Stage => (excess < ONSET ? 'still' : excess <= PEAK_EXCESS ? 'bubbles' : excess < MINIMUM_EXCESS ? 'patchy' : 'film');
export function boilingFlux(excess: number): number {
  if (excess < ONSET) return convection(excess);
  const reach = Math.cbrt(CRITICAL_FLUX / rohsenow(1)); // where the bubble law meets the peak
  if (excess <= PEAK_EXCESS) return Math.min(CRITICAL_FLUX, Math.max(convection(excess), rohsenow(Math.min(excess, reach))));
  if (excess < MINIMUM_EXCESS) return logMix(CRITICAL_FLUX, filmBoiling(MINIMUM_EXCESS), Math.log(excess / PEAK_EXCESS) / Math.log(MINIMUM_EXCESS / PEAK_EXCESS));
  return filmBoiling(excess);
}
/** Excess temperature reached in film boiling at a given flux, K. */
export function filmExcessFor(flux: number): number {
  let [low, high] = [MINIMUM_EXCESS, 3000];
  for (let i = 0; i < 40; i += 1) {
    const mid = (low + high) / 2;
    if (filmBoiling(mid) < flux) low = mid;
    else high = mid;
  }
  return low;
}

/** Drop on a saw-tooth plate: push and top speed on the level plate as measured by Linke et al. (2006). */
export const RATCHET = { push: 0.2, speed: 0.05 }; // m/s², m/s
export const ratchetLimit = (Math.asin(RATCHET.push / G) * 180) / Math.PI; // degrees
export function ratchet(tilt: number, time: number) {
  const drag = RATCHET.push / RATCHET.speed; // 1/s
  const net = RATCHET.push - G * Math.sin((tilt * Math.PI) / 180);
  const top = net / drag;
  const fade = Math.exp(-drag * time);
  return { net, top, speed: top * (1 - fade), distance: top * (time - (1 - fade) / drag) };
}
