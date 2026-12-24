// Shared bench: a pair source in the middle and one measuring station on each side. The beam runs along x.
import { obeys } from '../../../core/physics/entanglement';
import type { Vec3, View3d } from '../../../core/view3d';

export { axes, stage } from '../../../core/stage3d';

export const COLORS = { pass: '#4ade80', reject: '#fb923c', photon: '#c084fc', dial: '#38bdf8', source: '#7c3aed', stand: '#475569', closed: '#94a3b8', hidden: '#fde047', good: '#4ade80', warn: '#fb923c', muted: '#64748b' };

export const DIAL = 74; // distance from the source to a dial
export const LAMP = 104;
const RADIUS = 25;
const BENCH = -42;
export const FLIGHT = 0.95; // s from the source to a lamp
const AT_DIAL = 0.75; // part of the flight spent before the dial

export const tint = (result: 1 | -1): string => (result > 0 ? COLORS.pass : COLORS.reject);
const across = (x: number, r: number, degrees: number): Vec3 => [x, r * Math.cos((degrees * Math.PI) / 180), r * Math.sin((degrees * Math.PI) / 180)];

/** `angle` null draws a plain station that opens boxes; `lit` is the lamp that is on. */
export function station(view: View3d, side: 1 | -1, name: string, angle: number | null, lit: 1 | -1 | 0): void {
  const x = side * DIAL;
  if (angle !== null) {
    view.line([[x, BENCH, 0], [x, -RADIUS, 0]], '#94a3b8', 2.5, { bias: -10 });
    const rim = Array.from({ length: 29 }, (_, i) => across(x, RADIUS, (i * 360) / 28));
    view.face(rim, COLORS.dial, { opacity: 0.18, stroke: 'none' });
    view.line(rim, COLORS.dial, 1.6, { bias: 1 });
    for (const k of [-2, -1, 0, 1, 2]) {
      const half = Math.sqrt(RADIUS ** 2 - (k * 9) ** 2) - 2;
      const [, y, z] = across(x, k * 9, angle + 90);
      const [, dy, dz] = across(x, half, angle);
      view.line([[x, y + dy, z + dz], [x, y - dy, z - dz]], COLORS.dial, k === 0 ? 2.4 : 0.9, { bias: 2 });
    }
  }
  const far = side * (LAMP + 6);
  view.box([far, -2, 0], [8, 50, 20], COLORS.stand, { bias: -20 });
  view.line([[far, BENCH, 0], [far, -26, 0]], '#94a3b8', 3, { bias: -30 });
  for (const result of [1, -1] as const) {
    const on = lit === result;
    const p: Vec3 = [side * LAMP, result * 13, 0];
    if (on) view.ball(p, 11, tint(result), { opacity: 0.3, bias: 25 });
    view.ball(p, 6, on ? tint(result) : '#1e293b', { bias: 30 });
  }
  view.label([side * 90, 36, 0], 'k-strong', name, { dy: -8 });
}

export function sourceBox(view: View3d): void {
  view.box([0, BENCH - 3, 0], [2 * LAMP + 24, 5, 40], '#334155', { bias: -500 });
  view.box([0, (BENCH - 8) / 2, 0], [16, -BENCH - 8, 16], COLORS.stand, { bias: -40 });
  view.box([0, 0, 0], [26, 18, 20], COLORS.source, { bias: -5 });
  view.label([0, 9, 0], 'k-text', 'sumber', { dy: -14 });
}

export interface Pair {
  results: [1 | -1, 1 | -1];
  /** Closed boxes instead of photons. */
  box?: boolean;
  /** Direction written on both photons (hidden-instruction model), degrees. */
  written?: number;
}

/** Both members of a pair, `part` 0..1 of the way from the source to the lamps. */
export function flyingPair(view: View3d, part: number, pair: Pair): void {
  for (const side of [-1, 1] as const) {
    const result = pair.results[side < 0 ? 0 : 1];
    const before = part < AT_DIAL;
    const x = side * (before ? (part / AT_DIAL) * DIAL : DIAL + ((part - AT_DIAL) / (1 - AT_DIAL)) * (LAMP - DIAL));
    const y = before ? 0 : result * 13 * ((part - AT_DIAL) / (1 - AT_DIAL));
    const color = before ? (pair.box ? COLORS.closed : COLORS.photon) : tint(result);
    if (pair.box) view.box([x, y, 0], [11, 11, 11], color, { bias: 40 });
    else if (before && pair.written !== undefined) {
      // a card with the answer for every polariser direction: green = pass, orange = rejected
      const written = pair.written;
      const parts = 16;
      for (let k = 0; k < parts; k += 1) {
        const [a, b] = [written - 45 + (k * 360) / parts, written - 45 + ((k + 1) * 360) / parts];
        view.face([[x, 0, 0], across(x, 11, a), across(x, 11, b)], tint(obeys(written, (a + b) / 2)), { bias: 40, stroke: 'none' });
      }
    } else view.ball([x, y, 0], 5, color, { bias: 40 });
  }
}

/** Timeline: `drawn` pairs leave at equal times; the i-th drawn pair stands for one of `total` counted pairs. */
export function timeline(total: number, drawn: number, length: number) {
  const gap = length / drawn;
  const indexOf = (j: number) => Math.min(total - 1, Math.floor((j * total) / drawn));
  return {
    end: length + FLIGHT + 0.4,
    indexOf,
    /** Pairs that have reached the lamps. */
    counted: (time: number) => (time < FLIGHT ? 0 : Math.min(total, time >= length - gap + FLIGHT ? total : indexOf(Math.floor((time - FLIGHT) / gap + 1e-9)) + 1)),
    /** Drawn pairs in the air as [j, part]. */
    flying: (time: number): [number, number][] =>
      Array.from({ length: drawn }, (_, j) => [j, (time - j * gap) / FLIGHT] as [number, number]).filter(([, part]) => part > 0 && part < 1),
    /** Drawn pair whose lamp is on now, or -1. */
    lit: (time: number) => {
      const j = Math.min(drawn - 1, Math.floor((time - FLIGHT) / gap + 1e-9));
      return j >= 0 && time - FLIGHT - j * gap < Math.max(gap * 0.75, 0.2) ? j : -1;
    },
    /** Drawn pair that meets the dials next. */
    next: (time: number) => Math.max(0, Math.min(drawn - 1, Math.ceil((time - FLIGHT * (AT_DIAL + 0.12)) / gap))),
  };
}
