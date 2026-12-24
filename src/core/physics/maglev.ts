/** Magnetic levitation trains: attraction with feedback, linear synchronous motor, and electrodynamic lift. */
import { STANDARD_GRAVITY as G } from './constants';

const MU0 = 4e-7 * Math.PI;
export const POLE_AREA = 1; // m², total area of the lifting magnets of one car, example

/** Field in T and coil current times turns in A that carry a mass in kg at a gap in m. */
export function hold(mass: number, gap: number) {
  const field = Math.sqrt((2 * MU0 * mass * G) / POLE_AREA); // force = B² A / 2 μ0
  return { field, turns: (2 * gap * field) / MU0 };
}

/** Time in s in which a small error grows e times when the current stays the same. */
export const escapeTime = (gap: number) => Math.sqrt(gap / (2 * G));

export const STEP = 0.001; // s
const RATE = 60; // 1/s, example controller
const DAMPING = 0.8;

/** Gap in m every millisecond after a sudden error; the magnet stops at the rail (0) or on its skids (twice the gap). */
export function gapAfter(gap: number, error: number, controlled: boolean, count: number): number[] {
  const list = [gap + error];
  let y = gap + error;
  let v = 0;
  for (let i = 1; i <= count; i += 1) {
    for (let k = 0; k < 10; k += 1) {
      const a = controlled ? -RATE * RATE * (y - gap) - 2 * DAMPING * RATE * v : G * (1 - (gap / y) ** 2);
      v += (a * STEP) / 10;
      y += (v * STEP) / 10;
      if (y <= gap * 0.02 || y >= 2 * gap) { y = y >= 2 * gap ? 2 * gap : gap * 0.02; v = 0; if (!controlled) return [...list, ...Array.from({ length: count - i + 1 }, () => y)]; }
    }
    list.push(y);
  }
  return list;
}

/** Speed of the travelling field; pole pitch in m, frequency in Hz. */
export const fieldSpeed = (pitch: number, frequency: number) => 2 * pitch * frequency;

const WAVE = 1; // m, wavelength of the magnet row, example
export const STRONGEST = 5; // lift at zero height and very high speed, in weights, example

/** Electrodynamic lift; speeds in the same unit. Lift and drag in weights, height in m. */
export function drift(speed: number, knee: number) {
  const share = speed ** 2 / (speed ** 2 + knee ** 2);
  const lift = STRONGEST * share; // when the magnet is at the lowest position
  const flies = lift > 1;
  return {
    lift,
    flies,
    height: flies ? (WAVE / (4 * Math.PI)) * Math.log(lift) : 0,
    drag: speed === 0 ? 0 : (flies ? 1 : lift) * (knee / speed),
    takeoff: knee / Math.sqrt(STRONGEST - 1),
  };
}
