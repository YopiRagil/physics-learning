// The atmosphere up to 100 km: International Standard Atmosphere to 86 km, then two tabulated points; a weather balloon; and a lump of
// air that is pushed up. Heights in km. See docs/specs/2026-12-23-atmosphere-design.md.
import { STANDARD_ATMOSPHERE, STANDARD_GRAVITY } from './constants';

const AIR_GAS = 287.053; // J/(kg K)
/** ISA: geopotential base height km, base temperature K, change K per km. */
const BASES: [number, number, number][] = [[0, 288.15, -6.5], [11, 216.65, 0], [20, 216.65, 1], [32, 228.65, 2.8], [47, 270.65, 0], [51, 270.65, -2.8], [71, 214.65, -2]];
const STEP = (from: number, h: number, t: number, rate: number) => (rate === 0 ? Math.exp((-STANDARD_GRAVITY * (h - from) * 1000) / (AIR_GAS * t)) : (1 + (rate * (h - from)) / t) ** ((-STANDARD_GRAVITY * 1000) / (AIR_GAS * rate)));
const TOP = 86;
/** At 100 km, rounded from the 1976 US standard atmosphere. */
const [T100, P100] = [195, 0.032];

export interface Air {
  temperature: number; // K
  pressure: number; // Pa
  density: number; // kg/m^3
}
export function airAt(height: number): Air {
  if (height > TOP) {
    const low = airAt(TOP);
    const part = (height - TOP) / (100 - TOP);
    const temperature = Math.min(T100, low.temperature + (T100 - low.temperature) * part);
    const pressure = low.pressure * (P100 / low.pressure) ** part;
    return { temperature, pressure, density: pressure / (AIR_GAS * temperature) };
  }
  const h = (6356.766 * height) / (6356.766 + height); // geopotential height
  let pressure = STANDARD_ATMOSPHERE;
  for (let i = 0; i < BASES.length; i += 1) {
    const [from, t, rate] = BASES[i];
    const next = BASES[i + 1]?.[0] ?? Infinity;
    if (h <= next) {
      pressure *= STEP(from, h, t, rate);
      const temperature = t + rate * (h - from);
      return { temperature, pressure, density: pressure / (AIR_GAS * temperature) };
    }
    pressure *= STEP(from, next, t, rate);
  }
  throw new Error('height out of range');
}

export interface Band {
  name: string;
  from: number;
  to: number;
  color: string;
}
/** Rounded borders for the middle latitudes; over Indonesia the troposphere reaches higher. */
export const BANDS: Band[] = [
  { name: 'Troposfer', from: 0, to: 12, color: '#38bdf8' },
  { name: 'Stratosfer', from: 12, to: 50, color: '#3b82f6' },
  { name: 'Mesosfer', from: 50, to: 85, color: '#4338ca' },
  { name: 'Termosfer', from: 85, to: 100, color: '#312e81' },
];
export const bandAt = (height: number) => BANDS.find((band) => height < band.to) ?? BANDS[3];

/** Diameter, m, of a slack balloon that has `start` m at the ground: its gas takes the pressure and temperature of the air. */
export function balloonDiameter(start: number, height: number): number {
  const [ground, air] = [airAt(0), airAt(height)];
  return start * ((ground.pressure / air.pressure) * (air.temperature / ground.temperature)) ** (1 / 3);
}
/** Height, km, at which the balloon reaches its largest diameter (at most 50 km). */
export function burstHeight(start: number, largest: number): number {
  let [low, high] = [0, 50];
  for (let i = 0; i < 40; i += 1) {
    const middle = (low + high) / 2;
    if (balloonDiameter(start, middle) < largest) low = middle;
    else high = middle;
  }
  return low;
}

/** Cooling of rising air, K per km: dry g/cp; saturated air cools less (example 6). */
export const COOLING: Record<string, number> = { dry: (STANDARD_GRAVITY / 1004) * 1000, wet: 6 };
export const PARCEL_T = 288; // K
/** Square of the natural angular frequency, 1/s^2; negative = the push grows. */
export const stability = (cooling: number, lapse: number) => ((STANDARD_GRAVITY / PARCEL_T) * (cooling - lapse)) / 1000;
/** Height, m, of the lump above its start, s seconds after it was let go `push` m up. */
export function parcel(cooling: number, lapse: number, push: number, s: number): number {
  const n2 = stability(cooling, lapse);
  return n2 >= 0 ? push * Math.cos(Math.sqrt(n2) * s) : push * Math.cosh(Math.sqrt(-n2) * s);
}
