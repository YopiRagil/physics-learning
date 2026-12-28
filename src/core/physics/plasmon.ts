// Light and metal nanoparticles: measured optical constants of gold and silver, the small-sphere (dipole) formulas, exact Mie
// sums for larger spheres, spheroids with depolarisation factors, near fields and heating. SI units except wavelengths and
// particle radii, which are in nm. See docs/specs/2026-12-28-plasmon-design.md.
import { SPEED_OF_LIGHT } from './constants';

export type Metal = 'gold' | 'silver' | 'alloy';
export type Medium = 'air' | 'water' | 'glass';

export const MEDIA: Record<Medium, { n: number; name: string }> = {
  air: { n: 1, name: 'udara' },
  water: { n: 1.33, name: 'air' },
  glass: { n: 1.5, name: 'kaca' },
};

/** Johnson and Christy, Phys. Rev. B 6, 4370 (1972): wavelength nm, n and k of gold, n and k of silver. */
const TABLE: [number, number, number, number, number][] = [
  [354.2, 1.5, 1.866, 0.1, 1.419], [367.9, 1.48, 1.895, 0.07, 1.657], [381.5, 1.46, 1.933, 0.05, 1.864],
  [397.4, 1.47, 1.952, 0.05, 2.07], [413.3, 1.46, 1.958, 0.05, 2.275], [430.5, 1.45, 1.948, 0.04, 2.462],
  [450.9, 1.38, 1.914, 0.04, 2.657], [471.4, 1.31, 1.849, 0.05, 2.869], [495.9, 1.04, 1.833, 0.05, 3.093],
  [520.9, 0.62, 2.081, 0.05, 3.324], [548.6, 0.43, 2.455, 0.06, 3.586], [582.1, 0.29, 2.863, 0.05, 3.858],
  [616.8, 0.21, 3.272, 0.06, 4.152], [659.5, 0.14, 3.697, 0.05, 4.483], [704.5, 0.13, 4.103, 0.04, 4.838],
  [756, 0.14, 4.542, 0.03, 5.242], [821.1, 0.16, 5.083, 0.04, 5.727], [892, 0.17, 5.663, 0.04, 6.312],
  [984, 0.22, 6.35, 0.04, 6.992], [1088, 0.27, 7.15, 0.04, 7.795], [1216, 0.35, 8.145, 0.09, 8.828],
  [1393, 0.43, 9.519, 0.13, 10.1], [1610, 0.56, 11.21, 0.15, 11.85],
];

type C = readonly [number, number];
const add = (a: C, b: C): C => [a[0] + b[0], a[1] + b[1]];
const sub = (a: C, b: C): C => [a[0] - b[0], a[1] - b[1]];
const mul = (a: C, b: C): C => [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]];
const div = (a: C, b: C): C => { const d = b[0] ** 2 + b[1] ** 2; return [(a[0] * b[0] + a[1] * b[1]) / d, (a[1] * b[0] - a[0] * b[1]) / d]; };
const times = (a: C, s: number): C => [a[0] * s, a[1] * s];
const size2 = (a: C) => a[0] ** 2 + a[1] ** 2;

/** Silver share of the example alloy of the cup. */
export const SILVER_SHARE = 0.7;

/** Principal square root. */
const root = (z: C): C => { const r = Math.hypot(z[0], z[1]); return [Math.sqrt((r + z[0]) / 2), Math.sqrt(Math.max(0, (r - z[0]) / 2))]; };

/** Optical constants n + ik, a smooth (Catmull-Rom) curve through the measured points. The alloy is a rough estimate: the
 *  permittivities of the two metals averaged by share. */
