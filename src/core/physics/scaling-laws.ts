// Scaling laws (SI units): what happens to area, weight, strength, falling, heat and flow when a body keeps its shape and changes size.
// Sources and simplifications: docs/specs/2026-12-28-scaling-laws-design.md.
import { STANDARD_GRAVITY } from './constants';

// ---- Dasar ----
/** Factors of length, area and volume of a body enlarged `k` times. */
export const grown = (k: number) => ({ length: k, area: k ** 2, volume: k ** 3 });
export const ANT = {
  length: 0.005, // m, example
  mass: 5e-6, // kg, example
  /** Weight the legs can hold, own body included, in body weights: leaf-cutter ants carry close to 9 times their own weight. */
  legs: 10,
};
/** Load an ant enlarged `k` times can carry, in units of its own weight; negative when the legs cannot even hold the body. */
export const antLoad = (k: number) => ANT.legs / k - 1;

// ---- Menengah: leg bones ----
/** Example animal: peak stress in the leg bones while running and the stress that breaks them, Pa. */
export const BONE = { peak: 50e6, breaking: 150e6 };
export type BoneShape = 'similar' | 'thick';
/** Factor of the bone diameter for an animal `k` times as long. */
export const boneDiameter = (k: number, shape: BoneShape) => (shape === 'similar' ? k : k ** 1.5);
/** Force grows with weight (k³), area with the diameter squared. */
export const boneStress = (k: number, shape: BoneShape) => (BONE.peak * k ** 3) / boneDiameter(k, shape) ** 2;
/** Bone mass / body mass, relative to the small animal. */
export const boneShare = (k: number, shape: BoneShape) => (boneDiameter(k, shape) ** 2 * k) / k ** 3;

// ---- Menengah: falling balls ----
export const BODY_DENSITY = 1000; // kg/m3, about that of a living body
export const AIR_DENSITY = 1.2; // kg/m3
export const BALL_DRAG = 0.5; // rounded drag coefficient, kept constant
/** Terminal speed of a ball of diameter `d` metres, m/s. */
export const terminalSpeed = (d: number) => Math.sqrt((4 * STANDARD_GRAVITY * d * BODY_DENSITY) / (3 * BALL_DRAG * AIR_DENSITY));
/** Metres fallen after `t` seconds from rest. */
export const fallen = (d: number, t: number) => {
  const v = terminalSpeed(d);
  const x = (STANDARD_GRAVITY * t) / v;
  return (v ** 2 / STANDARD_GRAVITY) * (x + Math.log((1 + Math.exp(-2 * x)) / 2)); // ln cosh x
};
export const speedAfter = (d: number, t: number) => terminalSpeed(d) * Math.tanh((STANDARD_GRAVITY * t) / terminalSpeed(d));
export const fallTime = (d: number, height: number) => (terminalSpeed(d) / STANDARD_GRAVITY) * Math.acosh(Math.exp((STANDARD_GRAVITY * height) / terminalSpeed(d) ** 2));

// ---- Menengah: warmth ----
export const SKIN = 37; // °C, example surface temperature
export const HEAT_COEFFICIENT = 10; // W/(m2 K), example value for still room air
export const WARM_BALL = 0.4; // m, diameter before it is divided
/** One warm ball divided into n³ equal balls of the same total mass. */
export function divided(n: number, air: number) {
  const count = n ** 3;
  const d = WARM_BALL / n;
  const area = count * Math.PI * d ** 2;
  const mass = (BODY_DENSITY * Math.PI * WARM_BALL ** 3) / 6;
  const power = HEAT_COEFFICIENT * area * (SKIN - air);
  return { count, d, area, mass, power, perKg: power / mass };
}

// ---- Lanjut: models of ships and cars ----
export const WATER_VISCOSITY = 1.0e-6; // m2/s near 20 °C
export const SHIP = 100; // m
export const froude = (speed: number, length: number) => speed / Math.sqrt(STANDARD_GRAVITY * length);
export const waterReynolds = (speed: number, length: number) => (speed * length) / WATER_VISCOSITY;
/** Length of the waves that follow a ship in deep water, m. */
export const wakeLength = (speed: number) => (2 * Math.PI * speed ** 2) / STANDARD_GRAVITY;
/** Speed of a 1 : s model in the same water that keeps one of the two numbers. */
export const modelSpeed = (speed: number, s: number, keep: 'froude' | 'reynolds') => (keep === 'froude' ? speed / Math.sqrt(s) : speed * s);

export const SOUND = 343; // m/s, air at 20 °C
export const AIR_VISCOSITY = 1.8e-5; // Pa s, does not change with pressure in this range
export const CAR = { length: 4, area: 2.2, drag: 0.3 }; // m, m2, example values
/** Wind tunnel with a 1 : s car model and air `p` times as dense: the same Reynolds number. */
export function tunnel(speed: number, s: number, p: number) {
  const wind = (speed * s) / p;
  const force = 0.5 * AIR_DENSITY * speed ** 2 * CAR.drag * CAR.area;
  return { wind, mach: wind / SOUND, reynolds: (AIR_DENSITY * speed * CAR.length) / AIR_VISCOSITY, force, modelForce: 0.5 * AIR_DENSITY * p * wind ** 2 * CAR.drag * (CAR.area / s ** 2) };
}

// ---- Lanjut: energy use of animals ----
const KCAL_PER_DAY = 4184 / 86400; // W
/** Mass in kg and energy use at rest in W, from the table of Kleiber (1947). */
export const ANIMALS = {
  mouse: { name: 'Mencit', mass: 0.021, power: 3.6 * KCAL_PER_DAY },
  rat: { name: 'Tikus', mass: 0.282, power: 28.1 * KCAL_PER_DAY },
  guinea: { name: 'Marmot', mass: 0.41, power: 35.1 * KCAL_PER_DAY },
  rabbit: { name: 'Kelinci', mass: 2.98, power: 167 * KCAL_PER_DAY },
  sheep: { name: 'Domba', mass: 46.4, power: 1254 * KCAL_PER_DAY },
  cow: { name: 'Sapi', mass: 600, power: 7877 * KCAL_PER_DAY },
};
export type AnimalKey = keyof typeof ANIMALS;
/** Best power law P = a M^b through the six animals for a chosen exponent b, and how far the animals lie from it. */
export function powerLaw(b: number) {
  const list = Object.values(ANIMALS);
  const gaps = list.map((x) => Math.log(x.power) - b * Math.log(x.mass));
  const mean = gaps.reduce((sum, g) => sum + g, 0) / gaps.length;
  const worst = Math.exp(Math.max(...gaps.map((g) => Math.abs(g - mean))));
  return { a: Math.exp(mean), worst };
}
export function fittedExponent(): number {
  const points = Object.values(ANIMALS).map((x) => [Math.log(x.mass), Math.log(x.power)]);
  const [mx, my] = [0, 1].map((k) => points.reduce((sum, p) => sum + p[k], 0) / points.length);
  return points.reduce((sum, [x, y]) => sum + (x - mx) * (y - my), 0) / points.reduce((sum, [x]) => sum + (x - mx) ** 2, 0);
}
