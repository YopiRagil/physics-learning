// Simple pendulum and driven oscillations in SI units (m, kg, s, rad, N, N/m): small-angle pendulum, the exact large-angle
// pendulum (complete elliptic integral and Jacobi functions by the arithmetic-geometric mean), and a driven damped
// oscillator (steady state and the motion from rest). Pure functions, no DOM access.
import { BODIES, G } from './constants';

function requirePositive(value: number, name: string): void {
  if (typeof value !== 'number' || !Number.isFinite(value) || value <= 0) throw new RangeError(`${name} must be a positive finite number, got ${value}`);
}

function requireNonNegative(value: number, name: string): void {
  if (typeof value !== 'number' || !Number.isFinite(value) || value < 0) throw new RangeError(`${name} must be a finite number of at least 0, got ${value}`);
}

/** Surface gravity of a body from core/physics/constants.ts, m/s^2: G M / R^2. */
export function surfaceGravity(bodyId: string): number {
  const body = BODIES[bodyId];
  if (!body) throw new RangeError(`unknown body ${bodyId}`);
  return (G * body.mass) / (body.radius * body.radius);
}

/** Small-angle period, s: T = 2 pi sqrt(L / g). */
export function smallAnglePeriod(length: number, gravity: number): number {
  requirePositive(length, 'length');
  requirePositive(gravity, 'gravity');
  return 2 * Math.PI * Math.sqrt(length / gravity);
}

/** Small-angle motion released from rest at angle theta0 (degrees): angle in rad at time t (s), theta0 cos(w t). */
export function smallAngleAngle(length: number, gravity: number, theta0Deg: number, t: number): number {
  requirePositive(length, 'length');
  requirePositive(gravity, 'gravity');
  requireNonNegative(t, 't');
  return ((theta0Deg * Math.PI) / 180) * Math.cos(Math.sqrt(gravity / length) * t);
}

/** Complete elliptic integral of the first kind K(k), by the arithmetic-geometric mean: pi / (2 AGM(1, sqrt(1 - k^2))). */
export function ellipticK(k: number): number {
  if (typeof k !== 'number' || !Number.isFinite(k) || k < 0 || k >= 1) throw new RangeError(`k must be in [0, 1), got ${k}`);
  let a = 1;
  let b = Math.sqrt(1 - k * k);
  for (let i = 0; i < 40 && Math.abs(a - b) > 1e-16 * a; i += 1) {
    const next = (a + b) / 2;
    b = Math.sqrt(a * b);
    a = next;
  }
  return Math.PI / (2 * a);
}

/** Jacobi functions cn and dn for argument u and parameter m = k^2 (descending Landen / AGM, Abramowitz and Stegun 16.4). */
export function jacobiCnDn(u: number, m: number): { cn: number; dn: number } {
  if (m < 0 || m >= 1) throw new RangeError(`m must be in [0, 1), got ${m}`);
  if (m < 1e-14) return { cn: Math.cos(u), dn: 1 };
  const a = [1];
  const b = [Math.sqrt(1 - m)];
  const c = [Math.sqrt(m)];
  let n = 0;
  while (Math.abs(c[n]) > 1e-16 && n < 40) {
    a.push((a[n] + b[n]) / 2);
    b.push(Math.sqrt(a[n] * b[n]));
    c.push((a[n] - b[n]) / 2);
    n += 1;
  }
  let phi = Math.pow(2, n) * a[n] * u;
  let phiPrev = phi;
  for (let i = n; i >= 1; i -= 1) {
    phiPrev = phi;
    phi = (phi + Math.asin((c[i] * Math.sin(phi)) / a[i])) / 2;
  }
  return { cn: Math.cos(phi), dn: Math.cos(phi) / Math.cos(phiPrev - phi) };
}

function checkAmplitude(theta0Deg: number): number {
  if (typeof theta0Deg !== 'number' || !Number.isFinite(theta0Deg) || theta0Deg <= 0 || theta0Deg >= 180) throw new RangeError(`amplitude must be between 0 and 180 degrees (exclusive), got ${theta0Deg}`);
  return (theta0Deg * Math.PI) / 180;
}

/** Exact period for amplitude theta0 (degrees), s: 4 sqrt(L / g) K(sin(theta0 / 2)). */
export function exactPeriod(length: number, gravity: number, theta0Deg: number): number {
  requirePositive(length, 'length');
  requirePositive(gravity, 'gravity');
  const theta0 = checkAmplitude(theta0Deg);
  return 4 * Math.sqrt(length / gravity) * ellipticK(Math.sin(theta0 / 2));
}

