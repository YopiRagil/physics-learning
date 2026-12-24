// Electricity of a nerve cell: travelling pulse, Nernst and Goldman-Hodgkin-Katz potentials, and the Hodgkin-Huxley equations.
// Voltages in mV, times in ms, concentrations in mM (only ratios matter). See docs/specs/2026-12-24-neuron-design.md.
import { AVOGADRO_CONSTANT, BOLTZMANN_CONSTANT, ELEMENTARY_CHARGE } from './constants';

// ---- travelling pulse (example fibres) ----
export const REST = -70; // mV, round value
export const THRESHOLD = -55; // mV, round value
export const PEAK = 40; // mV, round value
export const FIBRES: Record<string, { name: string; speed: number }> = {
  myelin: { name: 'bermielin', speed: 50 }, // m/s, touch fibre (33-75)
  bare: { name: 'tanpa mielin', speed: 1 }, // m/s, C fibre (0.5-2)
};
/** Does a stimulus that raises the voltage by `rise` mV start a pulse? */
export const fires = (rise: number) => REST + rise >= THRESHOLD;
/** Travel time in ms over `length` metres. */
export const delay = (length: number, speed: number) => (1000 * length) / speed;

// ---- equilibrium and resting potential ----
export const KELVIN = 273.15;
/** kT/e = RT/F in mV. */
export const thermalVoltage = (celsius: number) => (1000 * BOLTZMANN_CONSTANT * (celsius + KELVIN)) / ELEMENTARY_CHARGE;
/** Voltage inside minus outside at which an ion of charge number `z` no longer has a net flow. */
export const nernst = (outside: number, inside: number, z: number, celsius: number) => (thermalVoltage(celsius) / z) * Math.log(outside / inside);

export interface Mix {
  ko: number;
  ki: number;
  nao: number;
  nai: number;
  clo: number;
  cli: number;
}
/** Example mammalian neuron, mM. */
export const NEURON: Mix = { ko: 5, ki: 140, nao: 145, nai: 10, clo: 110, cli: 10 };
export const CHLORIDE_PERMEABILITY = 0.45; // relative to potassium

/** Goldman-Hodgkin-Katz voltage; permeabilities relative to potassium. */
export function goldman(c: Mix, pNa: number, pCl: number, celsius: number): number {
  return thermalVoltage(celsius) * Math.log((c.ko + pNa * c.nao + pCl * c.cli) / (c.ki + pNa * c.nai + pCl * c.clo));
}

/** Goldman-Hodgkin-Katz current of one ion in relative units (permeability x mM); positive when positive charge leaves the cell. */
export function goldmanCurrent(outside: number, inside: number, z: number, permeability: number, mv: number, celsius: number): number {
  const x = (z * mv) / thermalVoltage(celsius);
  if (Math.abs(x) < 1e-6) return z * permeability * (inside - outside);
  return (z * permeability * x * (inside - outside * Math.exp(-x))) / (1 - Math.exp(-x));
}

/** Ions of one sign that must cross 1 square micrometre of membrane (1 uF/cm2) to change its voltage by `mv`. */
export const ionsPerArea = (mv: number) => (0.01 * 1e-12 * (Math.abs(mv) / 1000)) / ELEMENTARY_CHARGE;
/** Ions of concentration `mm` in a cylinder of radius `r` (m), per square metre of its wall. */
export const ionsPerWall = (mm: number, r: number) => (mm * AVOGADRO_CONSTANT * r) / 2;

// ---- Hodgkin-Huxley, squid giant axon at 6.3 degrees C ----
export const HH = { gNa: 120, gK: 36, gL: 0.3, eNa: 50, eK: -77, eL: -54.3, c: 1 }; // mS/cm2, mV, uF/cm2
const ratio = (x: number, y: number) => (Math.abs(x / y) < 1e-6 ? y * (1 - x / y / 2) : x / (Math.exp(x / y) - 1));

/** Opening and closing rates of the gates, 1/ms. */
export function rates(u: number) {
  return {
    am: 0.1 * ratio(-(u + 40), 10),
    bm: 4 * Math.exp(-(u + 65) / 18),
    ah: 0.07 * Math.exp(-(u + 65) / 20),
    bh: 1 / (Math.exp(-(u + 35) / 10) + 1),
    an: 0.01 * ratio(-(u + 55), 10),
    bn: 0.125 * Math.exp(-(u + 65) / 80),
  };
}

/** Steady gate values at a fixed voltage. */
export function steady(u: number) {
  const r = rates(u);
  return { m: r.am / (r.am + r.bm), h: r.ah / (r.ah + r.bh), n: r.an / (r.an + r.bn) };
}

export type State = [u: number, m: number, h: number, n: number];
/** Sodium and potassium currents, uA/cm2; positive is outward. */
export const currents = ([u, m, h, n]: State) => ({ na: HH.gNa * m ** 3 * h * (u - HH.eNa), k: HH.gK * n ** 4 * (u - HH.eK) });

function slope(s: State, stimulus: number): State {
  const [u, m, h, n] = s;
  const r = rates(u);
  const i = currents(s);
  return [(stimulus - i.na - i.k - HH.gL * (u - HH.eL)) / HH.c, r.am * (1 - m) - r.bm * m, r.ah * (1 - h) - r.bh * h, r.an * (1 - n) - r.bn * n];
}

export const WINDOW = 50; // ms
export const START = 5; // ms, first stimulus
export const PULSE = 1; // ms, length of a short stimulus
const DT = 0.0125; // ms
const EVERY = 8; // steps between stored samples
export const SAMPLE = DT * EVERY; // ms

export interface Stimulus {
  kind: string; // 'one' | 'two' | 'steady'
  amplitude: number; // uA/cm2
  gap: number; // ms between the starts of the two pulses
}
export function stimulusAt(s: Stimulus, t: number): number {
  const during = (start: number) => t >= start - 1e-9 && t < start + PULSE - 1e-9;
  if (s.kind === 'steady') return t >= START - 1e-9 ? s.amplitude : 0;
  return during(START) || (s.kind === 'two' && during(START + s.gap)) ? s.amplitude : 0;
}

/** Fourth-order Runge-Kutta run over the window. `spikes` are the times of upward crossings of 0 mV, ms. */
export function run(s: Stimulus): { states: State[]; spikes: number[] } {
  const g = steady(-65);
  let y: State = [-65, g.m, g.h, g.n];
  const states: State[] = [y];
  const spikes: number[] = [];
  const add = (a: State, b: State, k: number) => a.map((value, i) => value + k * b[i]) as State;
  const steps = Math.round(WINDOW / DT);
  for (let i = 0; i < steps; i += 1) {
    const now = stimulusAt(s, i * DT);
    const k1 = slope(y, now);
    const k2 = slope(add(y, k1, DT / 2), now);
    const k3 = slope(add(y, k2, DT / 2), now);
    const k4 = slope(add(y, k3, DT), now);
    const next = y.map((value, j) => value + (DT / 6) * (k1[j] + 2 * k2[j] + 2 * k3[j] + k4[j])) as State;
    if (y[0] < 0 && next[0] >= 0) spikes.push((i + 1) * DT);
    y = next;
    if ((i + 1) % EVERY === 0) states.push(y);
  }
  return { states, spikes };
}
