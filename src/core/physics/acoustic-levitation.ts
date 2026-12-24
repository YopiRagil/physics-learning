// Acoustic levitation in air: standing wave, Gor'kov force on a small sphere, and two phased emitter boards. SI units.
// See docs/specs/2026-12-24-acoustic-levitation-design.md.
import { STANDARD_GRAVITY as GRAVITY } from './constants';

export const AIR = { density: 1.204, speed: 343 }; // 20 °C
export const REFERENCE_PRESSURE = 20e-6; // Pa, rms

export interface Material {
  name: string;
  density: number; // kg/m³
  /** Compressibility relative to air. */
  soft: number;
}
const airStiffness = AIR.density * AIR.speed ** 2;
export const MATERIALS: Record<string, Material> = {
  foam: { name: 'Styrofoam', density: 30, soft: 0.02 },
  water: { name: 'Air', density: 1000, soft: airStiffness / 2.2e9 },
  aluminium: { name: 'Aluminium', density: 2700, soft: airStiffness / 76e9 },
  steel: { name: 'Baja', density: 7850, soft: airStiffness / 160e9 },
};

export const wavelength = (frequency: number) => AIR.speed / frequency;
export const waveNumber = (frequency: number) => (2 * Math.PI) / wavelength(frequency);
/** Peak pressure for a sound pressure level, and back. */
export const peakPressure = (level: number) => Math.SQRT2 * REFERENCE_PRESSURE * 10 ** (level / 20);
export const levelOf = (peak: number) => 20 * Math.log10(peak / Math.SQRT2 / REFERENCE_PRESSURE);

/** Acoustic contrast factor: positive means pushed to the pressure nodes. */
export const contrast = ({ density, soft }: Material) => {
  const r = density / AIR.density;
  return ((5 * r - 2) / (2 * r + 1) - soft) / 3;
};
/** Largest upward force divided by the weight; the radius cancels. */
export const holdRatio = (m: Material, frequency: number, peak: number) => (3 * contrast(m) * waveNumber(frequency) * peak ** 2) / (4 * AIR.density * AIR.speed ** 2) / (m.density * GRAVITY);
/** Least level that still holds the sphere. */
export const leastLevel = (m: Material, frequency: number) => levelOf(1 / Math.sqrt(holdRatio(m, frequency, 1)));
/** How far below the node the sphere rests, m; null when it falls. */
export const sag = (ratio: number, frequency: number) => (ratio >= 1 ? Math.asin(1 / ratio) / (2 * waveNumber(frequency)) : null);

// --- one emitter and a reflector ---
const LOSS = 0.15; // example: how much of the sound is lost in a round trip
/** Pressure amplitude relative to the best gap: 1 when the gap is a whole number of half waves. */
export const tuning = (frequency: number, gap: number) => LOSS / Math.hypot(Math.sin(waveNumber(frequency) * gap), LOSS);
/** Heights of the pressure nodes above the emitter; the reflector is always a pressure antinode. */
export function nodes(frequency: number, gap: number): number[] {
  const half = wavelength(frequency) / 2;
  const list: number[] = [];
  for (let y = gap - half / 2; y > 0; y -= half) list.push(y);
  return list.reverse();
}

/** Height of a released sphere relative to the node after `time` seconds; `floor` is the lowest place it can reach. */
export function released(ratio: number, frequency: number, start: number, time: number, floor: number, damping = 120): number {
  const k = waveNumber(frequency);
  const n = Math.max(1, Math.ceil(time / 5e-5));
  const dt = time / n;
  let [y, u] = [start, 0];
  for (let i = 0; i < n; i += 1) {
    u += (-GRAVITY - GRAVITY * ratio * Math.sin(2 * k * y) - damping * u) * dt;
    y += u * dt;
    if (y <= floor) return floor;
  }
  return y;
}

// --- two boards of small emitters facing each other ---
export const BOARD = { frequency: 40e3, pitch: 10e-3, half: 40e-3, strength: 1 }; // strength: Pa m at full power
export type Point = readonly [number, number, number];
export interface Emitter {
  at: Point;
  top: boolean;
  /** Phase, rad. */
  phase: number;
}
export const distance = (a: Point, b: Point) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);

/** Phases that make all waves arrive together at `focus`, the top board half a period late, so a pressure node forms there. */
export function boards(side: number, focus: Point): Emitter[] {
  const k = waveNumber(BOARD.frequency);
  const list: Emitter[] = [];
  for (const top of [false, true]) for (let i = 0; i < side; i += 1) for (let j = 0; j < side; j += 1) {
    const at: Point = [(i - (side - 1) / 2) * BOARD.pitch, top ? BOARD.half : -BOARD.half, (j - (side - 1) / 2) * BOARD.pitch];
    list.push({ at, top, phase: k * distance(at, focus) + (top ? Math.PI : 0) });
  }
  return list;
}

/** Complex pressure [re, im] and its gradient at a point; every emitter sends a spherical wave. */
function field(list: Emitter[], p: Point, strength: number) {
  const k = waveNumber(BOARD.frequency);
  const out = { re: 0, im: 0, grad: [[0, 0], [0, 0], [0, 0]] };
  for (const { at, phase } of list) {
    const d = distance(p, at);
    const [c, s] = [Math.cos(phase - k * d) * (strength / d), Math.sin(phase - k * d) * (strength / d)];
    out.re += c;
    out.im += s;
    for (let n = 0; n < 3; n += 1) {
      const u = (p[n] - at[n]) / d;
      out.grad[n][0] += u * (-c / d + k * s);
      out.grad[n][1] += u * (-s / d - k * c);
    }
  }
  return out;
}
/** Peak pressure at a point, Pa. */
export const pressureAt = (list: Emitter[], p: Point, strength: number) => {
  let [re, im] = [0, 0];
  const k = waveNumber(BOARD.frequency);
  for (const { at, phase } of list) {
    const d = distance(p, at);
    re += Math.cos(phase - k * d) / d;
    im += Math.sin(phase - k * d) / d;
  }
  return strength * Math.hypot(re, im);
};

/** Gor'kov potential per volume of the sphere, J/m³. */
export function potential(list: Emitter[], p: Point, strength: number, m: Material): number {
  const f = field(list, p, strength);
  const r = m.density / AIR.density;
  const omega = 2 * Math.PI * BOARD.frequency;
  const pressure2 = (f.re ** 2 + f.im ** 2) / 2;
  const speed2 = f.grad.reduce((sum, [a, b]) => sum + a * a + b * b, 0) / 2 / (omega * AIR.density) ** 2;
  return ((1 - m.soft) * pressure2) / (2 * AIR.density * AIR.speed ** 2) - (((3 * (r - 1)) / (2 * r + 1)) * AIR.density * speed2) / 2;
}

/** Largest upward force just below the focus divided by the weight of a foam bead. */
export function boardHold(side: number, focus: Point, strength: number, m = MATERIALS.foam): number {
  const list = boards(side, focus);
  const step = 0.1e-3;
  let best = 0;
  for (let y = 0; y <= 2.2e-3; y += 0.2e-3) {
    const u = (dy: number) => potential(list, [focus[0], focus[1] - y + dy, focus[2]], strength, m);
    best = Math.max(best, -(u(step) - u(-step)) / (2 * step));
  }
  return best / (m.density * GRAVITY);
}
