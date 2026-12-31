// Josephson junctions: critical current, phase, voltage steps, interference. Sources: docs/specs/2026-12-30-josephson-design.md.
const PLANCK = 6.62607015e-34; // J s, exact
const CHARGE = 1.602176634e-19; // C, exact
const HBAR = PLANCK / (2 * Math.PI);
const ELECTRON_MASS = 9.1093837e-31; // kg, CODATA 2022 (rounded)

/** Magnetic flux quantum h/2e, Wb. */
export const FLUX_QUANTUM = PLANCK / (2 * CHARGE);
/** Josephson constant 2e/h, Hz/V. */
export const JOSEPHSON = 1 / FLUX_QUANTUM;

/** Example junction: critical current at 1 nm (A), ordinary resistance beside it (ohm), barrier height (eV). */
export const EXAMPLE = { critical: 100e-6, resistance: 2, thickness: 1, barrier: 1 };
/** Fall of the electron wave inside the barrier, per nm. */
export const DECAY = (Math.sqrt(2 * ELECTRON_MASS * EXAMPLE.barrier * CHARGE) / HBAR) * 1e-9;

/** Critical current (A) of the example junction for a barrier `d` nm thick: it falls like exp(-2 kappa d). */
export const criticalCurrent = (d: number) => EXAMPLE.critical * Math.exp(-2 * DECAY * (d - EXAMPLE.thickness));
/** Mean voltage (V) of a strongly damped junction. */
export const meanVoltage = (current: number, critical: number, resistance = EXAMPLE.resistance) => resistance * Math.sqrt(Math.max(0, current ** 2 - critical ** 2));
/** Time unit of the phase equation, s. */
export const PHASE_TIME = FLUX_QUANTUM / (2 * Math.PI * EXAMPLE.critical * EXAMPLE.resistance);

/** One classical Runge-Kutta step of beta f'' + f' + sin f = drive(t); state is [f, f']. beta = 0 drops the inertia. */
function step(state: [number, number], t: number, dt: number, beta: number, drive: (t: number) => number): [number, number] {
  if (beta === 0) {
    const rate = (f: number, s: number) => drive(s) - Math.sin(f);
    const a = rate(state[0], t);
    const b = rate(state[0] + (dt / 2) * a, t + dt / 2);
    const c = rate(state[0] + (dt / 2) * b, t + dt / 2);
    const d = rate(state[0] + dt * c, t + dt);
    return [state[0] + (dt / 6) * (a + 2 * b + 2 * c + d), 0];
  }
  const rate = (f: number, w: number, s: number): [number, number] => [w, (drive(s) - w - Math.sin(f)) / beta];
  const [f, w] = state;
  const a = rate(f, w, t);
  const b = rate(f + (dt / 2) * a[0], w + (dt / 2) * a[1], t + dt / 2);
  const c = rate(f + (dt / 2) * b[0], w + (dt / 2) * b[1], t + dt / 2);
  const d = rate(f + dt * c[0], w + dt * c[1], t + dt);
  return [f + (dt / 6) * (a[0] + 2 * b[0] + 2 * c[0] + d[0]), w + (dt / 6) * (a[1] + 2 * b[1] + 2 * c[1] + d[1])];
}

/** Phase (rad) against time for a strongly damped junction with current `share` (of the critical current), started at rest. */
export function phaseRun(share: number, duration: number, points: number): number[] {
  const parts = Math.max(1, Math.ceil(duration / PHASE_TIME / points / 0.05));
  const dt = duration / PHASE_TIME / points / parts;
  let state: [number, number] = [0, 0];
  const run = [0];
  for (let i = 0; i < points; i += 1) {
    for (let k = 0; k < parts; k += 1) state = step(state, 0, dt, 0, () => share);
    run.push(state[0]);
  }
  return run;
}

/** Stewart-McCumber parameter for a capacitance in F. */
export const stewart = (capacitance: number) => (2 * Math.PI * EXAMPLE.critical * EXAMPLE.resistance ** 2 * capacitance) / FLUX_QUANTUM;

