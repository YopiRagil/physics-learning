/** Cameras: angle of view, exposure value, and depth of field of a thin lens. */

export const SENSORS: Record<string, { name: string; w: number; h: number }> = {
  full: { name: 'Bingkai penuh', w: 36, h: 24 },
  apsc: { name: 'APS-C', w: 23.5, h: 15.6 },
  phone: { name: 'Ponsel', w: 9.6, h: 7.2 },
}; // mm, the last two are typical example sizes

/** Angle of view in degrees; the sensor side and focal length share a unit. */
export const viewAngle = (side: number, f: number) => (2 * Math.atan(side / 2 / f) * 180) / Math.PI;

/** Image size on the sensor, in the unit of f; distance and size in metres, f in mm. */
export const imageSize = (size: number, distance: number, f: number) => (size * f) / (distance - f / 1000);

/** Exposure value of a setting; t in seconds. */
export const exposureValue = (n: number, t: number) => Math.log2((n * n) / t);
/** Setting that a scene needs at some ISO, from its value at ISO 100. */
export const neededValue = (ev100: number, iso: number) => ev100 + Math.log2(iso / 100);

export const SHARP = 0.029; // mm, largest blur disc that still looks sharp on a 36 × 24 mm frame

/** Thin lens focused at s metres: blur disc and sharp zone. f in mm. */
export function focus(f: number, n: number, s: number) {
  const disc = (f * f) / (n * (s * 1000 - f)); // mm, disc of a point at infinity
  const part = SHARP / disc;
  return {
    blur: (distance: number) => (Math.abs(distance - s) / distance) * disc, // mm
    near: s / (1 + part),
    far: part >= 1 ? Infinity : s / (1 - part),
    hyperfocal: ((f * f) / (n * SHARP) + f) / 1000, // m
    airy: 2.44 * 0.00055 * n, // mm, diffraction disc for green light
  };
}
