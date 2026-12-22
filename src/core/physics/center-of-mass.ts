// Centre of mass and stability: a uniform block on a slope, a uniform L-shaped plate, and a stack of blocks over a table edge.
// The centre of mass and the centre of gravity are the same point here because g is uniform. SI units, angles in radians.
export const GRAVITY = 9.80665;

/** Slope at which a uniform block starts to tip about its lower edge (it is assumed not to slide). */
export const tippingAngle = (base: number, height: number): number => Math.atan2(base, height);

/** Distance along the base from the centre of mass line to the lower edge; negative once the line falls outside the base. */
export const baseMargin = (base: number, height: number, slope: number): number => base / 2 - (height / 2) * Math.tan(slope);

/**
 * Angular acceleration (rad/s^2) while the block tips about its lower edge, `tip` radians away from the slope.
 * From I = m(b^2 + h^2)/3 about the edge and the torque of the weight, with half diagonal R: alpha = 3g/(4R) sin(slope + tip - critical).
 */
export function tippingAcceleration(base: number, height: number, slope: number, tip: number): number {
  const half = Math.hypot(base, height) / 2;
  return ((3 * GRAVITY) / (4 * half)) * Math.sin(slope + tip - tippingAngle(base, height));
}

export interface PlateCentre {
  areaColumn: number;
  areaFoot: number;
  x: number;
  y: number;
  /** false when the point lies in the empty corner of the L. */
  inside: boolean;
}

/** Uniform L plate: a column (width a, height h) with a foot (length l, thickness t) attached to its right side; origin at the lower left. */
export function plateCentre(a: number, h: number, l: number, t: number): PlateCentre {
  const areaColumn = a * h;
  const areaFoot = l * t;
  const total = areaColumn + areaFoot;
  const x = (areaColumn * (a / 2) + areaFoot * (a + l / 2)) / total;
  const y = (areaColumn * (h / 2) + areaFoot * (t / 2)) / total;
  return { areaColumn, areaFoot, x, y, inside: x <= a || y <= t };
}

/** Largest overhang of n stacked equal blocks, in block lengths: (1 + 1/2 + ... + 1/n) / 2. */
export function maxOverhang(n: number): number {
  let sum = 0;
  for (let k = 1; k <= n; k++) sum += 1 / k;
  return sum / 2;
}

/**
 * Stack with every step set to `fraction` of its limit, in block lengths. steps[k] is how far block k (0 = top) sticks out over the one
 * below it (the last one over the table). For every group of blocks the distance between its centre of mass and the supporting edge is
 * the same, (1 - fraction)/2: the stack stands when it is not negative.
 */
export function stack(n: number, fraction: number): { steps: number[]; overhang: number; margin: number } {
  const steps = Array.from({ length: n }, (_, i) => fraction / (2 * (i + 1)));
  return { steps, overhang: fraction * maxOverhang(n), margin: (1 - fraction) / 2 };
}