export const LOOP = { top: 1.5, points: 60 };
/** Mean voltage (in Ic R) while the current climbs from 0 to 1.5 Ic and returns; the state is carried from one current to the next. */
export function hysteresis(beta: number): { share: number; volts: number }[] {
  const out: { share: number; volts: number }[] = [];
  const settle = 40 + 8 * beta;
  const dt = Math.min(0.1, 0.4 * beta);
  let state: [number, number] = [0, 0];
  for (let i = 0; i <= 2 * LOOP.points; i += 1) {
    const share = LOOP.top * (1 - Math.abs(i / LOOP.points - 1));
    const drive = () => share;
    for (let t = 0; t < settle; t += dt) state = step(state, t, dt, beta, drive);
    // time between whole turns gives the mean without a rounding error
    let first = -1;
    let last = -1;
    let turns = -1;
    let level = Math.floor(state[0] / (2 * Math.PI));
    for (let t = 0; t < 70; t += dt) {
      state = step(state, t, dt, beta, drive);
      const now = Math.floor(state[0] / (2 * Math.PI));
      if (now > level) { level = now; turns += 1; last = t; if (first < 0) first = t; }
    }
    state = [state[0] % (2 * Math.PI), state[1]];
    out.push({ share, volts: turns > 0 ? (2 * Math.PI * turns) / (last - first) : 0 });
  }
  return out;
}
/** Lowest share of Ic on the way down that still has a voltage. */
export const retrapping = (loop: { share: number; volts: number }[]) => Math.min(1, ...loop.slice(LOOP.points).filter((p) => p.volts > 0).map((p) => p.share));

/** Voltage of step n for microwaves of f Hz, V. */
export const stepVoltage = (f: number, n = 1) => (n * f) / JOSEPHSON;
export const STEPS = { top: 2.5, points: 75 };
/** Mean voltage (V) at currents 0..2.5 Ic with microwaves of f Hz and amplitude `rf` (of Ic), strongly damped. */
export function shapiro(f: number, rf: number): number[] {
  const omega = (2 * Math.PI * f) * PHASE_TIME;
  const period = (2 * Math.PI) / omega;
  const parts = Math.ceil(period / 0.12);
  const dt = period / parts;
  let state: [number, number] = [0, 0];
  return Array.from({ length: STEPS.points + 1 }, (_, i) => {
    const share = (STEPS.top * i) / STEPS.points;
    const drive = (t: number) => share + rf * Math.sin(omega * t);
    const cycles = (count: number) => { for (let k = 0; k < count * parts; k += 1) state = step(state, (k % parts) * dt, dt, 0, drive); };
    cycles(10);
    const start = state[0];
    cycles(24);
    const turns = (state[0] - start) / (2 * Math.PI) / 24;
    state = [state[0] % (2 * Math.PI), 0];
    return Math.max(0, turns) * stepVoltage(f);
  });
}

/** Example thin-film junction in a field: magnetic thickness 2 lambda + d, m (lambda 84 nm for niobium film, d 1 nm). */
export const MAGNETIC_THICKNESS = (2 * 84 + 1) * 1e-9;
/** Flux quanta through one junction of width w (m) in field b (T). */
export const junctionTurns = (b: number, w: number) => (b * w * MAGNETIC_THICKNESS) / FLUX_QUANTUM;
/** Critical current share of one uniform junction holding `turns` flux quanta. */
export const singlePattern = (turns: number) => (Math.abs(turns) < 1e-9 ? 1 : Math.abs(Math.sin(Math.PI * turns) / (Math.PI * turns)));
/** Critical current of two junctions in a loop (in units of the first), the second holding `second` times the first. */
export const doublePattern = (turns: number, second: number) => Math.sqrt(Math.max(0, 1 + second ** 2 + 2 * second * Math.cos(2 * Math.PI * turns)));

/** Example instrument: flux noise in the SQUID (flux quanta per root hertz) and the share of the coil's flux that reaches it. */
export const INSTRUMENT = { noise: 5e-6, coupling: 0.01 };
/** Smallest field step (T) seen in one second with a pickup coil of diameter d (m). */
export const fieldNoise = (d: number) => (INSTRUMENT.noise * FLUX_QUANTUM) / (INSTRUMENT.coupling * Math.PI * (d / 2) ** 2);
