// Seeing and moving atoms: a round tip touching a surface of round atoms, the tunnelling current and height control of an STM,
// the forces, frequency shift and light lever of an AFM, and an atom dragged by a tip. SI units.
// Sources and the list of example values: docs/specs/2026-12-28-atom-microscope-design.md.
import { ELECTRON_MASS, ELEMENTARY_CHARGE, PLANCK_CONSTANT } from './constants';

const HBAR = PLANCK_CONSTANT / (2 * Math.PI);
const NM = 1e-9;
export const MEV = ELEMENTARY_CHARGE / 1000;

// --- Dasar: feeling the surface -------------------------------------------------------------------------------------------------

/** Distance between neighbouring atoms (example, close to copper) and radius of an atom that touches its neighbours, m. */
export const SPACING = 0.25 * NM;
export const ATOM_RADIUS = SPACING / 2;
/** Height of the next layer of balls in the hollows of a square layer, m. */
export const LAYER = SPACING / Math.SQRT2;
/** Smallest height difference that the example instrument can tell from its noise, m. */
export const NOISE = 0.01 * NM;

export type Surface = 'flat' | 'extra' | 'hole' | 'step';
/** Atom centres in units of the spacing: x to the right, z toward the viewer, and the layer (0 = top layer of the flat surface). */
export type Site = [x: number, z: number, layer: number];
export const HALF = 3; // the patch has 7 x 7 atoms

export function atoms(surface: Surface): Site[] {
  const list: Site[] = [];
  for (let i = -HALF; i <= HALF; i += 1) for (let j = -HALF; j <= HALF; j += 1) if (surface !== 'hole' || i || j) list.push([i, j, 0]);
  if (surface === 'hole') for (const x of [-0.5, 0.5]) for (const z of [-0.5, 0.5]) list.push([x, z, -1]);
  if (surface === 'extra') list.push([0.5, 0.5, 1]);
  if (surface === 'step') for (let i = 0.5; i < HALF; i += 1) for (let j = 0.5 - HALF; j < HALF; j += 1) list.push([i, j, 1]);
  return list;
}

/** Height of the lowest point of a ball-shaped tip (radius m) resting on the atoms, m above the tops of the flat layer. x and z in spacings. */
export function touchHeight(list: Site[], x: number, z: number, tip: number): number {
  const reach = (ATOM_RADIUS + tip) ** 2;
  let top = -Infinity;
  for (const [ax, az, layer] of list) {
    const flat = ((ax - x) ** 2 + (az - z) ** 2) * SPACING ** 2;
    if (flat < reach) top = Math.max(top, layer * LAYER + Math.sqrt(reach - flat));
  }
  return top - tip - ATOM_RADIUS;
}

/** How deep the same tip sinks between four atoms of the flat layer, m. */
export const ripple = (tip: number) => ATOM_RADIUS + tip - Math.sqrt((ATOM_RADIUS + tip) ** 2 - SPACING ** 2 / 2);

// --- Menengah: tunnelling current -----------------------------------------------------------------------------------------------

/** Conductance quantum 2e²/h, S. Used as the example prefactor: about the conductance of a contact of one atom. */
export const CONDUCTANCE = (2 * ELEMENTARY_CHARGE ** 2) / PLANCK_CONSTANT;
/** Decay constant of the electron wave in the gap, 1/m; work function in eV. */
export const decay = (work: number) => Math.sqrt(2 * ELECTRON_MASS * work * ELEMENTARY_CHARGE) / HBAR;
/** Tunnelling current, A. Gap in m counted from contact. Only for voltages well below the work function. */
export const current = (voltage: number, gap: number, work: number) => CONDUCTANCE * voltage * Math.exp(-2 * decay(work) * gap);
/** Gap that gives this current, m. */
export const gapFor = (amps: number, voltage: number, work: number) => Math.log((CONDUCTANCE * voltage) / amps) / (2 * decay(work));

/** Example STM line: 2 nm long, work function eV, voltage V, wanted current A, time between two corrections s,
 *  and the largest false reading caused by noise and vibration, m. */
export const LINE = { length: 2 * NM, work: 4.5, voltage: 0.1, wanted: 1e-10, sample: 1e-4, ripple: 0.02 * NM, step: LAYER, edge: 0.05 * NM, shake: 0.005 * NM };
export const WANTED_GAP = gapFor(LINE.wanted, LINE.voltage, LINE.work);