export function index(metal: Metal, nm: number): C {
  if (metal === 'alloy') return root(add(times(permittivity('silver', nm), SILVER_SHARE), times(permittivity('gold', nm), 1 - SILVER_SHARE)));
  const k = metal === 'gold' ? 1 : 3;
  const last = TABLE.length - 1;
  const i = Math.max(0, Math.min(last - 1, TABLE.findIndex((row) => row[0] > nm) - 1));
  const [p, q] = [TABLE[i], TABLE[i + 1]];
  const u = (nm - p[0]) / (q[0] - p[0]);
  const at = (c: number) => {
    const slope = (j: number) => { const [a, b] = [TABLE[Math.max(0, j - 1)], TABLE[Math.min(last, j + 1)]]; return (b[c] - a[c]) / (b[0] - a[0]); };
    const h = q[0] - p[0];
    return (2 * u ** 3 - 3 * u ** 2 + 1) * p[c] + (u ** 3 - 2 * u ** 2 + u) * h * slope(i) + (3 * u ** 2 - 2 * u ** 3) * q[c] + (u ** 3 - u ** 2) * h * slope(i + 1);
  };
  return [Math.max(0.02, at(k)), at(k + 1)];
}

/** Relative permittivity of the metal. */
export function permittivity(metal: Metal, nm: number): C {
  const m = index(metal, nm);
  return mul(m, m);
}

/** Share of light reflected by a flat, thick sheet in air, straight on. */
export function sheet(metal: Metal, nm: number): number {
  const m = index(metal, nm);
  return size2(sub(m, [1, 0])) / size2(add(m, [1, 0]));
}

export interface Sections { absorbed: number; scattered: number }

/** Small-particle cross-sections (m2) of an ellipsoid of equal-volume radius `a` along an axis with depolarisation factor L. */
export function dipole(metal: Metal, nm: number, n: number, a: number, L = 1 / 3): Sections {
  const alpha = polarisability(metal, nm, n, a, L);
  const k = (2 * Math.PI * n) / (nm * 1e-9);
  return { absorbed: k * alpha[1], scattered: (k ** 4 * size2(alpha)) / (6 * Math.PI) };
}

/** alpha = V (e - em) / (em + L (e - em)), m3. For a sphere (L = 1/3) this is 4 pi a^3 (e - em)/(e + 2 em). */
function polarisability(metal: Metal, nm: number, n: number, a: number, L: number): C {
  const em = n * n;
  const gap = sub(permittivity(metal, nm), [em, 0]);
  return times(div(gap, add([em, 0], times(gap, L))), (4 / 3) * Math.PI * (a * 1e-9) ** 3);
}

/** Exact cross-sections (m2) of a sphere of radius a nm: Mie sums (Bohren and Huffman, chapter 4). */
export function mie(metal: Metal, nm: number, n: number, a: number): Sections {
  const x = (2 * Math.PI * n * a) / nm;
  const m = times(index(metal, nm), 1 / n);
  const mx = times(m, x);
  const stop = Math.ceil(x + 4 * Math.cbrt(x) + 2);
  const down = stop + 16;
  const D: C[] = []; // logarithmic derivative, downward recurrence
  D[down] = [0, 0];
  for (let j = down; j > 0; j -= 1) { const r = div([j, 0], mx); D[j - 1] = sub(r, div([1, 0], add(D[j], r))); }
  let [psi0, psi1] = [Math.cos(x), Math.sin(x)];
  let [chi0, chi1] = [-Math.sin(x), Math.cos(x)];
  let [ext, sca] = [0, 0];
  for (let j = 1; j <= stop; j += 1) {
    const psi = ((2 * j - 1) * psi1) / x - psi0;
    const chi = ((2 * j - 1) * chi1) / x - chi0;
    const [xi, xi1]: [C, C] = [[psi, -chi], [psi1, -chi1]];
    const part = (t: C): C => { const s = add(t, [j / x, 0]); return div(sub(times(s, psi), [psi1, 0]), sub(mul(s, xi), xi1)); };
    const [p, q] = [part(div(D[j], m)), part(mul(D[j], m))];
    ext += (2 * j + 1) * (p[0] + q[0]);
    sca += (2 * j + 1) * (size2(p) + size2(q));
    [psi0, psi1, chi0, chi1] = [psi1, psi, chi1, chi];
  }
  const scale = (2 / x ** 2) * Math.PI * (a * 1e-9) ** 2;
  return { absorbed: scale * (ext - sca), scattered: scale * sca };
}

export const total = (s: Sections) => s.absorbed + s.scattered;

