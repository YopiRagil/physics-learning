// Bicycle: gears and speed, the force on the pedal uphill, and the power against air, road and slope. SI units.
// See docs/specs/2026-12-23-bicycle-design.md for the sources.
export const GRAVITY = 9.81;
const WHEEL = 2.1; // m, way round the wheel
export const CRANK = 0.17; // m
const ROLLING = 0.005;
export const BIKE = 12; // kg
const CHAIN = 0.97; // share of the power that reaches the wheel
const AIR = 1.225;
const DRAG_AREA = 0.6; // m2, upright rider, example

export const development = (front: number, rear: number) => (WHEEL * front) / rear;
export const speedOf = (front: number, rear: number, cadence: number) => (development(front, rear) * cadence) / 60;

/** Force needed along the road, N, without wind; slope as a plain number (rise / way along the road). */
export const roadForce = (mass: number, slope: number) => mass * GRAVITY * (slope + ROLLING * Math.sqrt(1 - slope ** 2));
/** Average force on the pedals along their circle, N: the work of one turn stays the same. */
export const pedalForce = (force: number, front: number, rear: number) => (force * development(front, rear)) / (2 * Math.PI * CRANK) / CHAIN;

/** Power at the pedals for a speed, split over air, rolling and slope, W; head wind positive. */
export function powers(speed: number, mass: number, slope: number, wind: number) {
  const felt = speed + wind;
  const air = 0.5 * AIR * DRAG_AREA * felt * Math.abs(felt) * speed;
  const rolling = mass * GRAVITY * ROLLING * speed;
  const climb = mass * GRAVITY * slope * speed;
  return { air: air / CHAIN, rolling: rolling / CHAIN, climb: climb / CHAIN, total: (air + rolling + climb) / CHAIN };
}
/** Highest steady speed for a power, m/s. */
export function steadySpeed(power: number, mass: number, slope: number, wind: number): number {
  let [low, high] = [0, 40];
  for (let v = 0.05; v < 40; v += 0.05) if (powers(v, mass, slope, wind).total <= power) low = v;
  high = low + 0.05;
  for (let i = 0; i < 30; i += 1) {
    const middle = (low + high) / 2;
    if (powers(middle, mass, slope, wind).total <= power) low = middle;
    else high = middle;
  }
  return low;
}
