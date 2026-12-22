// Ideal (frictionless) flow around a symmetric Joukowski airfoil, used to animate the air around the wing of the Dasar level.
// The circulation follows from the Kutta condition (smooth flow at the trailing edge). Lengths are in chords, the wind speed is
// 1 and the wind blows along +x; y points up. Only the picture uses this flow; the numbers on screen come from
// core/physics/aerodynamics.ts.

type Complex = [number, number];
const mul = ([a, b]: Complex, [c, d]: Complex): Complex => [a * c - b * d, a * d + b * c];
const inv = ([a, b]: Complex): Complex => [a / (a * a + b * b), -b / (a * a + b * b)];

/** Shift of the circle that is mapped to the airfoil: it sets the thickness (0.1 gives about 12 %). */
const SHIFT = 0.1;
const RADIUS = 1 + SHIFT;
const outline = (angle: number): Complex => {
  const zeta: Complex = [-SHIFT + RADIUS * Math.cos(angle), RADIUS * Math.sin(angle)];
  const back = inv(zeta);
  return [zeta[0] + back[0], zeta[1] + back[1]];
};
const TRAILING = 2;
const LEADING = outline(Math.PI)[0];
const CHORD = TRAILING - LEADING;
/** The forces act a quarter chord behind the leading edge; that point is the origin of the picture. */
const QUARTER = LEADING + CHORD / 4;

/** Turns a point of the wing plane into the picture: nose up by `alpha`, origin at the quarter-chord point. */
function toPicture([x, y]: Complex, alpha: number): Complex {
  const p = mul([(x - QUARTER) / CHORD, y / CHORD], [Math.cos(alpha), -Math.sin(alpha)]);
  return p;
}

/** Outline of the airfoil at angle of attack `alpha` (rad), starting and ending at the trailing edge, upper side first. */
export function airfoil(alpha: number, points = 48): Complex[] {
  return Array.from({ length: points + 1 }, (_, i) => toPicture(outline((2 * Math.PI * i) / points), alpha));
}

export interface Streamline {
  /** Position at time i * step, in chords. */
  points: Complex[];
}

/** Time between two points of a streamline, in chords travelled by the free wind. */
export const FLOW_STEP = 0.02;

/** The path of the air that starts at (x0, y0), in chords, until it passes x = `end`. */
export function streamline(alpha: number, x0: number, y0: number, end: number): Streamline {
  // start point in the wing plane, then back to the circle plane (the root outside the circle)
  const start = mul([x0 * CHORD, y0 * CHORD], [Math.cos(alpha), Math.sin(alpha)]);
  const z: Complex = [start[0] + QUARTER, start[1]];
  const square = mul(z, z);
  const [re, im] = [square[0] - 4, square[1]];
  const size = Math.sqrt(Math.hypot(re, im));
  const half = Math.atan2(im, re) / 2;
  const root: Complex = [size * Math.cos(half), size * Math.sin(half)];
  const a: Complex = [(z[0] + root[0]) / 2, (z[1] + root[1]) / 2];
  const b: Complex = [(z[0] - root[0]) / 2, (z[1] - root[1]) / 2];
  let zeta = Math.hypot(...a) > Math.hypot(...b) ? a : b;

  const circulation = 2 * RADIUS * Math.sin(alpha); // Gamma / (2 pi) for the Kutta condition
  const velocity = (at: Complex): Complex => {
    const rel = inv([at[0] + SHIFT, at[1]]);
    const second = mul(mul(rel, rel), [RADIUS * RADIUS * Math.cos(alpha), RADIUS * RADIUS * Math.sin(alpha)]);
    const swirl = mul(rel, [0, circulation]);
    const w: Complex = [Math.cos(alpha) - second[0] + swirl[0], -Math.sin(alpha) - second[1] + swirl[1]];
    const back = inv(mul(at, at));
    const map: Complex = [1 - back[0], -back[1]];
    // dz/dt = conj(w / map), and d(zeta)/dt = (dz/dt) / map
    const dz = mul(w, inv(map));
    return mul([dz[0], -dz[1]], inv(map));
  };
  const points: Complex[] = [];
  const parts = 4;
  const h = (FLOW_STEP * CHORD) / parts;
  for (let i = 0; i < 400; i += 1) {
    const back = inv(zeta);
    const p = toPicture([zeta[0] + back[0], zeta[1] + back[1]], alpha);
    points.push(p);
    if (p[0] > end) break;
    for (let k = 0; k < parts; k += 1) {
      const v1 = velocity(zeta);
      const v2 = velocity([zeta[0] + (h / 2) * v1[0], zeta[1] + (h / 2) * v1[1]]);
      zeta = [zeta[0] + h * v2[0], zeta[1] + h * v2[1]];
    }
  }
  return { points };
}