const cache = new Map<string, Sections>();
/** mie() with memory, because the scenes ask for the same spectra in every frame. */
export function sphere(metal: Metal, nm: number, n: number, a: number): Sections {
  const key = `${metal} ${nm} ${n} ${a}`;
  let hit = cache.get(key);
  if (!hit) {
    if (cache.size > 20000) cache.clear();
    hit = mie(metal, nm, n, a);
    cache.set(key, hit);
  }
  return hit;
}

/** Wavelength in nm (whole) with the largest value of f between from and to. */
export function peak(f: (nm: number) => number, from: number, to: number): number {
  let best = from;
  let top = -Infinity;
  for (let nm = from; nm <= to; nm += 1) { const value = f(nm); if (value > top) { top = value; best = nm; } }
  return best;
}

export const DENSITY = { gold: 19300, silver: 10490 }; // kg/m3
/** Particles per m3 for a metal content in mg per litre. */
export const count = (metal: 'gold' | 'silver', mgPerLitre: number, a: number) => (mgPerLitre * 1e-3) / (DENSITY[metal] * (4 / 3) * Math.PI * (a * 1e-9) ** 3);
/** Share of light that comes through straight on (Beer-Lambert). */
export const passed = (perVolume: number, section: number, path: number) => Math.exp(-perVolume * section * path);

const bump = (x: number, mid: number, low: number, high: number) => Math.exp(-0.5 * ((x - mid) / (x < mid ? low : high)) ** 2);
/** CIE 1931 colour matching, the multi-lobe fit of Wyman, Sloan and Shirley (2013). */
const EYE = [
  (x: number) => 1.056 * bump(x, 599.8, 37.9, 31) + 0.362 * bump(x, 442, 16, 26.7) - 0.065 * bump(x, 501.1, 20.4, 26.2),
  (x: number) => 0.821 * bump(x, 568.8, 46.9, 40.5) + 0.286 * bump(x, 530.9, 16.3, 31.1),
  (x: number) => 1.217 * bump(x, 437, 11.8, 36) + 0.681 * bump(x, 459, 26, 13.8),
];
const TO_RGB = [[3.2406, -1.5372, -0.4986], [-0.9689, 1.8758, 0.0415], [0.0557, -0.204, 1.057]];
const screen = (spectrum: (nm: number) => number) => {
  const sum = [0, 0, 0];
  for (let nm = 380; nm <= 740; nm += 10) EYE.forEach((eye, i) => { sum[i] += spectrum(nm) * eye(nm); });
  return TO_RGB.map((row) => row[0] * sum[0] + row[1] * sum[1] + row[2] * sum[2]);
};
const WHITE = screen(() => 1);
/** Screen colour (0..255) of even white light after a filter; `brighten` stretches the strongest channel to full. */
export function seen(filter: (nm: number) => number, brighten = false): [number, number, number] {
  const part = screen(filter).map((value, i) => Math.max(0, value / WHITE[i]));
  const top = brighten ? Math.max(...part, 1e-12) : 1;
  return part.map((value) => Math.round(255 * Math.min(1, value / top) ** (1 / 2.2))) as [number, number, number];
}

/** Strength |alpha / V| and lag (deg) of the electron cloud behind the light field, along an axis with factor L. */
export function sway(metal: Metal, nm: number, n: number, L = 1 / 3): { strength: number; lag: number } {
  const alpha = polarisability(metal, nm, n, 10, L);
  return { strength: Math.sqrt(size2(alpha)) / ((4 / 3) * Math.PI * 1e-24), lag: (Math.atan2(alpha[1], alpha[0]) * 180) / Math.PI };
}

/** Depolarisation factor along the long axis of a prolate spheroid with length/width `aspect`; across it is (1 - L)/2. */
export function longAxis(aspect: number): number {
  if (aspect < 1.001) return 1 / 3;
  const e = Math.sqrt(1 - 1 / aspect ** 2);
  return ((1 - e * e) / (e * e)) * (Math.log((1 + e) / (1 - e)) / (2 * e) - 1);
}

