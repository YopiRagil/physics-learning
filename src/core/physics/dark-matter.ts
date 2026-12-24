// Dark matter: orbits and rotation curve of an example galaxy, and gravitational lensing by an isothermal halo.
// Units: kpc, km/s, million years and solar masses, unless noted. See docs/specs/2026-12-24-dark-matter-design.md.
import { G as G_SI, SPEED_OF_LIGHT } from './constants';
import { comovingDistance, LIGHT_YEAR, MEGAPARSEC } from './cosmology';

export const SOLAR_MASS = 1.98847e30; // kg
const KPC = MEGAPARSEC / 1000; // m
/** Gravitational constant in kpc (km/s)^2 per solar mass. */
export const G = (G_SI * SOLAR_MASS) / KPC / 1e6;
/** 1 km/s in kpc per million years. */
export const KMS = (1000 * 3.15576e13) / KPC;
/** One thousand light-years in kpc. */
export const KLY = (1000 * LIGHT_YEAR) / KPC;

/** Example galaxy, roughly the size of the Milky Way. */
export interface Galaxy {
  /** Stars and gas, solar masses; one sixth sits in the bulge. */
  visible: number;
  /** Speed the halo alone gives far out, km/s; 0 means no halo. */
  halo: number;
  /** Core radius of the halo, kpc. */
  core: number;
}
export const EXAMPLE: Galaxy = { visible: 6e10, halo: 200, core: 3 };
const BULGE_SHARE = 1 / 6;
const BULGE_SIZE = 0.6; // kpc
export const DISC_SIZE = 3; // kpc

/** Visible mass inside radius r. The disc is treated as if it were spread over spheres. */
export function visibleInside(g: Galaxy, r: number): number {
  const x = r / DISC_SIZE;
  return g.visible * (BULGE_SHARE * (r / (r + BULGE_SIZE)) ** 2 + (1 - BULGE_SHARE) * (1 - (1 + x) * Math.exp(-x)));
}

/** Halo mass inside radius r: density proportional to 1 / (r^2 + core^2). */
export const haloInside = (g: Galaxy, r: number) => (g.halo ** 2 / G) * (r - g.core * Math.atan(r / g.core));

export const orbitSpeed = (mass: number, r: number) => Math.sqrt((G * mass) / r);
export const massFromSpeed = (speed: number, r: number) => (speed ** 2 * r) / G;
export const totalSpeed = (g: Galaxy, r: number) => orbitSpeed(visibleInside(g, r) + haloInside(g, r), r);

/** Speed needed at r to leave the visible matter for good (no halo). */
export function escapeSpeed(g: Galaxy, r: number): number {
  const depth = G * g.visible * (BULGE_SHARE / (r + BULGE_SIZE) + ((1 - BULGE_SHARE) * (1 - Math.exp(-r / DISC_SIZE))) / r);
  return Math.sqrt(2 * depth);
}

/** Positions of a star every `STEP` million years, started sideways at (r, 0); leapfrog integration. */
export const STEP = 1;
export function track(g: Galaxy, r: number, speed: number, steps: number): [number, number][] {
  const pull = (x: number, y: number) => {
    const d = Math.max(0.05, Math.hypot(x, y));
    return (-G * (visibleInside(g, d) + haloInside(g, d)) * KMS * KMS) / d ** 3;
  };
  let [x, y, u, w] = [r, 0, 0, speed * KMS];
  let k = pull(x, y);
  const out: [number, number][] = [[x, y]];
  for (let i = 0; i < steps; i += 1) {
    u += (k * x * STEP) / 2;
    w += (k * y * STEP) / 2;
    x += u * STEP;
    y += w * STEP;
    k = pull(x, y);
    u += (k * x * STEP) / 2;
    w += (k * y * STEP) / 2;
    out.push([x, y]);
  }
  return out;
}

/** Below this acceleration MOND changes the law of gravity, m/s^2. */
export const MOND_ACCELERATION = 1.2e-10;
/** Flat outer speed that MOND predicts from the visible mass alone, km/s. */
export const mondSpeed = (visible: number) => (G_SI * visible * SOLAR_MASS * MOND_ACCELERATION) ** 0.25 / 1000;

const HUBBLE = 70; // km/s/Mpc
const MATTER = 0.3;
export const ARCSEC = Math.PI / 180 / 3600;

/** Lens with a flat rotation curve (singular isothermal sphere). `spread` is the velocity dispersion in km/s. */
export function lens(spread: number, zLens: number, zSource: number) {
  const near = comovingDistance(zLens, HUBBLE, MATTER);
  const far = comovingDistance(zSource, HUBBLE, MATTER);
  const toLens = near / (1 + zLens); // Mpc, angular diameter distances in a flat universe
  const toSource = far / (1 + zSource);
  const between = (far - near) / (1 + zSource);
  const bend = 4 * Math.PI * ((spread * 1000) / SPEED_OF_LIGHT) ** 2; // rad
  const ring = (bend * between) / toSource; // rad
  const radius = ring * toLens * 1000; // kpc
  const mass = (ring ** 2 * SPEED_OF_LIGHT ** 2 * toLens * toSource * MEGAPARSEC) / (4 * G_SI * between) / SOLAR_MASS;
  return { toLens, toSource, between, bend: bend / ARCSEC, ring: ring / ARCSEC, radius, mass };
}

/** Image positions along the line through the lens, in units of the ring radius; the second exists only inside the ring. */
export const images = (offset: number): number[] => (offset < 1 ? [offset + 1, offset - 1] : [offset + 1]);

/** Inner and outer edge of the picture of a round source (radius `size`, in ring radii) seen in direction `angle`. */
export function imageEdges(offset: number, size: number, angle: number): [number, number] | null {
  const along = offset * Math.cos(angle);
  const root = along ** 2 - offset ** 2 + size ** 2;
  if (root <= 0) return null;
  const outer = 1 + along + Math.sqrt(root);
  return outer <= 0 ? null : [Math.max(0, 1 + along - Math.sqrt(root)), outer];
}

/** How many times more light arrives than without the lens. */
export function brightening(offset: number, size: number): number {
  const n = 7200;
  let area = 0;
  for (let i = 0; i < n; i += 1) {
    const edges = imageEdges(offset, size, (2 * Math.PI * (i + 0.5)) / n);
    if (edges) area += ((edges[1] ** 2 - edges[0] ** 2) * Math.PI) / n;
  }
  return area / (Math.PI * size ** 2);
}
