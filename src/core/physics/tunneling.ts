// Electron in a potential well and quantum tunnelling through a barrier (one dimension, stationary states). Lengths are given in nm
// and energies in eV at the interface of the functions (converted to SI inside); wavenumbers and decay constants are in 1/nm.
// Infinite well: E_n = n^2 h^2 / (8 m L^2). Finite well: even and odd bound states from z tan z = sqrt(z0^2 - z^2) and
// -z cot z = sqrt(z0^2 - z^2) (z = k L/2, z0 = (L/2) sqrt(2 m V0) / hbar), solved by bisection. Barrier: exact transmission of a
// rectangular barrier and the complex wave function of the stationary scattering state (incident amplitude 1). Pure functions.
// The electron is non-relativistic and the potential has sharp edges.

import { ELECTRON_MASS, ELEMENTARY_CHARGE, PLANCK_CONSTANT, SPEED_OF_LIGHT } from './constants';

const HBAR = PLANCK_CONSTANT / (2 * Math.PI);
const NM = 1e-9;

/** sqrt(2 m E) / hbar in 1/nm for an energy in eV (the wavenumber of a free electron of that kinetic energy). */
export function wavenumber(energyEv: number): number {
  return (Math.sqrt(2 * ELECTRON_MASS * energyEv * ELEMENTARY_CHARGE) / HBAR) * NM;
}

/** Energy in eV of the n-th level of an infinite well of width L nm: n^2 h^2 / (8 m L^2). */
export function boxEnergyEv(n: number, widthNm: number): number {
  const L = widthNm * NM;
  return (n * n * PLANCK_CONSTANT ** 2) / (8 * ELECTRON_MASS * L * L) / ELEMENTARY_CHARGE;
}

/** Number of nodes inside the well of the n-th level: n - 1. */
export function boxNodes(n: number): number {
  return n - 1;
}

/** de Broglie wavelength of the n-th level, nm: 2 L / n. */
export function boxWavelengthNm(n: number, widthNm: number): number {
  return (2 * widthNm) / n;
}

/** Wave function of the infinite well, 1/sqrt(nm), x in nm measured from the left wall (0 <= x <= L); 0 outside. */
export function boxWavefunction(n: number, widthNm: number, xNm: number): number {
  if (xNm < 0 || xNm > widthNm) return 0;
  return Math.sqrt(2 / widthNm) * Math.sin((n * Math.PI * xNm) / widthNm);
}

/** Probability of finding the electron between x1 and x2 (nm, 0 <= x1 <= x2 <= L) in level n. */
export function boxProbability(n: number, widthNm: number, x1: number, x2: number): number {
  const a = (2 * n * Math.PI) / widthNm;
  return (x2 - x1) / widthNm - (Math.sin(a * x2) - Math.sin(a * x1)) / (a * widthNm);
}

/** Wavelength in nm of the photon emitted when the electron drops from level n to level m (n > m) in a well of width L nm. */
export function transitionWavelengthNm(n: number, m: number, widthNm: number): number {
  const deltaJ = (boxEnergyEv(n, widthNm) - boxEnergyEv(m, widthNm)) * ELEMENTARY_CHARGE;
  return ((PLANCK_CONSTANT * SPEED_OF_LIGHT) / deltaJ) / NM;
}

export interface WellState {
  /** Level number, 1 = ground state. */
  n: number;
  parity: 'even' | 'odd';
  /** Energy above the bottom of the well, eV. */
  energyEv: number;
  /** Inside wavenumber, 1/nm. */
  k: number;
  /** Decay constant outside the well, 1/nm. */
  kappa: number;
  /** Penetration depth 1 / kappa, nm. */
  depthNm: number;
  /** Probability of finding the electron outside the well. */
  outside: number;
}

/** z0 = (L/2) sqrt(2 m V0) / hbar (dimensionless strength of the well). */
export function wellStrength(depthEv: number, widthNm: number): number {
  return (widthNm / 2) * wavenumber(depthEv);
}

