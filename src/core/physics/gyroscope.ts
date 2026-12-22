// Gyroscopes: a wheel hung from one end of its axle, a wheel held on a swivel chair, and a heavy symmetric top with its tip fixed.
// Tilt is the angle between the axle and the vertical; azimuth turns counter-clockwise seen from above. SI units, angles in radians.
export const GRAVITY = 9.80665;

export const rpmToRad = (rpm: number): number => (rpm * 2 * Math.PI) / 60;

/** Spin inertia of a thin ring (a bicycle wheel with all its mass in the rim). */
export const ringInertia = (mass: number, radius: number): number => mass * radius * radius;

/**
 * Steady precession rate of a wheel whose axle is horizontal and supported at one end, `arm` from the wheel: torque / spin angular
 * momentum. For a horizontal axle this is exact, not only the fast-spin limit, once the wheel is started at this rate.
 */
export const horizontalPrecession = (mass: number, radius: number, arm: number, spin: number): number =>
  (mass * GRAVITY * arm) / (ringInertia(mass, radius) * spin);

/** Angular acceleration of the tilt while the wheel swings about the support without spinning (ring about a diameter + parallel axis). */
export const swingAcceleration = (radius: number, arm: number, tilt: number): number =>
  (GRAVITY * arm * Math.sin(tilt)) / (arm * arm + (radius * radius) / 2);

/** Turning rate of the chair after the axle of the held wheel is tilted from upright: the vertical angular momentum stays constant. */
export const chairRate = (wheelMomentum: number, tilt: number, chairInertia: number): number =>
  (wheelMomentum * (1 - Math.cos(tilt))) / chairInertia;

/** Toy top: a uniform disc (mass, radius) on a light axle, its centre `length` above the tip. */
export const TOP = { mass: 0.1, radius: 0.03, length: 0.04 };
export const TOP_SPIN_INERTIA = 0.5 * TOP.mass * TOP.radius ** 2;
/** About the tip, perpendicular to the axle. */
export const TOP_SIDE_INERTIA = 0.25 * TOP.mass * TOP.radius ** 2 + TOP.mass * TOP.length ** 2;
export const TOP_TORQUE = TOP.mass * GRAVITY * TOP.length;
/** Tilt at which the rim of the disc touches the floor. */
export const TOP_FALLEN = Math.atan2(TOP.length, TOP.radius);

/** Fast-spin estimate of the precession rate. */
export const topPrecession = (spin: number): number => TOP_TORQUE / (TOP_SPIN_INERTIA * spin);

/** Smallest spin that allows steady precession at this tilt. */
export const topMinimumSpin = (tilt: number): number =>
  (2 * Math.sqrt(TOP_TORQUE * TOP_SIDE_INERTIA * Math.cos(tilt))) / TOP_SPIN_INERTIA;

/** Slow steady precession rate at this tilt, or null when the spin is too small. */
export function topSteadyRate(spin: number, tilt: number): number | null {
  const l = TOP_SPIN_INERTIA * spin;
  const a = TOP_SIDE_INERTIA * Math.cos(tilt);
  const square = l * l - 4 * a * TOP_TORQUE;
  return square < 0 ? null : (2 * TOP_TORQUE) / (l + Math.sqrt(square));
}

export interface TopSample {
  time: number;
  tilt: number;
  azimuth: number;
  /** Rotation of the disc about its own axle. */
  turn: number;
}

/**
 * Motion of the top from the exact equations (tip fixed, no friction), RK4. `rate` is the precession rate at the start; the tilt
 * starts at rest. Stops early when the rim touches the floor.
 */
export function topMotion(spin: number, tilt0: number, rate: number, duration: number, every = 0.002, substeps = 10): TopSample[] {
  const l = TOP_SPIN_INERTIA * spin;
  const vertical = l * Math.cos(tilt0) + TOP_SIDE_INERTIA * Math.sin(tilt0) ** 2 * rate;
  const precession = (tilt: number) => (vertical - l * Math.cos(tilt)) / (TOP_SIDE_INERTIA * Math.sin(tilt) ** 2);
  // state: tilt, tilt rate, azimuth, turn
  const slope = ([tilt, speed]: number[]): number[] => {
    const p = precession(tilt);
    return [speed, Math.sin(tilt) * (p * p * Math.cos(tilt) + (TOP_TORQUE - l * p) / TOP_SIDE_INERTIA), p, spin - p * Math.cos(tilt)];
  };
  const add = (s: number[], k: number[], h: number) => s.map((x, i) => x + k[i] * h);
  let state = [tilt0, 0, 0, 0];
  const samples: TopSample[] = [{ time: 0, tilt: tilt0, azimuth: 0, turn: 0 }];
  const h = every / substeps;
  const count = Math.round(duration / every);
  for (let n = 1; n <= count; n += 1) {
    for (let i = 0; i < substeps; i += 1) {
      const k1 = slope(state);
      const k2 = slope(add(state, k1, h / 2));
      const k3 = slope(add(state, k2, h / 2));
      const k4 = slope(add(state, k3, h));
      state = state.map((x, j) => x + (h / 6) * (k1[j] + 2 * k2[j] + 2 * k3[j] + k4[j]));
    }
    const fallen = state[0] >= TOP_FALLEN;
    samples.push({ time: n * every, tilt: Math.min(state[0], TOP_FALLEN), azimuth: state[2], turn: state[3] });
    if (fallen) break;
  }
  return samples;
}