export const WIDTH = 20; // nm, width of the example rod
/** Extinction (m2) of a gold rod in water; `angle` deg between the light field and the long axis. */
export function rod(nm: number, aspect: number, angle: number): number {
  const L = longAxis(aspect);
  const a = (WIDTH / 2) * Math.cbrt(aspect);
  const c = Math.cos((angle * Math.PI) / 180) ** 2;
  const n = MEDIA.water.n;
  return c * total(dipole('gold', nm, n, a, L)) + (1 - c) * total(dipole('gold', nm, n, a, (1 - L) / 2));
}

export const PAIR = 20; // nm, radius of the spheres of the pair
/** Field over the incoming field for gold in water: beside one sphere at its surface, and halfway between two spheres whose
 *  dipoles act on each other (light field along the pair). */
export function field(nm: number, gap: number): { single: number; middle: number } {
  const em = MEDIA.water.n ** 2;
  const eps = permittivity('gold', nm);
  const g = div(sub(eps, [em, 0]), add(eps, [2 * em, 0]));
  const d = 2 * PAIR + gap;
  const coupled = div(g, sub([1, 0], times(g, 2 * (PAIR / d) ** 3)));
  return { single: Math.sqrt(size2(add([1, 0], times(g, 2)))), middle: Math.sqrt(size2(add([1, 0], times(coupled, 4 * (PAIR / (d / 2)) ** 3)))) };
}

export const LASER = 532; // nm
export const KAPPA = 0.6; // W/(m K), water
const SPREAD = 1.43e-7; // m2/s, thermal diffusivity of water
/** Steady warming (K) of one gold sphere in water; intensity in mW per square micrometre (1e9 W/m2). */
export const warming = (a: number, intensity: number) => (sphere('gold', LASER, MEDIA.water.n, a).absorbed * intensity * 1e9) / (4 * Math.PI * KAPPA * a * 1e-9);
/** Rough time to settle, s. */
export const settle = (a: number) => (a * 1e-9) ** 2 / SPREAD;

/** exp(z^2) erfc(z) for z >= 0 (Numerical Recipes rational fit). */
function erfcx(z: number): number {
  const t = 1 / (1 + 0.5 * z);
  return t * Math.exp(-1.26551223 + t * (1.00002368 + t * (0.37409196 + t * (0.09678418 + t * (-0.18628806 + t * (0.27886807 + t * (-1.13520398 + t * (1.48851587 + t * (-0.82215223 + t * 0.17087277)))))))));
}
/** Share of the steady surface warming at distance r (in radii) after `tau` settling times, for a sphere giving off constant
 *  power (its own heat capacity neglected). tau = Infinity gives 1/r. Inside the metal the temperature is even. */
export function warmShare(r: number, tau: number): number {
  const out = Math.max(1, r);
  if (tau === Infinity) return 1 / out;
  if (tau <= 0) return 0;
  const x = (out - 1) / (2 * Math.sqrt(tau));
  return (Math.exp(-x * x) * (erfcx(x) - erfcx(x + Math.sqrt(tau)))) / out;
}

/** Field strength around the pair at (x, y) nm from the middle, over the incoming field; 0 inside the metal. */
export function fieldAt(nm: number, gap: number, x: number, y: number): number {
  const em = MEDIA.water.n ** 2;
  const eps = permittivity('gold', nm);
  const g = div(sub(eps, [em, 0]), add(eps, [2 * em, 0]));
  const d = 2 * PAIR + gap;
  const p = times(div(g, sub([1, 0], times(g, 2 * (PAIR / d) ** 3))), PAIR ** 3);
  let [ex, ey]: [C, C] = [[1, 0], [0, 0]];
  for (const centre of [-d / 2, d / 2]) {
    const [dx, r2] = [x - centre, (x - centre) ** 2 + y * y];
    if (r2 < PAIR ** 2) return 0;
    const r5 = r2 ** 2.5;
    ex = add(ex, times(p, (3 * dx * dx - r2) / r5));
    ey = add(ey, times(p, (3 * dx * y) / r5));
  }
  return Math.sqrt(size2(ex) + size2(ey));
}

/** Light period in s. */
export const period = (nm: number) => (nm * 1e-9) / SPEED_OF_LIGHT;
