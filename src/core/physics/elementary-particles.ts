/** Elementary particles: quarks in baryons, pair production, and invariant mass. Energies in GeV, c = 1. */

export const QUARKS: Record<string, { name: string; charge: number; mass: number }> = {
  u: { name: 'up', charge: 2, mass: 2.2 },
  d: { name: 'down', charge: -1, mass: 4.7 },
  s: { name: 'strange', charge: -1, mass: 95 },
}; // charge in thirds of e, mass in MeV (approximate)

/** Lightest baryon for each mixture; mass in MeV. */
const BARYONS: Record<string, { name: string; mass: number; lives: string }> = {
  uuu: { name: 'Delta⁺⁺', mass: 1232, lives: 'sekitar 10⁻²³ s' },
  duu: { name: 'Proton', mass: 938.272, lives: 'stabil' },
  ddu: { name: 'Neutron', mass: 939.565, lives: '878 s bila bebas' },
  ddd: { name: 'Delta⁻', mass: 1232, lives: 'sekitar 10⁻²³ s' },
  suu: { name: 'Sigma⁺', mass: 1189.37, lives: '8,0 × 10⁻¹¹ s' },
  dsu: { name: 'Lambda', mass: 1115.683, lives: '2,6 × 10⁻¹⁰ s' },
  dds: { name: 'Sigma⁻', mass: 1197.45, lives: '1,5 × 10⁻¹⁰ s' },
  ssu: { name: 'Xi⁰', mass: 1314.86, lives: '2,9 × 10⁻¹⁰ s' },
  dss: { name: 'Xi⁻', mass: 1321.71, lives: '1,6 × 10⁻¹⁰ s' },
  sss: { name: 'Omega⁻', mass: 1672.45, lives: '0,8 × 10⁻¹⁰ s' },
};

export function baryon(quarks: string[]) {
  const found = BARYONS[[...quarks].sort().join('')];
  return { ...found, charge: quarks.reduce((sum, id) => sum + QUARKS[id].charge, 0) / 3, parts: quarks.reduce((sum, id) => sum + QUARKS[id].mass, 0) };
}

const ELECTRON = 0.000510999;
export const PAIRS: Record<string, { name: string; one: string; mass: number }> = {
  muon: { name: 'Muon dan antimuon', one: 'muon', mass: 0.1056584 },
  proton: { name: 'Proton dan antiproton', one: 'proton', mass: 0.938272 },
  tau: { name: 'Tau dan antitau', one: 'tau', mass: 1.7769 },
  w: { name: 'W⁺ dan W⁻', one: 'W', mass: 80.3692 },
};

/** Electron and positron meet head-on with a beam energy given as a multiple of the mass that is to be made. */
export function makePair(kind: string, times: number) {
  const mass = PAIRS[kind].mass;
  const beam = mass * times;
  return {
    beam,
    total: 2 * beam,
    enough: times >= 1,
    speed: times > 1 ? Math.sqrt(1 - 1 / times ** 2) : 0,
    kinetic: Math.max(0, beam - mass),
    still: ((2 * beam) ** 2 - 2 * ELECTRON ** 2) / (2 * ELECTRON), // beam energy needed if the electron stands still
  };
}

export const PARENTS: Record<string, { name: string; mass: number; width: number; into: string; signal: number }> = {
  jpsi: { name: 'J/ψ', mass: 3.0969, width: 0, into: 'dua muon', signal: 0.6 },
  z: { name: 'Z', mass: 91.188, width: 2.4955, into: 'dua muon', signal: 0.7 },
  higgs: { name: 'Higgs', mass: 125.11, width: 0, into: 'dua foton', signal: 0.12 },
}; // `signal` is an example share of the events in the graph

/** Two light particles from a parent of a mass and momentum; `turn` is the decay angle in the frame of the parent. */
export function decay(mass: number, momentum: number, turn: number) {
  const gamma = Math.hypot(1, momentum / mass);
  const push = momentum / mass; // gamma times beta
  const half = mass / 2;
  const one = { e: half * (gamma + push * Math.cos(turn)), x: half * (push + gamma * Math.cos(turn)), y: half * Math.sin(turn) };
  const two = { e: half * (gamma - push * Math.cos(turn)), x: half * (push - gamma * Math.cos(turn)), y: -half * Math.sin(turn) };
  return { one, two, angle: Math.acos(Math.max(-1, Math.min(1, (one.x * two.x + one.y * two.y) / (one.e * two.e)))) };
}

export const invariantMass = (e1: number, e2: number, angle: number) => Math.sqrt(2 * e1 * e2 * (1 - Math.cos(angle)));