/** Number of bound states of a finite well: ceil(2 z0 / pi). */
export function boundStateCount(depthEv: number, widthNm: number): number {
  return Math.ceil((2 * wellStrength(depthEv, widthNm)) / Math.PI);
}

function solveZ(j: number, z0: number): number {
  const even = j % 2 === 0;
  const f = (z: number) => (even ? z * Math.tan(z) : -z / Math.tan(z)) - Math.sqrt(Math.max(0, z0 * z0 - z * z));
  let lo = (j * Math.PI) / 2 + 1e-12;
  let hi = Math.min(z0, ((j + 1) * Math.PI) / 2 - 1e-12);
  for (let step = 0; step < 200; step++) {
    const mid = (lo + hi) / 2;
    if (f(mid) < 0) lo = mid;
    else hi = mid;
  }
  return (lo + hi) / 2;
}

/** All bound states of a finite well of depth V0 eV and width L nm, lowest first. */
export function wellStates(depthEv: number, widthNm: number): WellState[] {
  const z0 = wellStrength(depthEv, widthNm);
  const a = widthNm / 2;
  const count = boundStateCount(depthEv, widthNm);
  const states: WellState[] = [];
  for (let j = 0; j < count; j++) {
    const z = solveZ(j, z0);
    const k = z / a;
    const kappa = Math.sqrt(Math.max(0, z0 * z0 - z * z)) / a;
    const energyEv = depthEv * (z / z0) ** 2;
    const even = j % 2 === 0;
    const c2 = even ? Math.cos(z) ** 2 : Math.sin(z) ** 2;
    const inside = a + (even ? 1 : -1) * (Math.sin(2 * z) / (2 * k));
    const outsideWeight = c2 / kappa;
    states.push({ n: j + 1, parity: even ? 'even' : 'odd', energyEv, k, kappa, depthNm: 1 / kappa, outside: outsideWeight / (inside + outsideWeight) });
  }
  return states;
}

/** Normalised wave function of a finite-well state, 1/sqrt(nm); x in nm measured from the centre of the well. */
export function wellWavefunction(state: WellState, widthNm: number, xNm: number): number {
  const a = widthNm / 2;
  const even = state.parity === 'even';
  const edge = even ? Math.cos(state.k * a) : Math.sin(state.k * a);
  const inside = a + (even ? 1 : -1) * (Math.sin(2 * state.k * a) / (2 * state.k));
  const norm = 1 / Math.sqrt(inside + edge * edge / state.kappa);
  const ax = Math.abs(xNm);
  if (ax <= a) return norm * (even ? Math.cos(state.k * xNm) : Math.sin(state.k * xNm));
  const tail = norm * edge * Math.exp(-state.kappa * (ax - a));
  return even || xNm > 0 ? tail : -tail;
}

/** Decay constant 1/nm inside a barrier of height V0 for an electron of energy E (eV, E < V0). */
export function decayConstant(energyEv: number, barrierEv: number): number {
  return wavenumber(barrierEv - energyEv);
}

/** Exact transmission probability of a rectangular barrier (energy E eV, height V0 eV, width a nm), any E > 0. */
export function transmission(energyEv: number, barrierEv: number, widthNm: number): number {
  if (energyEv < barrierEv) {
    const kappa = decayConstant(energyEv, barrierEv);
    const s = Math.sinh(kappa * widthNm);
    return 1 / (1 + (barrierEv * barrierEv * s * s) / (4 * energyEv * (barrierEv - energyEv)));
  }
  if (energyEv === barrierEv) {
    const a = widthNm * NM;
    return 1 / (1 + (ELECTRON_MASS * barrierEv * ELEMENTARY_CHARGE * a * a) / (2 * HBAR * HBAR));
  }
  const q = wavenumber(energyEv - barrierEv);
  const s = Math.sin(q * widthNm);
  return 1 / (1 + (barrierEv * barrierEv * s * s) / (4 * energyEv * (energyEv - barrierEv)));
}

