// Tomography: a slice rebuilt from its line sums. Parallel beams, one photon energy, no scatter. Lengths in cm, attenuation mu in 1/cm.
// Sources: see docs/specs/2026-12-24-tomography-design.md. All objects are invented examples, not measured or patient data.

/** Ellipse in the slice plane; overlapping shapes add up, so a negative mu cuts a hole. `turn` in rad. */
export interface Shape {
  x: number;
  y: number;
  a: number;
  b: number;
  turn: number;
  mu: number;
}

const disc = (x: number, y: number, r: number, mu: number): Shape => ({ x, y, a: r, b: r, turn: 0, mu });

/** Line sum of mu along the ray at distance `s` from the centre, for a beam travelling at `angle` (rad). */
export function lineSum(shapes: readonly Shape[], angle: number, s: number): number {
  const [nx, ny] = [-Math.sin(angle), Math.cos(angle)];
  return shapes.reduce((sum, e) => {
    const along = nx * Math.cos(e.turn) + ny * Math.sin(e.turn);
    const across = -nx * Math.sin(e.turn) + ny * Math.cos(e.turn);
    const reach = (e.a * along) ** 2 + (e.b * across) ** 2;
    const rest = reach - (s - e.x * nx - e.y * ny) ** 2;
    return rest <= 0 ? sum : sum + (e.mu * 2 * e.a * e.b * Math.sqrt(rest)) / reach;
  }, 0);
}

export function density(shapes: readonly Shape[], x: number, y: number): number {
  return shapes.reduce((sum, e) => {
    const [dx, dy] = [x - e.x, y - e.y];
    const u = (dx * Math.cos(e.turn) + dy * Math.sin(e.turn)) / e.a;
    const w = (-dx * Math.sin(e.turn) + dy * Math.cos(e.turn)) / e.b;
    return u * u + w * w <= 1 ? sum + e.mu : sum;
  }, 0);
}

/** Middle of cell i when the width from -half to +half is cut into n cells. */
export const middle = (i: number, n: number, half: number) => ((i + 0.5) / n) * 2 * half - half;

/** The true slice as n x n cell averages, row by row. */
export function picture(shapes: readonly Shape[], half: number, n: number): number[] {
  const fine = 4;
  return Array.from({ length: n * n }, (_, k) => {
    let sum = 0;
    for (let i = 0; i < fine * fine; i += 1) {
      sum += density(shapes, middle((k % n) * fine + (i % fine), n * fine, half), middle(Math.floor(k / n) * fine + Math.floor(i / fine), n * fine, half));
    }
    return sum / (fine * fine);
  });
}

export const shadow = (shapes: readonly Shape[], angle: number, half: number, samples: number) => Array.from({ length: samples }, (_, i) => lineSum(shapes, angle, middle(i, samples, half)));

/** Share of the beam that gets through a line sum p. */
export const passed = (p: number) => Math.exp(-p);

/** Ramp (Ram-Lak) filter as a convolution; `step` is the detector spacing. */
export function ramp(p: readonly number[], step: number): number[] {
  return p.map((_, i) =>
    p.reduce((sum, value, j) => {
      const n = i - j;
      const weight = n === 0 ? 0.25 : n % 2 === 0 ? 0 : -1 / (n * n * Math.PI * Math.PI);
      return sum + (value * weight) / step;
    }, 0),
  );
}

/** Adds one profile, smeared back along its own beam direction, to the n x n image. */
export function smear(image: number[], n: number, half: number, profile: readonly number[], angle: number, weight: number): void {
  const step = (2 * half) / profile.length;
  const [nx, ny] = [-Math.sin(angle), Math.cos(angle)];
  for (let k = 0; k < n * n; k += 1) {
    const s = middle(k % n, n, half) * nx + middle(Math.floor(k / n), n, half) * ny;
    const at = (s + half) / step - 0.5;
    const i = Math.floor(at);
    const part = at - i;
    image[k] += weight * ((profile[i] ?? 0) * (1 - part) + (profile[i + 1] ?? 0) * part);
  }
}

const random = (i: number) => {
  const s = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
};

/** Repeatable number from a bell curve with mean 0 and spread 1. */
export const bell = (i: number) => Math.sqrt(-2 * Math.log(1 - random(2 * i))) * Math.cos(2 * Math.PI * random(2 * i + 1));

/** Line sum read from a counted number of photons: the count scatters by its square root. At least one photon is counted. */
export function counted(p: number, photons: number, index: number): number {
  const mean = photons * passed(p);
  return -Math.log(Math.max(1, mean + Math.sqrt(mean) * bell(index)) / photons);
}

/** Factor that brings `image` as close as possible to `truth`. */
export function bestScale(image: readonly number[], truth: readonly number[]): number {
  const own = image.reduce((sum, v) => sum + v * v, 0);
  return own === 0 ? 0 : image.reduce((sum, v, i) => sum + v * truth[i], 0) / own;
}

