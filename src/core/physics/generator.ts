// Generators: a turning magnet that feeds lamps, three-phase voltages and currents, and a synchronous machine on a grid.
// Sources and simplifications: docs/specs/2026-12-28-generator-design.md.

const TAU = 2 * Math.PI;
const THIRD = TAU / 3;

// ---- hand generator (example machine) ----
/** Peak flux linkage of both coils together, Wb. Gives about 6 V rms at 600 turns per minute without a load. */
export const LINKAGE = 0.135;
export const COIL_RESISTANCE = 2; // ohm
export const LAMP_RESISTANCE = 12; // ohm, 6 V 3 W
export const CRANK = 0.05; // m

export interface HandGenerator {
  /** Angular speed, rad/s. */
  omega: number;
  /** Peak induced voltage, V. */
  emf: number;
  /** Peak current, A. */
  current: number;
  /** Peak voltage at the lamps, V. */
  lampVoltage: number;
  /** Mean power of one lamp and of the whole circuit, W. */
  lampPower: number;
  totalPower: number;
  /** Mean torque that keeps the magnet turning, N m, and the matching force on the crank, N. */
  torque: number;
  force: number;
}

/** `lamps` equal lamps in parallel; friction and the inductance of the coils are left out. */
export function handGenerator(rpm: number, lamps: number): HandGenerator {
  const omega = (TAU * rpm) / 60;
  const emf = LINKAGE * omega;
  const load = lamps > 0 ? LAMP_RESISTANCE / lamps : Infinity;
  const current = lamps > 0 ? emf / (COIL_RESISTANCE + load) : 0;
  const lampVoltage = lamps > 0 ? current * load : emf;
  const lampPower = lamps > 0 ? lampVoltage ** 2 / 2 / LAMP_RESISTANCE : 0;
  const totalPower = (emf * current) / 2;
  const torque = totalPower / omega;
  return { omega, emf, current, lampVoltage, lampPower, totalPower, torque, force: torque / CRANK };
}

// ---- three phases ----
/** Hz, for a rotor with `pairs` pole pairs. */
export const frequency = (pairs: number, rpm: number): number => (pairs * rpm) / 60;
/** Phase k (0, 1, 2) of a set that reaches its peaks in the order A, B, C; peak 1. */
export const phaseWave = (angle: number, k: number): number => Math.sin(angle - k * THIRD);
export const lineVoltage = (phase: number): number => Math.sqrt(3) * phase;
/** Rms neutral current for three currents that are each in phase with their own voltage. */
export const neutralCurrent = (a: number, b: number, c: number): number => Math.sqrt(Math.max(0, a * a + b * b + c * c - a * b - b * c - c * a));

/** Instantaneous power of one phase over its own mean, with the current lagging by `lag` rad. */
export const pulse = (angle: number, lag: number): number => 1 - Math.cos(2 * angle - lag) / Math.cos(lag);
/** Instantaneous powers of the three phases, each as a share of the mean total. */
export const phasePowers = (angle: number, lag: number): number[] => [0, 1, 2].map((k) => pulse(angle - k * THIRD, lag) / 3);

// ---- synchronous generator on a strong grid (example machine) ----
export const GRID_VOLTAGE = 11; // kV, between lines
export const REACTANCE = 1.1; // ohm per phase
export const RATING = 120; // MVA
export const INERTIA = 4; // s
const SYNCHRONOUS = TAU * 50; // rad/s, electrical
const DAMPING = 7.5; // MW per rad/s
export const RAMP = 5; // s, time in which the turbine power is raised

/** Largest power, MW, with both voltages in kV between lines: 3 V E / X in phase values. */
export const pullOut = (emf: number): number => (GRID_VOLTAGE * emf) / REACTANCE;
/** Load angle in rad, or null when the turbine asks for as much as the machine can pass on, or more. */
export const loadAngle = (power: number, emf: number): number | null => (power < pullOut(emf) - 1e-6 ? Math.asin(power / pullOut(emf)) : null);

/** Fixed-step Runge-Kutta for two variables. */
function integrate(step: number, steps: number, start: [number, number], slope: (t: number, x: number, y: number) => [number, number]): [number, number][] {
  const out: [number, number][] = [start];
  let [x, y] = start;
  for (let n = 0; n < steps; n += 1) {
    const t = n * step;
    const a = slope(t, x, y);
    const b = slope(t + step / 2, x + (step / 2) * a[0], y + (step / 2) * a[1]);
    const c = slope(t + step / 2, x + (step / 2) * b[0], y + (step / 2) * b[1]);
    const d = slope(t + step, x + step * c[0], y + step * c[1]);
    x += (step / 6) * (a[0] + 2 * b[0] + 2 * c[0] + d[0]);
    y += (step / 6) * (a[1] + 2 * b[1] + 2 * c[1] + d[1]);
    out.push([x, y]);
  }
  return out;
}

export const SWING_STEP = 0.01; // s
export const turbine = (power: number, t: number): number => power * Math.min(1, t / RAMP);
/** Load angle (rad) every SWING_STEP while the turbine power rises to `power` MW: 2 H S / w0 * d2(delta) = Pm - Pe - D d(delta). */
export function swing(power: number, emf: number, seconds: number): number[] {
  const top = pullOut(emf);
  const mass = (2 * INERTIA * RATING) / SYNCHRONOUS;
  return integrate(SWING_STEP, Math.round(seconds / SWING_STEP), [0, 0], (t, angle, rate) => [rate, (turbine(power, t) - top * Math.sin(angle) - DAMPING * rate) / mass]).map(([angle]) => angle);
}

// ---- frequency of a whole grid ----
export const NOMINAL = 50; // Hz
export const DROOP = 0.05; // share of the frequency for a change from no load to full load
export const VALVE = 0.5; // s, delay of the turbine valve
export const BAND: [number, number] = [47, 52]; // Hz
/** Load before the change, as a share of what the running power stations can give. */
export const START_LOAD = 0.6;
export const LOAD_STEP_AT = 1; // s

/** Rate of change of the frequency just after the load changes by `share` of the running capacity, Hz/s. */
export const initialRate = (share: number, inertia: number): number => (-NOMINAL * share) / (2 * inertia);
/** Frequency at which a grid with governors settles, Hz. */
export const settled = (share: number): number => NOMINAL * (1 - DROOP * share);

/** [frequency in Hz, extra turbine power as a share] every SWING_STEP; stops at the first moment outside BAND. */
export function gridFrequency(share: number, inertia: number, governor: boolean, seconds: number): { points: [number, number][]; left: boolean } {
  const all = integrate(SWING_STEP, Math.round((seconds - LOAD_STEP_AT) / SWING_STEP), [0, 0], (_, dev, extra) => [(NOMINAL * (extra - share)) / (2 * inertia), governor ? (-dev / (NOMINAL * DROOP) - extra) / VALVE : 0]);
  const before = Array.from({ length: Math.round(LOAD_STEP_AT / SWING_STEP) }, (): [number, number] => [NOMINAL, 0]);
  const points = [...before, ...all.map(([dev, extra]): [number, number] => [NOMINAL + dev, extra])];
  const out = points.findIndex(([f]) => f < BAND[0] || f > BAND[1]);
  return { points: out < 0 ? points : points.slice(0, out + 1), left: out >= 0 };
}