/** Exact angle in rad at time t (s) for a pendulum released from rest at theta0 (degrees): 2 asin(k cn(w0 t) / dn(w0 t)), k = sin(theta0 / 2). */
export function exactAngle(length: number, gravity: number, theta0Deg: number, t: number): number {
  requirePositive(length, 'length');
  requirePositive(gravity, 'gravity');
  requireNonNegative(t, 't');
  const theta0 = checkAmplitude(theta0Deg);
  const k = Math.sin(theta0 / 2);
  const { cn, dn } = jacobiCnDn(Math.sqrt(gravity / length) * t, k * k);
  return 2 * Math.asin(Math.max(-1, Math.min(1, (k * cn) / dn)));
}

export interface Driven {
  /** Natural angular frequency sqrt(k / m), rad/s. */
  omega0: number;
  /** Damping rate b / (2 m), 1/s. */
  gamma: number;
  /** Steady-state amplitude at the drive frequency, m. */
  amplitude: number;
  /** Phase by which the displacement lags the drive force, rad (0 to pi). */
  lag: number;
  /** Drive frequency of the largest amplitude, rad/s (0 when there is no peak, i.e. 2 gamma^2 >= omega0^2). */
  resonance: number;
  /** Largest steady-state amplitude over all drive frequencies, m. */
  peakAmplitude: number;
  /** Quality factor omega0 / (2 gamma). */
  q: number;
  /** Displacement from rest at t = 0, m (steady state plus the decaying transient). */
  at(t: number): number;
}

/** Steady amplitude of x'' + 2 gamma x' + omega0^2 x = (F0 / m) cos(w t): (F0 / m) / sqrt((omega0^2 - w^2)^2 + (2 gamma w)^2). */
export function steadyAmplitude(mass: number, k: number, b: number, force: number, drive: number): number {
  requirePositive(mass, 'mass');
  requirePositive(k, 'k');
  requireNonNegative(b, 'b');
  requirePositive(force, 'force');
  requirePositive(drive, 'drive');
  const omega0Sq = k / mass;
  const gamma = b / (2 * mass);
  return force / mass / Math.sqrt((omega0Sq - drive * drive) ** 2 + (2 * gamma * drive) ** 2);
}

/**
 * Block of mass m (kg) on a spring k (N/m) with damping b (N s/m), driven by F0 cos(w t) (force F0 in N, w in rad/s), started
 * at rest at x = 0. Only the underdamped case (b < 2 sqrt(m k)) is supported.
 */
export function driven(mass: number, k: number, b: number, force: number, drive: number): Driven {
  requirePositive(mass, 'mass');
  requirePositive(k, 'k');
  requireNonNegative(b, 'b');
  requirePositive(force, 'force');
  requirePositive(drive, 'drive');
  const omega0 = Math.sqrt(k / mass);
  const gamma = b / (2 * mass);
  if (gamma >= omega0) throw new RangeError('only the underdamped case is supported (b < 2 sqrt(m k))');
  const amplitude = steadyAmplitude(mass, k, b, force, drive);
  const lag = Math.atan2(2 * gamma * drive, omega0 * omega0 - drive * drive);
  const resonanceSq = omega0 * omega0 - 2 * gamma * gamma;
  const resonance = resonanceSq > 0 ? Math.sqrt(resonanceSq) : 0;
  const peakAmplitude = resonance > 0 ? force / mass / (2 * gamma * Math.sqrt(omega0 * omega0 - gamma * gamma)) : force / mass / (omega0 * omega0);
  const wd = Math.sqrt(omega0 * omega0 - gamma * gamma);
  const c1 = -amplitude * Math.cos(lag);
  const c2 = (gamma * c1 - amplitude * drive * Math.sin(lag)) / wd;
  return {
    omega0,
    gamma,
    amplitude,
    lag,
    resonance,
    peakAmplitude,
    q: gamma === 0 ? Infinity : omega0 / (2 * gamma),
    at(t) {
      requireNonNegative(t, 't');
      return amplitude * Math.cos(drive * t - lag) + Math.exp(-gamma * t) * (c1 * Math.cos(wd * t) + c2 * Math.sin(wd * t));
    },
  };
}
