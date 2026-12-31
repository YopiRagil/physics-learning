// Integer quantum Hall effect: Landau levels, filling factor, a simple broadened-level model of the two resistances, the
// localized-state model of the plateau width, and classical skipping orbits. SI units unless stated. Sources and the limits of
// each model are listed in docs/specs/2026-12-30-quantum-hall-design.md.

export const E_CHARGE = 1.602176634e-19; // C, exact in the 2019 SI
export const PLANCK = 6.62607015e-34; // J s, exact in the 2019 SI
const BOLTZMANN = 1.380649e-23; // J/K, exact in the 2019 SI
const ELECTRON_MASS = 9.1093837e-31; // kg, CODATA
const HBAR = PLANCK / (2 * Math.PI);
/** Von Klitzing constant h/e^2, ohm. */
export const R_K = PLANCK / E_CHARGE ** 2;
/** Band mass of electrons in GaAs. */
export const GAAS_MASS = 0.067 * ELECTRON_MASS;

const MEV = 1e-3 * E_CHARGE; // J
/** Example widths of a Landau level, meV: all states, and the narrow part that can carry current through the sheet. */
export const LEVEL_WIDTH = 0.6;
export const OPEN_WIDTH = 0.08;

/** Spacing of the Landau levels, meV. */
export const gap = (field: number) => (HBAR * E_CHARGE * field) / GAAS_MASS / MEV;
/** Energy of Landau level N, meV. */
export const landau = (level: number, field: number) => gap(field) * (level + 0.5);
/** Turns per second of a cyclotron orbit, Hz. */
export const cyclotron = (field: number) => (E_CHARGE * field) / (2 * Math.PI * GAAS_MASS);
/** Radius of the orbit in level N, m. */
export const orbitRadius = (level: number, field: number) => Math.sqrt((HBAR / (E_CHARGE * field)) * (2 * level + 1));
/** Places per square metre in one Landau level, both spin directions together. */
export const seats = (field: number) => (2 * E_CHARGE * field) / PLANCK;
/** Filling factor. */
export const filling = (density: number, field: number) => (density * PLANCK) / (E_CHARGE * field);
/** Field at which the filling factor has the given value, T. */
export const fieldFor = (density: number, nu: number) => (density * PLANCK) / (E_CHARGE * nu);
/** Ordinary Hall resistance of a sheet, ohm. */
export const ordinary = (density: number, field: number) => field / (density * E_CHARGE);

const fermi = (x: number) => 1 / (1 + Math.exp(Math.min(700, Math.max(-700, x))));

/**
 * Hall resistance and longitudinal resistance of a square sheet, ohm, with spin pairs kept together (steps at even filling only).
 * Level broadening and temperature are joined into one width, sqrt(width^2 + (kT)^2); the open states at the middle of a level
 * carry the current. A simple model, not a fit to a sample.
 */
export function sheet(density: number, field: number, kelvin: number): { hall: number; along: number } {
  const heat = (BOLTZMANN * kelvin) / MEV;
  const step = gap(field);
  const all = Math.hypot(LEVEL_WIDTH, heat);
  const open = Math.hypot(OPEN_WIDTH, heat);
  const wanted = filling(density, field) / 2; // number of full levels
  const levels = Math.ceil(wanted + (12 * all) / step) + 2;
  let [low, high] = [-20 * all - 5, step * levels + 20 * all];
  for (let i = 0; i < 44; i += 1) {
    const mid = (low + high) / 2;
    let sum = 0;
    for (let n = 0; n < levels; n += 1) sum += fermi((landau(n, field) - mid) / all);
    if (sum < wanted) low = mid;
    else high = mid;
  }
  let across = 0;
  let along = 0;
  for (let n = 0; n < levels; n += 1) {
    const p = fermi((landau(n, field) - low) / open);
    across += p;
    along += 2 * p * (1 - p) * (OPEN_WIDTH / open);
  }
  [across, along] = [2 * across, 2 * along]; // units of e^2/h
  const size = across ** 2 + along ** 2;
  return { hall: (R_K * across) / size, along: (R_K * along) / size };
}