/** Height of the surface felt by the STM along the line, m: atoms as a small wave plus a step of one layer in the middle. */
export function lineHeight(x: number, step = LINE.step): number {
  return LINE.ripple * 0.5 * (1 + Math.cos((2 * Math.PI * x) / SPACING)) + (step / 2) * (1 + Math.tanh((x - LINE.length / 2) / LINE.edge));
}

export interface Track {
  /** Position, tip height and gap at every correction, m. */
  x: number[];
  z: number[];
  gap: number[];
  /** Index at which the tip hit the surface, or -1. */
  crash: number;
  /** Root mean square difference between the recorded and the ideal height, m. */
  error: number;
}

/**
 * Constant-current mode. The controller reads ln(I) one sample late and moves the tip by `gain` times the height error it finds:
 * z[n+1] = z[n] + gain (wanted gap - gap[n-1]). Stable for gain < 1, without overshoot up to 0.25. The reading carries a small
 * repeatable false signal, so a high gain also amplifies that.
 */
export function followSurface(gain: number, speed: number): Track {
  const count = Math.round(LINE.length / speed / LINE.sample);
  const track: Track = { x: [], z: [], gap: [], crash: -1, error: 0 };
  let z = lineHeight(0) + WANTED_GAP;
  let late = WANTED_GAP;
  let sum = 0;
  for (let n = 0; n <= count; n += 1) {
    const x = (LINE.length * n) / count;
    const gap = z - lineHeight(x);
    track.x.push(x);
    track.z.push(z);
    track.gap.push(gap);
    sum += (gap - WANTED_GAP) ** 2;
    if (gap <= 0) { track.crash = n; break; }
    z += gain * (WANTED_GAP - late);
    const chance = Math.sin(n * 12.9898 + 3.1) * 43758.5453;
    late = gap + LINE.shake * (2 * (chance - Math.floor(chance)) - 1);
  }
  track.error = Math.sqrt(sum / track.x.length);
  return track;
}

// --- Lanjut: atomic force microscope --------------------------------------------------------------------------------------------

/** Tip and sample (examples): Hamaker constant J, contact distance m, reduced modulus Pa. */
export const TOUCH = { hamaker: 1e-19, contact: 0.165 * NM, modulus: 1e11 };

/** Force on the tip, N, positive = pushed away: van der Waals for a ball above a plane, DMT contact below the contact distance. */
export function tipForce(gap: number, radius: number): number {
  const { hamaker, contact, modulus } = TOUCH;
  if (gap > contact) return (-hamaker * radius) / (6 * gap * gap);
  return (-hamaker * radius) / (6 * contact * contact) + (4 / 3) * modulus * Math.sqrt(radius) * (contact - gap) ** 1.5;
}

/** Steepest pull of the van der Waals force, N/m. A softer lever jumps to the surface. */
export const steepest = (radius: number) => (TOUCH.hamaker * radius) / (3 * TOUCH.contact ** 3);
/** Gap at which a lever of stiffness k jumps, m; null when it never does. */
export function jumpGap(stiffness: number, radius: number): number | null {
  return stiffness >= steepest(radius) ? null : Math.cbrt((TOUCH.hamaker * radius) / (3 * stiffness));
}

export interface Approach {
  /** Height of the lever's fixed end above contact-free zero, m; going down first, then up. */
  base: number[];
  gap: number[];
  force: number[];
  /** Index of the first point of the way back. */
  turn: number;
  /** Base heights of the jump to the surface and of the release, m, or null. */
  jumpIn: number | null;
  jumpOff: number | null;
}