/** Thick-barrier estimate of the transmission for E < V0: 16 E (V0 - E) / V0^2 * exp(-2 kappa a). */
export function transmissionApprox(energyEv: number, barrierEv: number, widthNm: number): number {
  const kappa = decayConstant(energyEv, barrierEv);
  return ((16 * energyEv * (barrierEv - energyEv)) / (barrierEv * barrierEv)) * Math.exp(-2 * kappa * widthNm);
}

/** Factor by which the tunnelling current changes when the barrier width grows by deltaNm: exp(-2 kappa deltaNm) (STM estimate). */
export function currentFactor(energyEv: number, barrierEv: number, deltaNm: number): number {
  return Math.exp(-2 * decayConstant(energyEv, barrierEv) * deltaNm);
}

interface Cx {
  re: number;
  im: number;
}
const cx = (re: number, im = 0): Cx => ({ re, im });
const add = (a: Cx, b: Cx): Cx => cx(a.re + b.re, a.im + b.im);
const sub = (a: Cx, b: Cx): Cx => cx(a.re - b.re, a.im - b.im);
const mul = (a: Cx, b: Cx): Cx => cx(a.re * b.re - a.im * b.im, a.re * b.im + a.im * b.re);
const div = (a: Cx, b: Cx): Cx => {
  const d = b.re * b.re + b.im * b.im;
  return cx((a.re * b.re + a.im * b.im) / d, (a.im * b.re - a.re * b.im) / d);
};
const expi = (phase: number): Cx => cx(Math.cos(phase), Math.sin(phase));
const cosC = (z: Cx): Cx => cx(Math.cos(z.re) * Math.cosh(z.im), -Math.sin(z.re) * Math.sinh(z.im));
const sinC = (z: Cx): Cx => cx(Math.sin(z.re) * Math.cosh(z.im), Math.cos(z.re) * Math.sinh(z.im));
const expC = (z: Cx): Cx => {
  const m = Math.exp(z.re);
  return cx(m * Math.cos(z.im), m * Math.sin(z.im));
};

/**
 * Stationary scattering state for an electron coming from the left (amplitude 1) on a rectangular barrier that fills 0 < x < a
 * (x in nm). Returns the complex wave function psi(x); |psi|^2 is the probability density relative to the incident beam. Together with
 * the time factor exp(-i E t / hbar) it is a wave travelling to the right.
 */
export function barrierWave(energyEv: number, barrierEv: number, widthNm: number): (xNm: number) => { re: number; im: number } {
  const k = wavenumber(energyEv);
  // q: wavenumber inside the barrier; imaginary (i kappa) when E < V0. At E = V0 a tiny real q avoids dividing by zero.
  const q: Cx = energyEv < barrierEv ? cx(0, decayConstant(energyEv, barrierEv)) : cx(Math.max(wavenumber(energyEv - barrierEv), k * 1e-6));
  const qa = mul(q, cx(widthNm));
  const den = sub(mul(cx(2 * k), mul(q, cosC(qa))), mul(cx(0, 1), mul(add(cx(k * k), mul(q, q)), sinC(qa))));
  // t: transmitted amplitude (psi = t exp(i k x) for x > a); r: reflected amplitude.
  const t = div(mul(mul(cx(2 * k), q), expi(-k * widthNm)), den);
  const r = div(mul(cx(0, 1), mul(sub(mul(q, q), cx(k * k)), sinC(qa))), den);
  const ratio = div(cx(k), q);
  const f = mul(cx(0.5), add(add(cx(1), r), mul(ratio, sub(cx(1), r))));
  const g = mul(cx(0.5), sub(add(cx(1), r), mul(ratio, sub(cx(1), r))));
  return (x: number) => {
    if (x < 0) return add(expi(k * x), mul(r, expi(-k * x)));
    if (x <= widthNm) return add(mul(f, expC(mul(cx(0, 1), mul(q, cx(x))))), mul(g, expC(mul(cx(0, -1), mul(q, cx(x))))));
    return mul(t, expi(k * x));
  };
}

/** Reflection probability: 1 - T. */
export function reflection(energyEv: number, barrierEv: number, widthNm: number): number {
  return 1 - transmission(energyEv, barrierEv, widthNm);
}
