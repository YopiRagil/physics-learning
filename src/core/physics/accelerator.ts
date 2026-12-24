// Particle accelerators and detectors. Energies in GeV, momenta in GeV/c, fields in T, lengths in m unless noted.
// Sources and simplifications: docs/specs/2026-12-24-accelerator-design.md.
import { ELECTRON_MASS, ELEMENTARY_CHARGE, MUON_MASS, PROTON_MASS, SPEED_OF_LIGHT, VACUUM_PERMITTIVITY } from './constants';

const GEV = 1e9 * ELEMENTARY_CHARGE; // J
const restEnergy = (kg: number) => (kg * SPEED_OF_LIGHT ** 2) / GEV;
export const REST = { proton: restEnergy(PROTON_MASS), electron: restEnergy(ELECTRON_MASS), muon: restEnergy(MUON_MASS) };
export const joules = (gev: number) => gev * GEV;

/** Large Hadron Collider design values (CERN design report). */
export const LHC = { radius: 2804, circumference: 26659, injection: 450, turnsPerSecond: 11245 };

// ---- Rings ----

/** Momentum p = q B r of a particle with one elementary charge, GeV/c. */
export const bentMomentum = (field: number, radius: number) => (field * radius * SPEED_OF_LIGHT) / 1e9;
export const fieldFor = (momentum: number, radius: number) => (momentum * 1e9) / (radius * SPEED_OF_LIGHT);
export const totalEnergy = (momentum: number, rest: number) => Math.hypot(momentum, rest);
export const speedShare = (momentum: number, rest: number) => momentum / totalEnergy(momentum, rest);
/** 1 - v/c, written so that it stays exact when v is almost c. */
export const speedGap = (momentum: number, rest: number) => {
  const energy = totalEnergy(momentum, rest);
  return rest ** 2 / (energy * (energy + momentum));
};

/** Filling the LHC tunnel: final energy, turns and minutes for this push per turn (MeV) and strongest field. */
export function ramp(kick: number, field: number) {
  const final = bentMomentum(field, LHC.radius); // the rest energy is negligible here
  const turns = ((final - LHC.injection) * 1000) / kick;
  return { final, turns, minutes: turns / LHC.turnsPerSecond / 60 };
}

/** Energy available for new particles when two equal beams meet head-on, or when one beam hits a proton at rest. */
export const colliderEnergy = (beam: number) => 2 * beam;
export const fixedTargetEnergy = (beam: number, rest = REST.proton) => Math.sqrt(2 * rest * beam + 2 * rest ** 2);
/** Beam energy a fixed-target machine needs for the available energy w. */
export const beamForFixedTarget = (w: number, rest = REST.proton) => (w ** 2 - 2 * rest ** 2) / (2 * rest);

/** Energy radiated in one turn: e^2 beta^3 gamma^4 / (3 epsilon0 r), GeV. */
export function lossPerTurn(energy: number, rest: number, radius: number): number {
  const gamma = energy / rest;
  const beta = Math.sqrt(1 - 1 / gamma ** 2);
  return (ELEMENTARY_CHARGE ** 2 * beta ** 3 * gamma ** 4) / (3 * VACUUM_PERMITTIVITY * radius) / GEV;
}

// ---- Tracks ----

/** Outer radius of the drawn tracker, m (like CMS). */
export const TRACKER = 1.1;
/** Depth of the arc below its chord of length `chord`, m. */
export const sagitta = (momentum: number, field: number, chord = TRACKER) => (bentMomentum(field, 1) * chord ** 2) / (8 * momentum);
export const relativeError = (momentum: number, field: number, error: number) => error / sagitta(momentum, field);
/** Width (one standard deviation) of a two-muon mass peak at m, for two muons of about m/2 each: both errors combined. */
export const massWidth = (mass: number, field: number, error: number) => (mass * relativeError(mass / 2, field, error)) / Math.SQRT2;
export const cherenkovAngle = (index: number, beta: number) => (Math.acos(1 / (index * beta)) * 180) / Math.PI;
export const cherenkovThreshold = (index: number, rest: number) => rest / Math.sqrt(index ** 2 - 1);

