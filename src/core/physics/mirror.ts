// Flat mirrors: the picture behind the mirror, two mirrors at an angle, and a periscope. SI units.
// See docs/specs/2026-12-23-mirror-design.md for the sources.
export const EYE_GAP = 0.12; // m, eyes below the top of the head

/** Lowest and highest place of the mirror that a person needs to see the whole body. */
export const neededMirror = (height: number) => ({ from: (height - EYE_GAP) / 2, to: height - EYE_GAP / 2, length: height / 2 });

/** Number of pictures between two mirrors when 360 degrees divided by the angle is an even number. */
export const pictures = (degrees: number) => 360 / degrees - 1;
/** Directions (degrees) of the object and all its pictures; `turned` marks the ones seen as in one mirror. */
export function kaleidoscope(degrees: number, place: number): { angle: number; turned: boolean }[] {
  const parts = 360 / degrees;
  return Array.from({ length: parts }, (_, i) => ({ angle: i % 2 === 0 ? i * degrees + place : (i + 1) * degrees - place, turned: i % 2 === 1 }));
}

/** Periscope: full angle of view (rad) through the tube and the turn of the ray (rad) when the upper mirror is off by `tilt`. */
export const viewAngle = (width: number, height: number) => 2 * Math.atan(width / (height + width));
export const rayTurn = (tilt: number) => 2 * tilt;