/** Lever pushed down until it presses as hard as the largest pull, then lifted. Balance k (base - gap) + F(gap) = 0 on the branch it is on. */
export function approach(stiffness: number, radius: number): Approach {
  const pull = (TOUCH.hamaker * radius) / (6 * TOUCH.contact ** 2);
  const baseAt = (gap: number) => gap - tipForce(gap, radius) / stiffness;
  const press = ((2 * pull) / ((4 / 3) * TOUCH.modulus * Math.sqrt(radius))) ** (2 / 3);
  const low = baseAt(TOUCH.contact - press);
  const release = baseAt(TOUCH.contact);
  const inAt = jumpGap(stiffness, radius);
  const jumpIn = inAt === null ? null : baseAt(inAt);
  const high = Math.max(release, jumpIn ?? 0) + Math.max(0.6 * NM, 0.25 * (release - low));
  const solve = (base: number, near: number, far: number) => { // baseAt rises with the gap inside a branch
    let [a, b] = [near, far];
    for (let i = 0; i < 60; i += 1) { const mid = (a + b) / 2; if (baseAt(mid) < base) a = mid; else b = mid; }
    return (a + b) / 2;
  };
  const near = (base: number) => solve(base, TOUCH.contact - 1.01 * press, TOUCH.contact);
  const far = (base: number) => solve(base, inAt ?? TOUCH.contact, high + pull / stiffness);
  const result: Approach = { base: [], gap: [], force: [], turn: 0, jumpIn, jumpOff: inAt === null ? null : release };
  const count = 160;
  const add = (base: number, gap: number) => { result.base.push(base); result.gap.push(gap); result.force.push(tipForce(gap, radius)); };
  for (let i = 0; i <= count; i += 1) {
    const base = high + ((low - high) * i) / count;
    add(base, base > (jumpIn ?? release) ? far(base) : near(base));
  }
  result.turn = result.base.length;
  for (let i = 1; i <= count; i += 1) {
    const base = low + ((high - low) * i) / count;
    add(base, base <= release ? near(base) : far(base));
  }
  return result;
}

/** Lever that vibrates (example, quartz sensor): free frequency Hz; distance at which the pair force is zero, m. */
export const SENSOR = { frequency: 25000, zero: 0.235 * NM };
/** Lennard-Jones force between the last tip atom and a surface atom, N; bond energy J. */
export function pairForce(gap: number, bond: number): number {
  const s = SENSOR.zero / gap;
  return ((-12 * bond) / SENSOR.zero) * (s ** 7 - s ** 13);
}
/** dF/dz of that force, N/m; positive on the pulling side. */
export function pairGradient(gap: number, bond: number): number {
  const s = SENSOR.zero / gap;
  return ((12 * bond) / SENSOR.zero ** 2) * (7 * s ** 8 - 13 * s ** 14);
}
/** Frequency shift for a small swing, Hz. */
export const frequencyShift = (gradient: number, stiffness: number) => (-SENSOR.frequency / (2 * stiffness)) * gradient;

/** Light lever: slope of the free end of an end-loaded lever, rad, and shift of the reflected spot, m. */
export const endSlope = (deflection: number, length: number) => (3 * deflection) / (2 * length);
export const spotShift = (deflection: number, length: number, distance: number) => 2 * endSlope(deflection, length) * distance;

/** Dragging an atom (model): distance between resting places m, width of the well made by the tip m, sites travelled by the tip. */
export const DRAG = { spacing: 0.256 * NM, width: 0.15 * NM, sites: 4 };
/** Largest force of the surface against sliding and of the tip along the surface, N; depths in J. */
export const holdForce = (barrier: number) => (Math.PI * barrier) / DRAG.spacing;
export const dragForce = (well: number) => (well / DRAG.width) * Math.exp(-0.5);
/** Energy of the atom at x with the tip at `tip`, J; zero at a resting place without a tip. */
export function atomEnergy(x: number, tip: number, barrier: number, well: number): number {
  return (barrier / 2) * (1 - Math.cos((2 * Math.PI * x) / DRAG.spacing)) - well * Math.exp(-((x - tip) ** 2) / (2 * DRAG.width ** 2));
}

/** The atom slides downhill to the nearest valley for every tip position (cold and strongly damped); the tip then lets go. */
export function dragAtom(barrier: number, well: number): { tip: number[]; atom: number[]; end: number } {
  const [tip, atom]: number[][] = [[], []];
  let x = 0;
  const slope = (at: number, t: number, w: number) => (atomEnergy(at + 1e-14, t, barrier, w) - atomEnergy(at - 1e-14, t, barrier, w)) / 2e-14;
  const stiff = (barrier / 2) * ((2 * Math.PI) / DRAG.spacing) ** 2 + well / DRAG.width ** 2;
  const relax = (t: number, w: number) => { for (let i = 0; i < 400; i += 1) { const move = slope(x, t, w) / stiff; x -= move; if (Math.abs(move) < 1e-16) break; } };
  const count = 160;
  for (let i = 0; i <= count; i += 1) {
    const t = (DRAG.sites * DRAG.spacing * i) / count;
    relax(t, well);
    tip.push(t);
    atom.push(x);
  }
  relax(DRAG.sites * DRAG.spacing, 0);
  return { tip, atom, end: Math.round(x / DRAG.spacing) };
}