/** Repeatable random numbers 0..1. */
export function randomFrom(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Upsilon states: mass (GeV, PDG) and the share of the drawn pairs (an example, not data). */
export const UPSILON = [{ mass: 9.4604, share: 0.3 }, { mass: 10.0234, share: 0.12 }, { mass: 10.3551, share: 0.09 }];
export const WINDOW = { from: 8.5, to: 11.5, bins: 60 };

export interface Muon {
  momentum: number;
  direction: number; // rad
  charge: 1 | -1;
}
export interface Pair {
  muons: [Muon, Muon];
  /** Random measuring errors in units of the point error. */
  noise: [number, number];
}

/** Two muons from a parent of this mass that moves with `speed` across the beam; everything lies in the plane across the beam. */
function decay(mass: number, momentum: number, heading: number, turn: number): [Muon, Muon] {
  const energy = Math.hypot(mass, momentum);
  const half = Math.sqrt((mass / 2) ** 2 - REST.muon ** 2);
  const muon = (sign: 1 | -1): Muon => {
    const along = (energy / mass) * sign * half * Math.cos(turn) + (momentum / mass) * (mass / 2);
    const across = sign * half * Math.sin(turn);
    return { momentum: Math.hypot(along, across), direction: heading + Math.atan2(across, along), charge: sign };
  };
  return [muon(1), muon(-1)];
}

export function pairs(count: number): Pair[] {
  const next = randomFrom(20261224);
  const normal = () => Math.sqrt(-2 * Math.log(1 - next())) * Math.cos(2 * Math.PI * next());
  return Array.from({ length: count }, () => {
    const pick = next();
    let sum = 0;
    const state = UPSILON.find((s) => (sum += s.share) > pick);
    const spread = next();
    const mass = state ? state.mass : WINDOW.from - 1 + spread * (WINDOW.to - WINDOW.from + 2);
    return { muons: decay(mass, 8 * next(), 2 * Math.PI * next(), Math.PI * next()), noise: [normal(), normal()] };
  });
}

/** Mass worked out from the two measured tracks, or null when an error turned the bend of a track around. */
export function measuredMass(pair: Pair, field: number, error: number): number | null {
  const seen = pair.muons.map((m, k) => m.momentum / (1 + pair.noise[k] * relativeError(m.momentum, field, error)));
  if (seen.some((p) => p <= 0)) return null;
  const [a, b] = seen.map((p) => totalEnergy(p, REST.muon));
  const angle = pair.muons[0].direction - pair.muons[1].direction;
  return Math.sqrt(2 * REST.muon ** 2 + 2 * (a * b - seen[0] * seen[1] * Math.cos(angle)));
}

// ---- One collision seen by the layers of a detector ----

export type Kind = 'electron' | 'photon' | 'charged' | 'neutral' | 'muon';
export interface Track {
  kind: Kind;
  direction: number;
  /** Bend: rad per unit radius of the whole detector, 0 for neutral particles. */
  bend: number;
  /** Slope along the beam. */
  slope: number;
}
const KINDS: [Kind, number][] = [['charged', 0.5], ['photon', 0.7], ['neutral', 0.82], ['electron', 0.91], ['muon', 1]];
/** Drawn example number `index`; the shares are chosen for the picture. */
export function collision(index: number): Track[] {
  const next = randomFrom(977 * index);
  const count = 9 + Math.floor(next() * 8);
  const start = next();
  return Array.from({ length: count }, (_, k) => {
    const pick = next();
    const kind = KINDS.find(([, limit]) => pick < limit)![0];
    const charged = kind !== 'photon' && kind !== 'neutral';
    const bend = (0.25 + 0.75 * next()) * (next() < 0.5 ? -1 : 1);
    return { kind, direction: 2 * Math.PI * (start + (k + 0.6 * next()) / count), bend: charged ? bend * (kind === 'muon' ? 0.5 : 1) : 0, slope: next() - 0.5 };
  });
}