const near = (resistance: number, nu: number) => Math.abs((resistance * nu) / R_K - 1) < 0.005;
/** Is the step with this even filling factor flat: still within 0.5% of its value when the field is 5% lower or higher? */
export const isFlat = (density: number, nu: number, kelvin: number) => [0.95, 1.05].every((k) => near(sheet(density, k * fieldFor(density, nu), kelvin).hall, nu));

/** Even flat step that holds at this field, or null. The straight line also crosses the step values, so flatness is checked too. */
export function onStep(density: number, field: number, kelvin: number): number | null {
  const { hall } = sheet(density, field, kelvin);
  const nu = 2 * Math.max(1, Math.round(R_K / hall / 2));
  return near(hall, nu) && isFlat(density, nu, kelvin) ? nu : null;
}

/**
 * Hall resistance when a share `stuck` (0..1) of every level is localized: half of it below and half above the open states in the
 * middle. Zero temperature. With stuck = 0 it is the ordinary straight line.
 */
export function stuckHall(density: number, field: number, stuck: number): number {
  const full = filling(density, field) / 2;
  const level = Math.floor(full);
  const open = Math.min(1, Math.max(0, (full - level - stuck / 2) / (1 - stuck)));
  return R_K / (2 * (level + open));
}
/** Field range of the step with even filling factor `nu`, T. */
export const stepRange = (density: number, nu: number, stuck: number): [number, number] => [fieldFor(density, nu + stuck), fieldFor(density, nu - stuck)];

/** Filling factors of the steps in graphene, 4(N + 1/2). */
export const grapheneStep = (level: number) => 4 * (level + 0.5);

/** Speed of electrons at the Fermi level, m/s (GaAs, both spins). */
export const fermiSpeed = (density: number) => (HBAR * Math.sqrt(2 * Math.PI * density)) / GAAS_MASS;

export interface Strip {
  length: number; // m
  width: number; // m
  /** Radius of a round obstacle in the middle of each long edge, m. */
  bump: number;
}
export interface Path {
  points: [number, number][]; // m, one per time step
  /** 1: left on the right side, -1: left on the left side, 0: still inside. */
  exit: -1 | 0 | 1;
}

/**
 * Classical path of an electron in the strip x = 0..length, y = -width/2..width/2, with the field out of the plane (electrons
 * then turn counter-clockwise). The walls and the half-round obstacles reflect like mirrors. Exact turning, small time steps.
 */
export function strike(strip: Strip, field: number, speed: number, start: [number, number], angle: number, duration: number, frames: number): Path {
  const inner = 24;
  const dt = duration / frames / inner;
  const turn = ((E_CHARGE * field) / GAAS_MASS) * dt;
  const [cos, sin] = [Math.cos(turn), Math.sin(turn)];
  const half = strip.width / 2;
  let [x, y] = start;
  let [vx, vy] = [speed * Math.cos(angle), speed * Math.sin(angle)];
  const points: [number, number][] = [[x, y]];
  for (let i = 1; i <= frames * inner; i += 1) {
    [vx, vy] = [vx * cos - vy * sin, vx * sin + vy * cos];
    x += vx * dt;
    y += vy * dt;
    for (const side of [1, -1]) {
      if (side * y > half) { y = side * 2 * half - y; vy = -side * Math.abs(vy); }
      const [dx, dy] = [x - strip.length / 2, y - side * half];
      const distance = Math.hypot(dx, dy);
      if (distance < strip.bump) {
        const [nx, ny] = [dx / distance, dy / distance];
        const into = vx * nx + vy * ny;
        if (into < 0) { vx -= 2 * into * nx; vy -= 2 * into * ny; }
        x += (strip.bump - distance) * nx;
        y += (strip.bump - distance) * ny;
      }
    }
    if (i % inner === 0) points.push([x, y]);
    if (x > strip.length) return { points, exit: 1 };
    if (x < 0) return { points, exit: -1 };
  }
  return { points, exit: 0 };
}
