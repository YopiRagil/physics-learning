// Non-Newtonian fluids: power law, yield stress, flow in a pipe, and a simple model of a blow on a starch mix.
// Sources and example values: docs/specs/2026-12-24-non-newtonian-design.md

/** Shear stress = yieldStress + k * rate^n (Herschel-Bulkley; power law when yieldStress = 0, Bingham when n = 1). */
export interface Fluid {
  name: string;
  /** Pa s^n */
  k: number;
  n: number;
  /** Pa */
  yieldStress: number;
  /** kg/m³ */
  density: number;
}

/** Example values, rounded; real recipes differ a lot. */
export const FLUIDS: Record<string, Fluid> = {
  water: { name: 'Air', k: 0.001, n: 1, yieldStress: 0, density: 1000 },
  syrup: { name: 'Sirop kental', k: 3, n: 1, yieldStress: 0, density: 1400 },
  ketchup: { name: 'Saus tomat', k: 12, n: 0.4, yieldStress: 0, density: 1100 },
  starch: { name: 'Adonan pati', k: 0.5, n: 2, yieldStress: 0, density: 1200 },
  mayo: { name: 'Mayones', k: 0.5, n: 1, yieldStress: 60, density: 950 },
};

export const stressAt = (f: Fluid, rate: number) => f.yieldStress + f.k * rate ** f.n;
export const rateAt = (f: Fluid, stress: number) => (stress <= f.yieldStress ? 0 : ((stress - f.yieldStress) / f.k) ** (1 / f.n));
/** Apparent viscosity, Pa s; infinite while a fluid with a yield stress stands still. */
export const apparent = (f: Fluid, rate: number) => (rate > 0 ? stressAt(f, rate) / rate : f.yieldStress > 0 ? Infinity : f.k);

/** A round spoon pulled through the fluid: Stokes drag with the apparent viscosity plus inertial drag. */
export const SPOON = { radius: 0.02, layer: 0.01, drag: 0.5 };
export function spoon(f: Fluid, speed: number) {
  const rate = speed / SPOON.layer;
  const viscosity = apparent(f, rate);
  const force = 6 * Math.PI * viscosity * SPOON.radius * speed + 0.5 * f.density * SPOON.drag * Math.PI * SPOON.radius ** 2 * speed ** 2;
  return { rate, viscosity, force };
}

/** A fist that hits the surface and then only coasts. In the starch mix a fast blow makes a solid region that grows ahead of it. */
export const FIST = { mass: 2, radius: 0.04, drag: 0.5, threshold: 0.5, growth: 12, share: 0.37, floor: 0.4 };
export function blow(f: Fluid, speed: number, seconds = 1, dt = 0.0005): { t: number; depth: number; speed: number; solid: number }[] {
  const { mass, radius, drag, threshold, growth, share, floor } = FIST;
  const jams = f.n > 1 && speed >= threshold;
  const carried = (z: number) => (jams ? (Math.PI / 3) * share * f.density * ((radius + growth * z) ** 3 - radius ** 3) : 0);
  let z = 0;
  let u = speed;
  const track = [{ t: 0, depth: 0, speed, solid: 0 }];
  for (let t = dt; t <= seconds + 1e-9; t += dt) {
    if (z < floor) {
      const viscosity = apparent(f, Math.max(0.01, u / (2 * radius)));
      const force = 6 * Math.PI * viscosity * radius * u + 0.5 * f.density * drag * Math.PI * radius ** 2 * u * u;
      const before = mass + carried(z);
      const next = Math.min(floor, z + u * dt);
      u = Math.max(0, (before * u - force * dt) / (mass + carried(next)));
      z = next;
      if (z >= floor) u = 0;
    }
    track.push({ t, depth: z, speed: u, solid: jams ? Math.min(floor - z, growth * z) : 0 });
  }
  return track;
}

/** Pipe examples share one apparent viscosity (without yield stress) of 2 Pa s at 10 per second, whatever n is. */
export const pipeFluid = (n: number, yieldStress: number): Fluid => ({ name: 'Contoh', k: 20 / 10 ** n, n, yieldStress, density: 1000 });

/** Steady laminar flow in a round pipe with pressure drop `gradient` (Pa/m). */
export function pipe(f: Fluid, gradient: number, radius: number) {
  const wall = (gradient * radius) / 2; // Pa
  const plug = gradient > 0 ? Math.min(radius, (2 * f.yieldStress) / gradient) : radius;
  const p = (f.n + 1) / f.n;
  const factor = (f.n / (f.n + 1)) * (gradient / (2 * f.k)) ** (1 / f.n);
  const speed = (r: number) => (plug >= radius ? 0 : factor * ((radius - plug) ** p - Math.max(0, r - plug) ** p));
  let flow = 0; // m³/s
  const parts = 200;
  for (let i = 0; i < parts; i += 1) {
    const r = ((i + 0.5) / parts) * radius;
    flow += speed(r) * 2 * Math.PI * r * (radius / parts);
  }
  return { wall, plug, speed, top: speed(0), flow, mean: flow / (Math.PI * radius ** 2) };
}
