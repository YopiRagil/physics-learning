// Optical instruments in SI-friendly units (lengths in metres unless a name says cm): simple magnifier, compound microscope and
// refracting telescope, in the usual small-angle, thin-lens, relaxed-eye approximation. Pure functions, no DOM access.

/** Conventional near point of the normal eye, m. */
export const NEAR_POINT = 0.25;

function requirePositive(value: number, name: string): void {
  if (typeof value !== 'number' || !Number.isFinite(value) || value <= 0) throw new RangeError(`${name} must be a positive finite number, got ${value}`);
}

/** Angular magnification of a simple magnifier with the image at infinity (relaxed eye): N / f. */
export function magnifierRelaxed(focalLength: number, nearPoint = NEAR_POINT): number {
  requirePositive(focalLength, 'focalLength');
  requirePositive(nearPoint, 'nearPoint');
  return nearPoint / focalLength;
}

/** Angular magnification of a simple magnifier with the image at the near point: N / f + 1. */
export function magnifierAtNearPoint(focalLength: number, nearPoint = NEAR_POINT): number {
  return magnifierRelaxed(focalLength, nearPoint) + 1;
}

/** Object distance from a thin lens that forms an image at distance `imageDistance` on the object's side (virtual image): d_o = f d_i / (f + d_i). */
export function objectDistanceForVirtualImage(focalLength: number, imageDistance: number): number {
  requirePositive(focalLength, 'focalLength');
  requirePositive(imageDistance, 'imageDistance');
  return (focalLength * imageDistance) / (focalLength + imageDistance);
}

export interface Microscope {
  /** Lateral magnification of the objective, magnitude: L / f_o. */
  objective: number;
  /** Angular magnification of the eyepiece (relaxed eye): N / f_e. */
  eyepiece: number;
  /** Total magnification magnitude: objective * eyepiece. */
  total: number;
}

/** Compound microscope: `tubeLength` is the distance between the objective's image-side focal point and the eyepiece's object-side focal point. */
export function compoundMicroscope(objectiveFocal: number, eyepieceFocal: number, tubeLength: number, nearPoint = NEAR_POINT): Microscope {
  requirePositive(objectiveFocal, 'objectiveFocal');
  requirePositive(eyepieceFocal, 'eyepieceFocal');
  requirePositive(tubeLength, 'tubeLength');
  const objective = tubeLength / objectiveFocal;
  const eyepiece = magnifierRelaxed(eyepieceFocal, nearPoint);
  return { objective, eyepiece, total: objective * eyepiece };
}

export interface Telescope {
  /** Angular magnification magnitude: f_o / f_e (the image is inverted). */
  magnification: number;
  /** Distance between the lenses in normal adjustment, m: f_o + f_e. */
  length: number;
}

/** Refracting (Keplerian) telescope in normal adjustment. */
export function refractingTelescope(objectiveFocal: number, eyepieceFocal: number): Telescope {
  requirePositive(objectiveFocal, 'objectiveFocal');
  requirePositive(eyepieceFocal, 'eyepieceFocal');
  return { magnification: objectiveFocal / eyepieceFocal, length: objectiveFocal + eyepieceFocal };
}
