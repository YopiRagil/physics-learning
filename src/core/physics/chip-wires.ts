// Signals in board tracks and on-chip wires: travel time, distributed RC delay, repeaters, reflections and thin-wire resistivity. SI units.
// Sources and derivations: docs/specs/2026-12-28-chip-wires-design.md.

export const C = 299792458; // m/s, exact
const ELEMENTARY = 1.602176634e-19; // C, exact
/** Free electrons in copper, one per atom, 1/m3. */
export const COPPER_ELECTRONS = 8.5e28;
/** Bulk resistivity at 20 degrees Celsius, ohm metre. */
export const RHO = { copper: 1.68e-8, aluminium: 2.82e-8 };
export type Metal = keyof typeof RHO;
/** Relative permittivity of the insulation; the low-k value is an example. */
export const KAPPA = { oxide: 3.9, lowk: 2.7 };
export type Insulation = keyof typeof KAPPA;

/** Speed of a signal whose field sits in a material of relative permittivity `eps`, m/s. */
export const signalSpeed = (eps: number): number => C / Math.sqrt(eps);
/** Mean drift speed of the electrons, m/s. */
export const driftSpeed = (amps: number, area: number): number => amps / (COPPER_ELECTRONS * ELEMENTARY * area);

/** Height of the wire over its width (example). All sizes and gaps shrink together, so the capacitance per metre does not change. */
export const ASPECT = 2;
/** Capacitance per metre in silicon oxide, F/m (rule of thumb 0.2 fF per micrometre). */
export const CAP_OXIDE = 2e-10;
export const wireResistance = (rho: number, length: number, width: number): number => (rho * length) / (ASPECT * width ** 2);
export const wireCapacitance = (kappa: number, length: number): number => (CAP_OXIDE * kappa * length) / KAPPA.oxide;

/** 50% delay over RC of a distributed line driven by an ideal step, and of a lumped circuit. */
export const LINE = 0.38;
export const LUMPED = 0.69;
export const lineDelay = (R: number, Cap: number): number => LINE * R * Cap;

/** Complementary error function (Numerical Recipes fit, relative error below 1.2e-7). */
function erfc(x: number): number {
  const t = 1 / (1 + 0.5 * Math.abs(x));
  const sum = [0.17087277, -0.82215223, 1.48851587, -1.13520398, 0.27886807, -0.18628806, 0.09678418, 0.37409196, 1.00002368].reduce((acc, a) => acc * t + a, 0);
  const value = t * Math.exp(-x * x - 1.26551223 + t * sum);
  return x >= 0 ? value : 2 - value;
}
/** Voltage (part of the supply) at place u (0 driver, 1 open end) of a distributed RC line, at time T in units of RC. Exact solution. */
export function lineVoltage(u: number, T: number): number {
  if (T <= 0) return u <= 0 ? 1 : 0;
  if (T < 0.1) {
    const w = 2 * Math.sqrt(T);
    return erfc(u / w) + erfc((2 - u) / w) - erfc((2 + u) / w);
  }
  let sum = 0;
  for (let n = 0; n < 12; n += 1) {
    const k = ((2 * n + 1) * Math.PI) / 2;
    sum += (2 / k) * Math.sin(k * u) * Math.exp(-k * k * T);
  }
  return 1 - sum;
}

export interface Driver {
  /** Output resistance, ohm, and input capacitance, F, of the smallest repeater (examples). */
  R: number;
  C: number;
}
/** Total 50% delay of a wire (Rw, Cw) cut into `parts`, each driven by a repeater `size` times the smallest one. */
export function repeatedDelay(Rw: number, Cw: number, parts: number, size: number, unit: Driver): number {
  const [r, c, Rd, Cg] = [Rw / parts, Cw / parts, unit.R / size, unit.C * size];
  return parts * (LUMPED * (Rd * (c + Cg) + r * Cg) + LINE * r * c);
}
/** Number of parts (not yet a whole number) and size with the least delay. */
export const bestParts = (Rw: number, Cw: number, unit: Driver): number => Math.sqrt((LINE * Rw * Cw) / (LUMPED * unit.R * unit.C));
export const bestSize = (Rw: number, Cw: number, unit: Driver): number => Math.sqrt((unit.R * Cw) / (Rw * unit.C));

