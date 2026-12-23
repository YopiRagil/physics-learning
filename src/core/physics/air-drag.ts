// Falling and flying through air with quadratic drag F = 1/2 rho Cd A v^2 (constant Cd). SI units, angles in radians.
export const GRAVITY = 9.80665;
/** Air density at sea level in the International Standard Atmosphere, kg/m^3. */
export const SEA_DENSITY = 1.225;
export const SPHERE_CD = 0.47;

/** ISA density in the troposphere: rho0 (1 - L h / T0)^(g M / (R L) - 1), L = 6.5 K/km, T0 = 288.15 K. */
export const airDensity = (height: number): number => SEA_DENSITY * (1 - (0.0065 * height) / 288.15) ** 4.25588;

export const circleArea = (diameter: number): number => (Math.PI * diameter * diameter) / 4;

/** Speed at which the drag equals the weight. */
export const terminalSpeed = (mass: number, dragArea: number, density = SEA_DENSITY): number => Math.sqrt((2 * mass * GRAVITY) / (density * dragArea));

/** Fall from rest with terminal speed vt: speed and distance after t (exact solution). */
export const fallSpeed = (vt: number, t: number): number => vt * Math.tanh((GRAVITY * t) / vt);
export function fallDistance(vt: number, t: number): number {
  const x = (GRAVITY * t) / vt;
  return ((vt * vt) / GRAVITY) * (x + Math.log1p(Math.exp(-2 * x)) - Math.LN2); // ln cosh x, safe for large x
}
/** Time to fall `height` from rest. */
export function fallTime(vt: number, height: number): number {
  const y = (GRAVITY * height) / (vt * vt);
  return (vt / GRAVITY) * (y + Math.log1p(Math.sqrt(1 - Math.exp(-2 * y)))); // arcosh(e^y)
}
export const vacuumTime = (height: number): number => Math.sqrt((2 * height) / GRAVITY);

/** Example skydiver: drag area (Cd A) belly to earth, and the drag coefficient of a round canopy. */
export const DIVER_DRAG_AREA = 0.45;
export const CANOPY_CD = 1.5;
/** Seconds for the canopy to fill; its area grows evenly. */
export const OPENING_TIME = 3;

export interface JumpSample {
  time: number;
  height: number;
  speed: number;
  /** Net upward acceleration in g while braking, negative while speeding up. */
  braking: number;
  /** 0 closed to 1 fully open. */
  open: number;
}

/** Vertical jump from `start` to the ground; the canopy starts to open at `openAt`. One sample every 0.1 s. */
export function skydive(mass: number, start: number, openAt: number, canopyArea: number): { samples: JumpSample[]; openTime: number } {
  const every = 0.1;
  const substeps = 10;
  const dt = every / substeps;
  let height = start;
  let speed = 0;
  let time = 0;
  let openTime = Infinity;
  const openness = (t: number) => Math.min(1, Math.max(0, (t - openTime) / OPENING_TIME));
  const braking = (h: number, v: number, t: number) => (0.5 * airDensity(h) * (DIVER_DRAG_AREA + CANOPY_CD * canopyArea * openness(t)) * v * v) / (mass * GRAVITY) - 1;
  const samples: JumpSample[] = [{ time, height, speed, braking: -1, open: 0 }];
  while (height > 0 && time < 1500) {
    for (let i = 0; i < substeps && height > 0; i += 1) {
      if (height <= openAt && openTime === Infinity) openTime = time;
      // midpoint rule
      const vMid = speed - braking(height, speed, time) * GRAVITY * (dt / 2);
      const hMid = height - speed * (dt / 2);
      speed -= braking(hMid, vMid, time + dt / 2) * GRAVITY * dt;
      height -= vMid * dt;
      time += dt;
    }
    height = Math.max(0, height);
    samples.push({ time, height, speed, braking: braking(height, speed, time), open: openness(time) });
  }
  return { samples, openTime };
}

export interface FlightPoint {
  time: number;
  x: number;
  y: number;
}

/** Ball thrown from the ground with drag, RK4, until it is back at the ground. `terminal` = its terminal speed. */
export function flight(speed: number, angle: number, terminal: number, dt = 0.01): FlightPoint[] {
  const k = GRAVITY / (terminal * terminal);
  const slope = ([, , vx, vy]: number[]) => {
    const v = Math.hypot(vx, vy);
    return [vx, vy, -k * v * vx, -GRAVITY - k * v * vy];
  };
  const add = (s: number[], d: number[], h: number) => s.map((x, i) => x + d[i] * h);
  let state = [0, 0, speed * Math.cos(angle), speed * Math.sin(angle)];
  const path: FlightPoint[] = [{ time: 0, x: 0, y: 0 }];
  for (let n = 1; n < 20000; n += 1) {
    const a = slope(state);
    const b = slope(add(state, a, dt / 2));
    const c = slope(add(state, b, dt / 2));
    const d = slope(add(state, c, dt));
    const next = state.map((x, i) => x + (dt / 6) * (a[i] + 2 * b[i] + 2 * c[i] + d[i]));
    if (next[1] <= 0) {
      const part = state[1] / (state[1] - next[1]); // land exactly on the ground
      path.push({ time: (n - 1 + part) * dt, x: state[0] + (next[0] - state[0]) * part, y: 0 });
      break;
    }
    state = next;
    path.push({ time: n * dt, x: state[0], y: state[1] });
  }
  return path;
}

export const flightRange = (path: FlightPoint[]): number => path[path.length - 1].x;
export const vacuumRange = (speed: number, angle: number): number => (speed * speed * Math.sin(2 * angle)) / GRAVITY;

/** Launch angle (whole tenths of a degree, returned in radians) with the longest range. */
export function bestAngle(speed: number, terminal: number): number {
  const range = (degrees: number) => flightRange(flight(speed, (degrees * Math.PI) / 180, terminal, 0.02));
  let low = 15;
  let high = 46;
  while (high - low > 0.05) {
    const a = low + (high - low) / 3;
    const b = high - (high - low) / 3;
    if (range(a) < range(b)) low = a;
    else high = b;
  }
  return (((low + high) / 2) * Math.PI) / 180;
}
