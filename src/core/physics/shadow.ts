// Shadows and the pinhole camera: straight rays of light. SI units. See docs/specs/2026-12-23-shadow-design.md for the sources.
import { covered } from './exoplanet';

const WAVELENGTH = 550e-9; // m, green light

/** Size of the shadow of a point lamp: `near` lamp to object, `total` lamp to screen. */
export const shadowSize = (object: number, near: number, total: number) => (object * total) / near;

/** Lamp of width `source` at `near` from the object and the screen `far` behind it: widths of the full and the outer shadow. */
export function shadows(source: number, object: number, near: number, far: number) {
  const grow = 1 + far / near;
  const blur = (source * far) / near;
  return { umbra: Math.max(0, object * grow - blur), outer: object * grow + blur, ends: source > object ? (near * object) / (source - object) : Infinity };
}
/** Light on the screen at `off` from the middle, 0 (dark) to 1; lamp and object are round discs. */
export function lightAt(off: number, source: number, object: number, near: number, far: number): number {
  const lamp = source / 2 / (near + far); // half angles seen from the screen
  if (lamp < 1e-6) return off < (object * (1 + far / near)) / 2 ? 0 : 1;
  return 1 - covered(object / 2 / far / lamp, (off * (1 / far - 1 / (near + far))) / lamp);
}

/** Pinhole camera: height of the picture and the spot made by one point of the object. */
export function pinhole(object: number, distance: number, depth: number, hole: number) {
  const shade = hole * (1 + depth / distance);
  const spread = (2.44 * WAVELENGTH * depth) / hole;
  return { picture: (object * depth) / distance, shade, spread, spot: shade + spread };
}
export const bestHole = (depth: number) => Math.sqrt(2.44 * WAVELENGTH * depth);