export interface Stage {
  /** Time of 50% at the far end, s. */
  half: number;
  /** Voltage at place u (0..1) and time t (s). */
  at(u: number, t: number): number;
}
const NODES = 20;
const STEPS = 400;
/** One part: step behind Rd into a line r, c with a load. Backward Euler on 20 cells, always stable. */
export function stage(Rd: number, r: number, c: number, load: number): Stage {
  const span = 6 * (Rd * (c + load) + r * (load + c / 2));
  const dt = span / STEPS;
  const g = NODES / r;
  const cap = Array.from({ length: NODES + 1 }, (_, i) => (c / NODES) * (i === 0 || i === NODES ? 0.5 : 1) + (i === NODES ? load : 0));
  const rows: number[][] = [new Array(NODES + 1).fill(0)];
  for (let n = 1; n <= STEPS; n += 1) {
    const old = rows[n - 1];
    const up: number[] = [];
    const rhs: number[] = [];
    for (let i = 0; i <= NODES; i += 1) {
      const left = i === 0 ? 0 : g;
      const right = i === NODES ? 0 : g;
      const source = i === 0 ? 1 / Rd : 0;
      const pivot = cap[i] / dt + left + right + source - (i === 0 ? 0 : left * up[i - 1]);
      up[i] = right / pivot;
      rhs[i] = ((cap[i] / dt) * old[i] + source + (i === 0 ? 0 : left * rhs[i - 1])) / pivot;
    }
    const now = new Array(NODES + 1).fill(0);
    now[NODES] = rhs[NODES];
    for (let i = NODES - 1; i >= 0; i -= 1) now[i] = rhs[i] + up[i] * now[i + 1];
    rows.push(now);
  }
  const at = (u: number, t: number): number => {
    if (t <= 0) return 0;
    const n = Math.min(STEPS, t / dt);
    const [a, i] = [Math.min(STEPS - 1, Math.floor(n)), Math.min(NODES - 1, Math.floor(u * NODES))];
    const cell = (row: number[]) => row[i] + (row[i + 1] - row[i]) * (u * NODES - i);
    return cell(rows[a]) + (cell(rows[a + 1]) - cell(rows[a])) * (n - a);
  };
  const after = rows.findIndex((row) => row[NODES] >= 0.5);
  const [low, high] = [rows[after - 1][NODES], rows[after][NODES]];
  return { half: dt * (after - 1 + (0.5 - low) / (high - low)), at };
}

export const reflection = (Z: number, Z0: number): number => (Z - Z0) / (Z + Z0);
/** Lossless line, step of 1 behind Rs at t = 0: voltage at place u (0..1) and time t in units of the one-way time. */
export function echoVoltage(u: number, t: number, Rs: number, RL: number, Z0: number): number {
  const [near, far] = [reflection(Rs, Z0), reflection(RL, Z0)];
  let wave = Z0 / (Z0 + Rs);
  let sum = 0;
  for (let trip = 0; trip < t; trip += 1) {
    const forward = trip % 2 === 0;
    if (t >= trip + (forward ? u : 1 - u)) sum += wave;
    wave *= forward ? far : near;
  }
  return sum;
}
export const settledVoltage = (Rs: number, RL: number): number => RL / (RL + Rs);

/** Mean free path of electrons in copper at room temperature, m. */
export const FREE_PATH = 39e-9;
/** Examples: every electron leaves a wall in a random direction (p = 0); a grain boundary turns back 30%; grains as long as the wire is wide. */
export const GRAIN_TURN = 0.3;
/** Resistivity of a copper wire over the bulk value: walls (Fuchs-Sondheimer, first order) and grain boundaries (Mayadas-Shatzkes). */
export function thinFactor(width: number): { walls: number; grains: number; total: number } {
  const walls = (3 / 8) * FREE_PATH * (1 / width + 1 / (ASPECT * width));
  const a = ((FREE_PATH / width) * GRAIN_TURN) / (1 - GRAIN_TURN);
  const grains = 1 / (1 - 1.5 * a + 3 * a ** 2 - 3 * a ** 3 * Math.log(1 + 1 / a)) - 1;
  return { walls, grains, total: 1 + walls + grains };
}
