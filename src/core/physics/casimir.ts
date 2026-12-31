// Casimir attraction between ideal mirrors, SI units. Sources and self-derived parts: docs/specs/2026-12-30-casimir-design.md.

/** Reduced Planck constant (J s) and speed of light (m/s), CODATA 2018. */
export const HBAR = 1.054571817e-34;
export const LIGHT = 299792458;
const EV = 1.602176634e-19; // J
/** Standard gravity, m/s^2. */
export const GRAVITY = 9.80665;
/** Areal mass of ordinary 80 g/m^2 office paper, kg/m^2 (its definition). */
export const PAPER = 0.08;
/** Plasma wavelength of gold in the plasma model, m. */
export const GOLD_WAVELENGTH = 136e-9;

/** Pi^2 hbar c / 240, N m^2: pressure between ideal parallel mirrors is this over gap^4. */
export const PLATE = (Math.PI ** 2 * HBAR * LIGHT) / 240;

/** Size of the attractive pressure between two ideal parallel mirrors, Pa. */
export const pressure = (gap: number) => PLATE / gap ** 4;
/** How many sheets of office paper weigh as much as that pull on the same area. */
export const sheets = (gap: number) => pressure(gap) / (PAPER * GRAVITY);

/** One-dimensional energy of the gap, pi hbar c / (24 gap), returned as a positive number of eV. */
export const lineEnergy = (gap: number) => (Math.PI * HBAR * LIGHT) / (24 * gap) / EV;

/** Zero-point energy of standing wave n, in units of pi hbar c / gap, with a smooth cutoff at about n = reach. */
export const modeEnergy = (n: number, reach: number) => (n / 2) * Math.exp(-n / reach);
/** Area under modeEnergy from 0 to n: the same stretch of open space, where every wavelength is allowed. */
export const openEnergy = (n: number, reach: number) => (reach / 2) * (reach - (n + reach) * Math.exp(-n / reach));
/** Sum over the standing waves 1..n; the last one counts half, so sum and area cover the same stretch. */
export function gapEnergy(n: number, reach: number): number {
  let sum = modeEnergy(n, reach) / 2;
  for (let k = 1; k < n; k += 1) sum += modeEnergy(k, reach);
  return sum;
}
/** Complete sums: the terms left out are below e^-60. */
export function energies(reach: number) {
  const inside = gapEnergy(60 * reach, reach);
  const open = reach ** 2 / 2;
  return { inside, open, difference: inside - open };
}

/** Sphere above a plate, proximity approximation for gap << radius, N. */
export const sphereForce = (gap: number, radius: number) => (Math.PI ** 3 * HBAR * LIGHT * radius) / (360 * gap ** 3);
/** Size of the first correction to it for ideal mirrors, as a share of the force: (10/pi^2 - 1/6) gap/radius. */
export const sphereCorrection = (gap: number, radius: number) => (10 / Math.PI ** 2 - 1 / 6) * (gap / radius);

/** Largest pull (see `strength`) that a spring can balance: g^4 (1 - g) is largest at g = 4/5. */
export const CRITICAL = 4 ** 4 / 5 ** 5;
/** Pull at the resting gap divided by stiffness times resting gap. */
export const strength = (area: number, stiffness: number, rest: number) => (PLATE * area) / (stiffness * rest ** 5);
/** Softest spring that still holds the plate, N/m. */
export const softest = (area: number, rest: number) => (PLATE * area) / (CRITICAL * rest ** 5);

/** Gap at rest as a share of the free gap, or null when the spring cannot hold the plate. */
export function balance(q: number): number | null {
  if (q > CRITICAL) return null;
  let [low, high] = [0.8, 1];
  for (let i = 0; i < 50; i += 1) {
    const mid = (low + high) / 2;
    if (mid ** 4 * (1 - mid) > q) low = mid;
    else high = mid;
  }
  return high;
}

/** Heavily damped motion dg/ds = (1 - g) - q/g^4 from `start` until rest or contact; pairs of [s, g], g as share of the free gap. */
export function slide(q: number, start: number, contact: number): [number, number][] {
  const path: [number, number][] = [[0, start]];
  let [s, g] = [0, start];
  for (let i = 0; i < 40000; i += 1) {
    const speed = 1 - g - q / g ** 4;
    if (Math.abs(speed) < 1e-4) { path.push([s + 0.1, balance(q) ?? g]); break; }
    const step = Math.min(0.1, 0.004 / Math.abs(speed));
    s += step;
    g = Math.min(1, g + speed * step);
    if (g <= contact) { path.push([s, contact]); break; }
    path.push([s, g]);
  }
  return path;
}
