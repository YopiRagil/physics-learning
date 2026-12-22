// Brownian motion and diffusion: the Stokes-Einstein diffusion coefficient, mean-square displacement, the spreading Gaussian
// concentration profile of a diffusing drop, and a seeded random walk for the drawings. SI units (m, s, K, Pa s) unless a name says
// otherwise. Fluids and their viscosities are the rounded values near 20 degrees C of the surface-tension module (`FLUIDS`). The
// Stokes-Einstein relation D = kT / (6 pi eta r) assumes a sphere much larger than the solvent molecules moving in a continuous
// fluid at low Reynolds number (very rough for molecules); the walks are sampled from the exact Gaussian step distribution
// (variance 2 D dt per axis), so they have no memory and no inertia. Pure functions; randomness only through the seeded generator.

import { BOLTZMANN_CONSTANT } from './constants';
import { FLUIDS, type Fluid } from './surface';

export { FLUIDS };
export type { Fluid };

/** Temperature of all examples: 20 degrees C in kelvin. */
export const TEMPERATURE = 293.15;

/** Stokes-Einstein diffusion coefficient, m^2/s, for a sphere of radius r (m) in a fluid of viscosity eta (Pa s) at temperature T (K). */
export function diffusionCoefficient(radius: number, viscosity: number, temperature: number = TEMPERATURE): number {
  if (!(radius > 0) || !(viscosity > 0) || !(temperature > 0)) throw new RangeError('radius, viscosity and temperature must be positive');
  return (BOLTZMANN_CONSTANT * temperature) / (6 * Math.PI * viscosity * radius);
}

/** Mean-square displacement after time t (s) in `dim` dimensions (1, 2 or 3): 2 dim D t, m^2. */
export function meanSquareDisplacement(diffusion: number, time: number, dim: 1 | 2 | 3): number {
  return 2 * dim * diffusion * time;
}

/** Root-mean-square displacement, m: sqrt(2 dim D t). */
export function rmsDisplacement(diffusion: number, time: number, dim: 1 | 2 | 3): number {
  return Math.sqrt(meanSquareDisplacement(diffusion, time, dim));
}

/** Standard deviation of the position of one coordinate after time t: sqrt(2 D t), m (the width of the spreading profile). */
export function profileWidth(diffusion: number, time: number): number {
  return Math.sqrt(2 * diffusion * time);
}

/** Concentration profile of a drop released at x = 0, per unit amount: exp(-x^2 / (4 D t)) / sqrt(4 pi D t), 1/m (x in m, t > 0). */
export function profile(diffusion: number, time: number, x: number): number {
  return Math.exp(-(x * x) / (4 * diffusion * time)) / Math.sqrt(4 * Math.PI * diffusion * time);
}

/** Time for the one-dimensional mean-square displacement to reach L^2 (an estimate of the time to diffuse a distance L), s: L^2 / (2 D). */
export function diffusionTime(diffusion: number, distance: number): number {
  return (distance * distance) / (2 * diffusion);
}

/** Fraction of particles that have moved farther than |x| from the start after time t, in one dimension: erfc(|x| / (2 sqrt(D t))). */
export function fractionBeyond(diffusion: number, time: number, distance: number): number {
  return erfc(Math.abs(distance) / (2 * Math.sqrt(diffusion * time)));
}

/** Complementary error function (Chebyshev fit as in Numerical Recipes, fractional error below 1.2e-7 everywhere). */
export function erfc(x: number): number {
  const z = Math.abs(x);
  const t = 1 / (1 + 0.5 * z);
  const r =
    t *
    Math.exp(
      -z * z -
        1.26551223 +
        t * (1.00002368 + t * (0.37409196 + t * (0.09678418 + t * (-0.18628806 + t * (0.27886807 + t * (-1.13520398 + t * (1.48851587 + t * (-0.82215223 + t * 0.17087277))))))))
    );
  return x >= 0 ? r : 2 - r;
}

/** Seeded pseudo-random generator (mulberry32): returns a function that gives numbers in [0, 1). */
export function seededRandom(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** A standard normal random number from two uniform ones (Box-Muller). */
export function gaussian(random: () => number): number {
  const u = 1 - random();
  const v = random();
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
}

export interface Walk {
  /** x positions, m, including the start (length steps + 1). */
  x: number[];
  /** y positions, m. */
  y: number[];
}

/** Two-dimensional random walk from the origin: every step of duration dt has independent Gaussian components of variance 2 D dt. */
export function simulateWalk(diffusion: number, dt: number, steps: number, random: () => number): Walk {
  const sigma = Math.sqrt(2 * diffusion * dt);
  const x = [0];
  const y = [0];
  for (let i = 0; i < steps; i++) {
    x.push(x[i] + sigma * gaussian(random));
    y.push(y[i] + sigma * gaussian(random));
  }
  return { x, y };
}
