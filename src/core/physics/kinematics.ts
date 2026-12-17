// One-dimensional kinematics in SI units (m, s, m/s, m/s^2): uniform motion, uniformly accelerated motion with turnaround
// and distance travelled, and the meeting times of two bodies. Pure functions, no DOM access.

function requireFinite(value: number, name: string): void {
  if (typeof value !== 'number' || !Number.isFinite(value)) throw new RangeError(`${name} must be a finite number, got ${value}`);
}

function requireTime(t: number): void {
  requireFinite(t, 't');
  if (t < 0) throw new RangeError(`t must be at least 0, got ${t}`);
}

export interface MotionState {
  /** Position, m. */
  x: number;
  /** Velocity, m/s. */
  v: number;
}

/** Uniform motion (GLB): x = x0 + v t, constant velocity. */
export function uniformMotion(x0: number, v: number, t: number): MotionState {
  requireFinite(x0, 'x0');
  requireFinite(v, 'v');
  requireTime(t);
  return { x: x0 + v * t, v };
}

/** Uniformly accelerated motion (GLBB): v = v0 + a t, x = x0 + v0 t + a t^2 / 2. */
export function acceleratedMotion(x0: number, v0: number, a: number, t: number): MotionState {
  requireFinite(x0, 'x0');
  requireFinite(v0, 'v0');
  requireFinite(a, 'a');
  requireTime(t);
  return { x: x0 + v0 * t + 0.5 * a * t * t, v: v0 + a * t };
}

/** Time t > 0 at which the velocity is zero and reverses (v0 and a of opposite signs), or null when the body never turns around. */
export function turnaroundTime(v0: number, a: number): number | null {
  requireFinite(v0, 'v0');
  requireFinite(a, 'a');
  return v0 * a < 0 ? -v0 / a : null;
}

/** Path length (always >= 0) travelled from t = 0 to t, counting both directions of a turnaround. */
export function distanceTravelled(v0: number, a: number, t: number): number {
  requireFinite(v0, 'v0');
  requireFinite(a, 'a');
  requireTime(t);
  const turn = turnaroundTime(v0, a);
  const displacement = (time: number): number => v0 * time + 0.5 * a * time * time;
  if (turn === null || t <= turn) return Math.abs(displacement(t));
  const atTurn = Math.abs(displacement(turn));
  return atTurn + Math.abs(displacement(t) - displacement(turn));
}

export interface ChaseParams {
  /** Initial distance of B ahead of A, m (> 0). */
  gap: number;
  /** Constant velocity of A, m/s (>= 0). */
  vA: number;
  /** Initial velocity of B, m/s (>= 0). */
  vB0: number;
  /** Constant acceleration of B in the direction of motion, m/s^2 (>= 0). */
  aB: number;
}

export interface Chase {
  /** Times t > 0 at which the two bodies are at the same position, ascending (0, 1 or 2 entries). */
  times: number[];
  /** true when A only touches B (double root): the gap shrinks to zero and grows again. */
  tangent: boolean;
  /** Gap B - A at time t, m (negative once A is ahead). */
  gapAt(t: number): number;
  /** Position of A and B at time t. */
  positionA(t: number): number;
  positionB(t: number): number;
}

/**
 * A starts at x = 0 with constant velocity vA, B starts at x = gap with velocity vB0 and acceleration aB.
 * Gap g(t) = gap + (vB0 - vA) t + aB t^2 / 2; they meet where g = 0. With aB > 0 there can be two meetings:
 * A overtakes B, then the accelerating B catches up again.
 */
export function chase({ gap, vA, vB0, aB }: ChaseParams): Chase {
  requireFinite(gap, 'gap');
  requireFinite(vA, 'vA');
  requireFinite(vB0, 'vB0');
  requireFinite(aB, 'aB');
  if (gap <= 0) throw new RangeError(`gap must be positive, got ${gap}`);
  if (vA < 0 || vB0 < 0) throw new RangeError('speeds must be at least 0');
  if (aB < 0) throw new RangeError(`aB must be at least 0, got ${aB}`);
  const p = vA - vB0; // closing speed at t = 0
  let times: number[] = [];
  let tangent = false;
  if (p > 0) {
    if (aB === 0) {
      times = [gap / p];
    } else {
      const disc = p * p - 2 * aB * gap;
      const scale = p * p;
      if (Math.abs(disc) <= 1e-12 * scale) {
        times = [p / aB];
        tangent = true;
      } else if (disc > 0) {
        const root = Math.sqrt(disc);
        times = [(p - root) / aB, (p + root) / aB];
      }
    }
  }
  const positionA = (t: number): number => vA * t;
  const positionB = (t: number): number => gap + vB0 * t + 0.5 * aB * t * t;
  return { times, tangent, gapAt: (t) => positionB(t) - positionA(t), positionA, positionB };
}
