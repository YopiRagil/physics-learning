// Balloon physics: hot-air balloons and gas-filled weather balloons in the standard atmosphere. SI units, temperatures in K.
// See docs/specs/2026-12-23-balloon-design.md for the sources.
import { STANDARD_ATMOSPHERE, STANDARD_GRAVITY } from './constants';

export const GRAVITY = STANDARD_GRAVITY;
/** Specific gas constant of dry air, J/(kg K). */
export const AIR_CONSTANT = 287.053;
const AIR_MOLAR = 28.964;
export const GASES = { helium: { name: 'Helium', molar: 4.0026 }, hydrogen: { name: 'Hidrogen', molar: 2.016 } };
export type GasKey = keyof typeof GASES;
/** Drag coefficient of a sphere, as in the air-drag module. */
export const SPHERE_CD = 0.47;
export const kelvin = (celsius: number) => celsius + 273.15;

export interface Air {
  temperature: number;
  pressure: number;
  density: number;
}
const air = (temperature: number, pressure: number): Air => ({ temperature, pressure, density: pressure / (AIR_CONSTANT * temperature) });

/** International Standard Atmosphere up to 47 km: base height (m), temperature change (K/m), base temperature, base pressure. */
const LAYERS = [
  [0, -0.0065, 288.15, 101325],
  [11000, 0, 216.65, 22632],
  [20000, 0.001, 216.65, 5474.9],
  [32000, 0.0028, 228.65, 868.02],
];
export const TOP = 47000;

export function standardAir(height: number): Air {
  const h = Math.min(TOP, Math.max(0, height));
  const [base, rate, t0, p0] = [...LAYERS].reverse().find((layer) => h >= layer[0])!;
  const t = t0 + rate * (h - base);
  const factor = rate === 0 ? Math.exp((-GRAVITY * (h - base)) / (AIR_CONSTANT * t0)) : (t / t0) ** (-GRAVITY / (AIR_CONSTANT * rate));
  return air(t, p0 * factor);
}

/** Air above ground at temperature `ground`, cooling 6.5 K per km. */
export function airAbove(height: number, ground: number): Air {
  const t = ground - 0.0065 * height;
  return air(t, STANDARD_ATMOSPHERE * (t / ground) ** (GRAVITY / (AIR_CONSTANT * 0.0065)));
}

/** Mass, kg, that hot air of temperature `inside` can carry: V (rho_outside - rho_inside); both have the same pressure. */
export const hotAirLift = (volume: number, outside: Air, inside: number) => volume * (outside.density - outside.pressure / (AIR_CONSTANT * inside));

export const sphereRadius = (volume: number) => ((3 * volume) / (4 * Math.PI)) ** (1 / 3);
export const sphereVolume = (diameter: number) => (Math.PI * diameter ** 3) / 6;

export interface RiseSample {
  time: number;
  height: number;
  speed: number;
}

/** Take-off of a hot-air balloon near the ground: hot air, load and half of the pushed-aside air must all be accelerated. */
export function takeOff(volume: number, inside: number, mass: number, ground: number, limit: number): RiseSample[] {
  const dt = 0.05;
  const area = Math.PI * sphereRadius(volume) ** 2;
  const samples: RiseSample[] = [{ time: 0, height: 0, speed: 0 }];
  let height = 0;
  let speed = 0;
  for (let i = 1; i * dt <= limit + 1e-9; i += 1) {
    const outside = airAbove(height, ground);
    const lift = hotAirLift(volume, outside, inside);
    const moved = mass + (volume * outside.density - lift) + 0.5 * volume * outside.density;
    const force = (lift - mass) * GRAVITY - 0.5 * outside.density * SPHERE_CD * area * speed * Math.abs(speed);
    speed = Math.max(0, speed + (force / moved) * dt);
    height += speed * dt;
    samples.push({ time: i * dt, height, speed });
  }
  return samples;
}

/** Height at which the lift equals the load, m; 0 when the balloon cannot leave the ground. */
export function ceiling(volume: number, inside: number, mass: number, ground: number): number {
  const spare = (h: number) => hotAirLift(volume, airAbove(h, ground), inside) - mass;
  if (spare(0) <= 0) return 0;
  // lift can grow a little with height when the inside temperature is held, so step up to the first height without spare lift
  let low = 0;
  while (low < 12000 && spare(low + 50) > 0) low += 50;
  let high = low + 50;
  for (let i = 0; i < 40; i += 1) {
    const mid = (low + high) / 2;
    if (spare(mid) > 0) low = mid;
    else high = mid;
  }
  return low;
}

/** Climb to the ceiling with lift, load and drag in balance at every moment; ends 1% below the ceiling. */
export function climb(volume: number, inside: number, mass: number, ground: number): RiseSample[] {
  const top = ceiling(volume, inside, mass, ground);
  const area = Math.PI * sphereRadius(volume) ** 2;
  const samples: RiseSample[] = [{ time: 0, height: 0, speed: 0 }];
  const dt = 5;
  let height = 0;
  for (let time = dt; top > 0 && height < 0.99 * top && time < 40000; time += dt) {
    const outside = airAbove(height, ground);
    const spare = Math.max(0, hotAirLift(volume, outside, inside) - mass);
    const speed = Math.sqrt((2 * spare * GRAVITY) / (outside.density * SPHERE_CD * area));
    height += speed * dt;
    samples.push({ time, height, speed });
  }
  return samples;
}

/** Mass a gas balloon carries (load and rubber). It keeps this value while it grows, because gas and air thin out together. */
export function gasLift(diameter: number, gas: GasKey): number {
  return sphereVolume(diameter) * standardAir(0).density * (1 - GASES[gas].molar / AIR_MOLAR);
}

/** Diameter at a height for a balloon of `diameter` at sea level; the skin adds no pressure. */
export const gasDiameter = (diameter: number, height: number) => diameter * (standardAir(0).density / standardAir(height).density) ** (1 / 3);

export const gasSpeed = (diameter: number, height: number, spare: number): number => {
  const area = (Math.PI * gasDiameter(diameter, height) ** 2) / 4;
  return Math.sqrt((2 * Math.max(0, spare) * GRAVITY) / (standardAir(height).density * SPHERE_CD * area));
};

/** Height at which the balloon reaches its burst diameter, m. */
export function burstHeight(diameter: number, burst: number): number {
  let low = 0;
  let high = TOP;
  for (let i = 0; i < 50; i += 1) {
    const mid = (low + high) / 2;
    if (gasDiameter(diameter, mid) < burst) low = mid;
    else high = mid;
  }
  return high;
}

export function soundingFlight(diameter: number, gas: GasKey, mass: number, burst: number): RiseSample[] {
  const spare = gasLift(diameter, gas) - mass;
  const samples: RiseSample[] = [{ time: 0, height: 0, speed: gasSpeed(diameter, 0, spare) }];
  if (spare <= 0) return samples;
  const top = burstHeight(diameter, burst);
  const steps = 400;
  let time = 0;
  for (let i = 1; i <= steps; i += 1) {
    const height = (top * i) / steps;
    time += top / steps / gasSpeed(diameter, height - top / steps / 2, spare);
    samples.push({ time, height, speed: gasSpeed(diameter, height, spare) });
  }
  return samples;
}