/** Root mean square difference over the cells inside the circle that every beam direction covers. */
export function difference(image: readonly number[], truth: readonly number[], n: number): number {
  let [sum, count] = [0, 0];
  image.forEach((v, k) => {
    if (Math.hypot(middle(k % n, n, 1), middle(Math.floor(k / n), n, 1)) > 1) return;
    sum += (v - truth[k]) ** 2;
    count += 1;
  });
  return Math.sqrt(sum / count);
}

// ---- Dasar: a parcel with upright things in it, 20 cm wide
export const PARCEL = 10; // half width, cm
export const TURN_STEP = 5; // degrees between two recorded shadows
export const TURNS = 180 / TURN_STEP;
export const PARCELS: Record<string, { count: number; shapes: Shape[] }> = {
  cans: { count: 2, shapes: [disc(-5, 0, 3, 0.15), disc(5, 0, 3, 0.15)] },
  three: { count: 3, shapes: [disc(-5, -2.5, 2.6, 0.15), disc(4.5, -4, 1.3, 0.35), { x: 2.5, y: 4.5, a: 2.8, b: 1.7, turn: 0, mu: 0.18 }] },
  nested: { count: 2, shapes: [disc(0, 0, 7, 0.4), disc(0, 0, 6.4, -0.4), disc(2.5, 2, 1.8, 0.4)] },
};

/** Number of separate dark patches in a shadow. */
export function patches(p: readonly number[]): number {
  return p.filter((v, i) => v > 0.02 && !((p[i - 1] ?? 0) > 0.02)).length;
}

// ---- Menengah: four blocks A B / C D with 2 cm sides
export const BLOCK = 2; // cm
export type Four = [a: number, b: number, c: number, d: number];
export type Beams = 'rows' | 'both' | 'diagonal';

/** The rays that are used: which blocks they cross and how far they travel in each. */
export function rays(beams: Beams): { name: string; cells: [number, number]; path: number }[] {
  const all = [
    { name: 'baris atas', cells: [0, 1] as [number, number], path: BLOCK },
    { name: 'baris bawah', cells: [2, 3] as [number, number], path: BLOCK },
    { name: 'kolom kiri', cells: [0, 2] as [number, number], path: BLOCK },
    { name: 'kolom kanan', cells: [1, 3] as [number, number], path: BLOCK },
    { name: 'diagonal', cells: [0, 3] as [number, number], path: BLOCK * Math.SQRT2 },
  ];
  return all.slice(0, beams === 'rows' ? 2 : beams === 'both' ? 4 : 5);
}

export const TENTHS = 5; // each block may hold 0 to 5 tenths per cm

/** Every filling (in tenths per cm) that gives the same readings as `cells`. */
export function fittings(cells: Four, beams: Beams): Four[] {
  const used = rays(beams);
  const target = used.map((r) => cells[r.cells[0]] + cells[r.cells[1]]);
  const found: Four[] = [];
  const top = TENTHS + 1;
  for (let k = 0; k < top ** 4; k += 1) {
    const trial: Four = [Math.floor(k / top ** 3), Math.floor(k / top ** 2) % top, Math.floor(k / top) % top, k % top];
    if (used.every((r, i) => trial[r.cells[0]] + trial[r.cells[1]] === target[i])) found.push(trial);
  }
  return found;
}

// ---- Lanjut: a made-up stone, 10 cm wide, with things inside
export const FIELD = 5; // half width, cm
export const SAMPLES = 48; // detector samples and image cells per side
export const ENOUGH = Math.round((Math.PI / 2) * SAMPLES);
export const STONE: Shape[] = [
  { x: 0, y: 0, a: 4.4, b: 3.8, turn: 0.3, mu: 0.2 },
  { x: -1.6, y: -0.6, a: 1.4, b: 0.8, turn: 0.9, mu: 0.2 },
  { x: 1.5, y: 0.9, a: 1.1, b: 1.1, turn: 0, mu: -0.2 },
  disc(1.5, -1.6, 0.45, 0.3),
  disc(-0.7, 2, 0.35, 0.3),
];

export const viewAngle = (k: number, views: number) => (Math.PI * k) / views;

/** Profiles of all views, with counting noise when `photons` is finite. */
export const sinogram = (views: number, photons: number) =>
  Array.from({ length: views }, (_, k) => shadow(STONE, viewAngle(k, views), FIELD, SAMPLES).map((p, i) => (Number.isFinite(photons) ? counted(p, photons, k * SAMPLES + i) : p)));

/** Image from all profiles. */
export function rebuild(profiles: readonly number[][], filtered: boolean): number[] {
  const image = new Array<number>(SAMPLES * SAMPLES).fill(0);
  const step = (2 * FIELD) / SAMPLES;
  profiles.forEach((p, k) => smear(image, SAMPLES, FIELD, filtered ? ramp(p, step) : p, viewAngle(k, profiles.length), Math.PI / profiles.length));
  return image;
}
