// The eye and its correction with a thin lens worn at the eye, SI units (m, dioptre = 1/m). The eye is a "reduced eye": one variable
// lens at a fixed distance from the retina. Pure functions, no DOM access.

/** Lens-to-retina distance of the reduced eye, m (about 17 mm, a rounded textbook value). */
export const RETINA_DISTANCE = 0.017;

/** Conventional near point of a normal eye, m. */
export const NORMAL_NEAR_POINT = 0.25;

function requirePositive(value: number, name: string): void {
  if (typeof value !== 'number' || !Number.isFinite(value) || value <= 0) throw new RangeError(`${name} must be a positive finite number, got ${value}`);
}

/** Power of a lens, dioptre: P = 1 / f with f in metres (negative for a diverging lens). */
export function lensPower(focalLength: number): number {
  if (typeof focalLength !== 'number' || !Number.isFinite(focalLength) || focalLength === 0) throw new RangeError(`focalLength must be a non-zero finite number, got ${focalLength}`);
  return 1 / focalLength;
}

/** Power the eye lens needs to put an object at `objectDistance` on the retina, dioptre: 1 / d_o + 1 / RETINA_DISTANCE. */
export function eyePowerFor(objectDistance: number): number {
  requirePositive(objectDistance, 'objectDistance');
  return 1 / objectDistance + 1 / RETINA_DISTANCE;
}

/** Extra power compared with a relaxed eye looking at infinity (the accommodation), dioptre: 1 / d_o. */
export function accommodationFor(objectDistance: number): number {
  requirePositive(objectDistance, 'objectDistance');
  return 1 / objectDistance;
}

/** Largest accommodation an eye with near point `nearPoint` can reach, dioptre: 1 / nearPoint. */
export function maxAccommodation(nearPoint: number): number {
  requirePositive(nearPoint, 'nearPoint');
  return 1 / nearPoint;
}

/** Whether an eye with near point `nearPoint` can focus an object at `objectDistance` (far point at infinity). */
export function canFocus(objectDistance: number, nearPoint: number): boolean {
  requirePositive(objectDistance, 'objectDistance');
  requirePositive(nearPoint, 'nearPoint');
  return objectDistance >= nearPoint;
}

/** Power of the lens that corrects myopia with far point `farPoint`, dioptre: -1 / farPoint (diverging; lens at the eye). */
export function myopiaCorrection(farPoint: number): number {
  requirePositive(farPoint, 'farPoint');
  return -1 / farPoint;
}

/**
 * Power of the lens that lets an eye with near point `nearPoint` read at `readingDistance`, dioptre: 1 / d_o - 1 / nearPoint, so
 * the virtual image of the page lies at the near point. Returns 0 when the page is already at or beyond the near point.
 */
export function hyperopiaCorrection(nearPoint: number, readingDistance: number): number {
  requirePositive(nearPoint, 'nearPoint');
  requirePositive(readingDistance, 'readingDistance');
  return Math.max(0, 1 / readingDistance - 1 / nearPoint);
}

/**
 * Signed image distance of a thin lens of power `power` for an object at `objectDistance`, m: 1 / d_i = P - 1 / d_o. A negative value is
 * a virtual image on the object's side, |d_i| in front of the lens. Returns Infinity when the object sits at the focal point.
 */
export function imageDistance(objectDistance: number, power: number): number {
  requirePositive(objectDistance, 'objectDistance');
  if (typeof power !== 'number' || !Number.isFinite(power)) throw new RangeError(`power must be finite, got ${power}`);
  const reciprocal = power - 1 / objectDistance;
  return Math.abs(reciprocal) < 1e-12 ? Infinity : 1 / reciprocal;
}
