// Suction pumps, siphons and centrifugal pumps moving water. SI units unless noted.
// See docs/specs/2026-12-23-pumps-design.md.
import { airPressure, vapour } from './phase-diagram';

export const RHO = 1000;
export const G = 9.80665;
export const VAPOUR = vapour(28); // Pa, water at 28 C
/** Highest column in m that the air can push up. */
export const maxLift = (altitude: number) => (airPressure(altitude) - VAPOUR) / (RHO * G);
/** Height in m of the column for a pressure drop in Pa. */
export const lift = (drop: number, altitude: number) => Math.min(drop / (RHO * G), maxLift(altitude));

const FRICTION = 0.025; // Darcy friction factor, example value
const ENTRY = 0.5;
export interface Siphon {
  speed: number; // m/s
  flow: number; // m^3/s
  crest: number; // Pa, absolute pressure at the highest point
  works: boolean;
}
/** Hose from a tank up to `crest` m above the water, then down to an outlet `drop` m below it. */
export function siphon(drop: number, crest: number, diameter: number): Siphon {
  const length = 2 * crest + drop;
  const speed = Math.sqrt((2 * G * drop) / (1 + ENTRY + (FRICTION * length) / diameter));
  const pressure = hosePressure(crest, crest, speed, diameter);
  const works = pressure > VAPOUR;
  return { speed: works ? speed : 0, flow: works ? (speed * Math.PI * diameter ** 2) / 4 : 0, crest: pressure, works };
}
/** Absolute pressure in Pa after `along` m of hose at a height in m above the tank surface. */
export const hosePressure = (along: number, height: number, speed: number, diameter: number) =>
  airPressure(0) - RHO * G * height - 0.5 * RHO * speed ** 2 * (1 + ENTRY + (FRICTION * along) / diameter);

const PUMP = { speed: 2900, head: 32, flow: 3, best: 1.9, efficiency: 0.6 }; // rpm, m, L/s, L/s: example pump
export const PIPE = 1.5; // m per (L/s)^2 with the valve fully open, example value
/** Head in m of the pump at `flow` L/s; the affinity laws scale the curve with the speed. */
export const pumpHead = (flow: number, rpm: number) => PUMP.head * ((rpm / PUMP.speed) ** 2 - (flow / PUMP.flow) ** 2);
export const systemHead = (flow: number, height: number, opening: number) => height + (PIPE / opening ** 2) * flow ** 2;
export interface Duty {
  flow: number; // L/s
  head: number; // m
  efficiency: number;
  power: number; // W into the shaft
  useful: number; // W that lifts the water
}
export function duty(rpm: number, height: number, opening: number): Duty {
  const n = rpm / PUMP.speed;
  const flow = Math.sqrt(Math.max(0, (PUMP.head * n ** 2 - height) / (PIPE / opening ** 2 + PUMP.head / PUMP.flow ** 2)));
  const head = pumpHead(flow, rpm);
  const x = flow / (PUMP.best * n);
  const efficiency = PUMP.efficiency * x * (2 - x);
  const best = (PUMP.best * n) / 1000;
  return { flow, head, efficiency, power: (RHO * G * best * head) / (PUMP.efficiency * (2 - x)), useful: (RHO * G * flow * height) / 1000 };
}
