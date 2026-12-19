// Measurement, vectors and uncertainty: adding two vectors, repeated readings of an instrument with a finite resolution, and
// propagation of uncertainty (worst case and in quadrature). Pure functions, no DOM access.

function requirePositive(value: number, name: string): void {
  if (typeof value !== 'number' || !Number.isFinite(value) || value <= 0) throw new RangeError(`${name} must be a positive finite number, got ${value}`);
}

export interface Vector2 {
  x: number;
  y: number;
}

/** Components of a vector given its magnitude and angle (degrees, counter-clockwise from +x). */
export function components(magnitude: number, angleDeg: number): Vector2 {
  requirePositive(magnitude, 'magnitude');
  const a = (angleDeg * Math.PI) / 180;
  return { x: magnitude * Math.cos(a), y: magnitude * Math.sin(a) };
}

/** Sum of two vectors given by magnitude and angle (degrees): components, magnitude and angle in [0, 360). */
export function addVectors(a: number, angleA: number, b: number, angleB: number): { x: number; y: number; magnitude: number; angle: number } {
  const u = components(a, angleA);
  const v = components(b, angleB);
  const x = u.x + v.x;
  const y = u.y + v.y;
  const magnitude = Math.hypot(x, y);
  let angle = (Math.atan2(y, x) * 180) / Math.PI;
  if (angle < 0) angle += 360;
  if (magnitude < 1e-9 || angle >= 360 - 1e-9) angle = 0;
  return { x, y, magnitude: magnitude < 1e-9 ? 0 : magnitude, angle };
}

export interface Instrument {
  id: string;
  name: string;
  /** Smallest division the instrument can show, in mm. */
  resolution: number;
}

/** Length instruments with typical resolutions in mm. */
export const INSTRUMENTS: Instrument[] = [
  { id: 'ruler', name: 'Mistar', resolution: 1 },
  { id: 'caliper', name: 'Jangka sorong', resolution: 0.1 },
  { id: 'micrometer', name: 'Mikrometer sekrup', resolution: 0.01 },
];

/** A reading rounded to the instrument's resolution, mm. */
export function quantize(value: number, resolution: number): number {
  requirePositive(resolution, 'resolution');
  return Math.round(value / resolution) * resolution;
}

/** Deterministic pseudo-random generator in [0, 1) (mulberry32) so the same settings always draw the same readings. */
export function seeded(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** n simulated readings (mm) of a true length: a roughly normal scatter of spread `spread` (mm), then rounded to the resolution. */
export function simulateReadings(trueValue: number, spread: number, resolution: number, count: number, seed: number): number[] {
  requirePositive(trueValue, 'trueValue');
  requirePositive(spread, 'spread');
  if (!Number.isInteger(count) || count < 1) throw new RangeError(`count must be a positive integer, got ${count}`);
  const rand = seeded(seed);
  const out: number[] = [];
  for (let i = 0; i < count; i += 1) {
    // sum of four uniforms, centred and scaled to unit variance: close enough to normal for teaching
    const z = (rand() + rand() + rand() + rand() - 2) * Math.sqrt(3);
    out.push(quantize(trueValue + spread * z, resolution));
  }
  return out;
}

/** Mean of readings. */
export function mean(values: number[]): number {
  if (values.length === 0) throw new RangeError('values must not be empty');
  return values.reduce((s, v) => s + v, 0) / values.length;
}

/** Sample standard deviation (n - 1 in the denominator); 0 for a single reading. */
export function sampleStd(values: number[]): number {
  if (values.length < 2) return 0;
  const m = mean(values);
  return Math.sqrt(values.reduce((s, v) => s + (v - m) * (v - m), 0) / (values.length - 1));
}

/** Standard error of the mean: s / sqrt(n). */
export function standardError(values: number[]): number {
  return sampleStd(values) / Math.sqrt(values.length);
}

/** Absolute uncertainty of a + b or a - b: worst case da + db, and in quadrature sqrt(da^2 + db^2). */
export function sumUncertainty(da: number, db: number): { worst: number; quadrature: number } {
  return { worst: da + db, quadrature: Math.hypot(da, db) };
}

/** Relative uncertainty of a * b or a / b: worst case da/a + db/b, and in quadrature. */
export function productRelative(a: number, da: number, b: number, db: number): { worst: number; quadrature: number } {
  requirePositive(a, 'a');
  requirePositive(b, 'b');
  return { worst: da / a + db / b, quadrature: Math.hypot(da / a, db / b) };
}

/** Relative uncertainty of a^n: |n| da / a. */
export function powerRelative(a: number, da: number, n: number): number {
  requirePositive(a, 'a');
  return Math.abs(n) * (da / a);
}
