// Mass-spring oscillations in SI units (kg, N/m, N·s/m, m, s): simple harmonic motion and the damped oscillator,
// both released from rest at displacement x0. Pure functions, no DOM access. Closed formulas, no integration.

function requirePositive(value: number, name: string): void {
  if (typeof value !== 'number' || !Number.isFinite(value) || value <= 0) throw new RangeError(`${name} must be a positive finite number, got ${value}`);
}

function requireTime(t: number): void {
  if (typeof t !== 'number' || !Number.isFinite(t) || t < 0) throw new RangeError(`t must be a finite number of at least 0, got ${t}`);
}

/** Natural angular frequency of a mass on a spring, rad/s: omega = sqrt(k / m). */
export function angularFrequency(m: number, k: number): number {
  requirePositive(m, 'm');
  requirePositive(k, 'k');
  return Math.sqrt(k / m);
}

/** Period of a mass on a spring, s: T = 2 pi sqrt(m / k) (independent of the amplitude). */
export function springPeriod(m: number, k: number): number {
  return (2 * Math.PI) / angularFrequency(m, k);
}

export interface SpringState {
  /** Displacement from equilibrium, m. */
  x: number;
  /** Velocity, m/s. */
  v: number;
  /** Acceleration, m/s^2. */
  a: number;
  /** Kinetic energy, J. */
  kinetic: number;
  /** Elastic potential energy, J. */
  potential: number;
  /** Total mechanical energy, J (constant, k A^2 / 2). */
  total: number;
}

/** Simple harmonic motion released from rest at x = A: x = A cos(w t), v = -A w sin(w t), a = -w^2 x. */
export function springMotion(m: number, k: number, amplitude: number, t: number): SpringState {
  requirePositive(amplitude, 'amplitude');
  requireTime(t);
  const w = angularFrequency(m, k);
  const x = amplitude * Math.cos(w * t);
  const v = -amplitude * w * Math.sin(w * t);
  const total = 0.5 * k * amplitude * amplitude;
  const kinetic = 0.5 * m * v * v;
  return { x, v, a: -w * w * x, kinetic, potential: total - kinetic, total };
}

export type DampingKind = 'under' | 'critical' | 'over';

export interface DampedParams {
  m: number;
  k: number;
  /** Damping coefficient, N·s/m (>= 0): the damping force is -b v. */
  b: number;
  /** Initial displacement, m (released from rest). */
  x0: number;
}

export interface DampedState {
  x: number;
  v: number;
  /** Mechanical energy m v^2 / 2 + k x^2 / 2, J. */
  energy: number;
}

export interface Damped {
  kind: DampingKind;
  /** Undamped natural angular frequency, rad/s. */
  omega0: number;
  /** Decay rate gamma = b / (2 m), 1/s: the envelope shrinks like exp(-gamma t). */
  gamma: number;
  /** Damped angular frequency sqrt(omega0^2 - gamma^2), rad/s; null unless underdamped. */
  omegaD: number | null;
  /** sqrt(gamma^2 - omega0^2), 1/s; null unless overdamped. */
  beta: number | null;
  /** Damping coefficient at which the motion is critically damped, 2 sqrt(m k). */
  criticalB: number;
  /** Time constant of the envelope, 2 m / b, s (Infinity when b = 0). */
  tau: number;
  stateAt(t: number): DampedState;
}

/**
 * m x'' + b x' + k x = 0 with x(0) = x0 and v(0) = 0.
 *  under    x = x0 e^(-g t) (cos(wd t) + (g/wd) sin(wd t)),   v = -x0 (w0^2/wd) e^(-g t) sin(wd t)
 *  critical x = x0 e^(-g t) (1 + g t),                        v = -x0 w0^2 t e^(-g t)
 *  over     x = x0 e^(-g t) (cosh(B t) + (g/B) sinh(B t)),    v = -x0 (w0^2/B) e^(-g t) sinh(B t)
 * Critical damping is recognised when b^2 and 4 m k agree to a relative 1e-9.
 */
export function damped({ m, k, b, x0 }: DampedParams): Damped {
  requirePositive(m, 'm');
  requirePositive(k, 'k');
  requirePositive(Math.abs(x0), 'x0');
  if (typeof b !== 'number' || !Number.isFinite(b) || b < 0) throw new RangeError(`b must be a finite number of at least 0, got ${b}`);
  const omega0 = Math.sqrt(k / m);
  const gamma = b / (2 * m);
  const criticalB = 2 * Math.sqrt(m * k);
  const tau = b === 0 ? Infinity : (2 * m) / b;
  const diff = b * b - 4 * m * k;
  const critical = Math.abs(diff) <= 1e-9 * 4 * m * k;
  const energyOf = (x: number, v: number): number => 0.5 * m * v * v + 0.5 * k * x * x;
  let kind: DampingKind;
  let stateAt: (t: number) => DampedState;
  let omegaD: number | null = null;
  let beta: number | null = null;
  if (critical) {
    kind = 'critical';
    stateAt = (t) => {
      requireTime(t);
      const e = Math.exp(-gamma * t);
      const x = x0 * e * (1 + gamma * t);
      const v = -x0 * omega0 * omega0 * t * e;
      return { x, v, energy: energyOf(x, v) };
    };
  } else if (diff < 0) {
    kind = 'under';
    const wd = Math.sqrt(omega0 * omega0 - gamma * gamma);
    omegaD = wd;
    stateAt = (t) => {
      requireTime(t);
      const e = Math.exp(-gamma * t);
      const x = x0 * e * (Math.cos(wd * t) + (gamma / wd) * Math.sin(wd * t));
      const v = -x0 * ((omega0 * omega0) / wd) * e * Math.sin(wd * t);
      return { x, v, energy: energyOf(x, v) };
    };
  } else {
    kind = 'over';
    const bt = Math.sqrt(gamma * gamma - omega0 * omega0);
    beta = bt;
    stateAt = (t) => {
      requireTime(t);
      // exp(-g t) cosh(B t) and exp(-g t) sinh(B t) written with exp(-(g - B) t) and exp(-(g + B) t) to avoid overflow
      const slow = Math.exp(-(gamma - bt) * t);
      const fast = Math.exp(-(gamma + bt) * t);
      const ecosh = 0.5 * (slow + fast);
      const esinh = 0.5 * (slow - fast);
      const x = x0 * (ecosh + (gamma / bt) * esinh);
      const v = -x0 * ((omega0 * omega0) / bt) * esinh;
      return { x, v, energy: energyOf(x, v) };
    };
  }
  return { kind, omega0, gamma, omegaD, beta, criticalB, tau, stateAt };
}
