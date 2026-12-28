// Carbon lattices, graphene strength and light absorption, tight-binding bands and nanotubes. SI units unless a name says nm or eV.
// Sources: docs/specs/2026-12-28-graphene-design.md.
const E_CHARGE = 1.602176634e-19;
const HBAR = 1.054571817e-34;
const DALTON = 1.6605390666e-27;
const ALPHA = 7.2973525693e-3;

export const BOND = 0.142; // nm, carbon-carbon distance in graphene
export const LATTICE = BOND * Math.sqrt(3); // nm
export const SPACING = 0.335; // nm, distance between layers of graphite
export const DIAMOND_BOND = 0.154; // nm
export const C60_DIAMETER = 0.71; // nm, between nuclei
export type Point = [number, number];
export type Atom = [number, number, number];

/** Lattice vectors in nm and the three steps from an A atom to its B neighbours. */
export const A1: Point = [(LATTICE * Math.sqrt(3)) / 2, LATTICE / 2];
export const A2: Point = [(LATTICE * Math.sqrt(3)) / 2, -LATTICE / 2];
export const STEPS: Point[] = [[BOND, 0], [-BOND / 2, (BOND * Math.sqrt(3)) / 2], [-BOND / 2, (-BOND * Math.sqrt(3)) / 2]];

export const layersIn = (metres: number) => metres / (SPACING * 1e-9);
/** Times a stack must be split exactly in half until single layers are left. */
export const halvings = (layers: number) => Math.ceil(Math.log2(layers));

/** Mass per area of one layer, kg/m^2: two atoms in a cell of area a^2 sqrt(3)/2. */
export const AREAL_MASS = (2 * 12.011 * DALTON) / (((LATTICE * 1e-9) ** 2 * Math.sqrt(3)) / 2);

export const STIFF = 340; // N/m
export const STIFF3 = -690; // N/m
export const POISSON = 0.165;
export const BREAK_STRAIN = -STIFF / (2 * STIFF3);
export const BREAK_TENSION = -(STIFF ** 2) / (4 * STIFF3); // N/m
/** Tension in N per metre of width for a strain; the top of this curve is the breaking point. */
export const tension = (strain: number) => STIFF * strain + STIFF3 * strain ** 2;
export const toGPa = (perWidth: number) => perWidth / (SPACING * 1e-9) / 1e9;
export const STEEL_DENSITY = 7850;

export type Compare = 'thickness' | 'mass';
/** Steel thickness in metres that matches `layers` of graphene, and the largest loads in N on a strip `width` metres wide. */
export function duel(compare: Compare, layers: number, steelGPa: number, width: number) {
  const steel = compare === 'thickness' ? layers * SPACING * 1e-9 : (layers * AREAL_MASS) / STEEL_DENSITY;
  const carbonLoad = layers * BREAK_TENSION * width;
  const steelLoad = steelGPa * 1e9 * steel * width;
  return { steel, carbonLoad, steelLoad, ratio: carbonLoad / steelLoad };
}

export const ABSORBED = Math.PI * ALPHA;
export const passed = (layers: number) => (1 - ABSORBED) ** layers;

/** |f(k)| for k in 1/nm: the size of the sum of the three neighbour waves, 0 to 3. */
export function hopSum(kx: number, ky: number): number {
  const f = STEPS.reduce(([re, im], [x, y]) => [re + Math.cos(kx * x + ky * y), im + Math.sin(kx * x + ky * y)], [0, 0]);
  return Math.hypot(f[0], f[1]);
}
/** Corner K, edge middle M (1/nm) and all corners of the first Brillouin zone. */
export const K_LENGTH = (4 * Math.PI) / (3 * LATTICE);
export const M_LENGTH = (2 * Math.PI) / (Math.sqrt(3) * LATTICE);
export const corner = (i: number): Point => [K_LENGTH * Math.cos(Math.PI / 2 + (i * Math.PI) / 3), K_LENGTH * Math.sin(Math.PI / 2 + (i * Math.PI) / 3)];

/** Slope of the cone, m/s, for a hopping energy in eV. */
export const fermiSpeed = (t: number) => (3 * t * E_CHARGE * BOND * 1e-9) / (2 * HBAR);
/** Distance from K (1/nm) of the states joined by a photon of this energy (eV). */
export const photonK = (photon: number, t: number) => photon / 2 / ((3 * t * BOND) / 2);

export type TubeKind = 'armchair' | 'metal' | 'gap';
export function tube(n: number, m: number, t: number) {
  const around = LATTICE * Math.sqrt(n * n + n * m + m * m); // nm
  const diameter = around / Math.PI;
  const kind: TubeKind = n === m ? 'armchair' : (n - m) % 3 === 0 ? 'metal' : 'gap';
  return { around, diameter, kind, gap: kind === 'gap' ? (2 * t * BOND) / diameter : 0, angle: (Math.atan2(Math.sqrt(3) * m, 2 * n + m) * 180) / Math.PI };
}

/** Bonds of the unrolled strip (n, m): each end as [distance around, distance along], nm. Rolling needs no wrapping of the ends. */
export function tubeBonds(n: number, m: number, length: number): [Point, Point][] {
  const c: Point = [n * A1[0] + m * A2[0], n * A1[1] + m * A2[1]];
  const around = Math.hypot(c[0], c[1]);
  const [ux, uy] = [c[0] / around, c[1] / around];
  const turn = ([x, y]: Point): Point => [x * ux + y * uy, -x * uy + y * ux];
  const reach = Math.ceil((around + length) / LATTICE) + 2;
  const bonds: [Point, Point][] = [];
  const inside = (w: number) => w >= -1e-6 && w <= length + 1e-6;
  for (let i = -reach; i <= reach; i += 1) {
    for (let j = -reach; j <= reach; j += 1) {
      const p: Point = [i * A1[0] + j * A2[0], i * A1[1] + j * A2[1]];
      const a = turn(p);
      if (a[0] < -1e-6 || a[0] >= around - 1e-6 || !inside(a[1])) continue;
      for (const [dx, dy] of STEPS) {
        const b = turn([p[0] + dx, p[1] + dy]);
        if (inside(b[1])) bonds.push([a, b]);
      }
    }
  }
  return bonds;
}

/** Atoms of a flat sheet inside |x| <= halfX, |y| <= halfY around the middle of a hexagon (shift moves the lattice), nm. */
export function sheet(halfX: number, halfY: number, shift: Point = [0, 0]): Point[] {
  const atoms: Point[] = [];
  for (let i = -20; i <= 20; i += 1) {
    for (let j = -20; j <= 20; j += 1) {
      for (const s of [BOND, 2 * BOND]) {
        const [x, y] = [i * A1[0] + j * A2[0] + s + shift[0], i * A1[1] + j * A2[1] + shift[1]];
        if (Math.abs(x) <= halfX && Math.abs(y) <= halfY) atoms.push([x, y]);
      }
    }
  }
  return atoms;
}

/** One cube of the diamond lattice: corners, face centres and four atoms inside. */
export function diamondCell(): Atom[] {
  const a = (4 * DIAMOND_BOND) / Math.sqrt(3);
  const atoms: Atom[] = [];
  for (const x of [0, 1]) for (const y of [0, 1]) for (const z of [0, 1]) atoms.push([x, y, z]);
  for (const s of [0, 1]) atoms.push([s, 0.5, 0.5], [0.5, s, 0.5], [0.5, 0.5, s]);
  atoms.push([0.25, 0.25, 0.25], [0.75, 0.75, 0.25], [0.75, 0.25, 0.75], [0.25, 0.75, 0.75]);
  return atoms.map(([x, y, z]) => [(x - 0.5) * a, (y - 0.5) * a, (z - 0.5) * a]);
}

/** The 60 corners of a truncated icosahedron with the diameter of C60; all bonds are drawn equally long. */
export function buckyball(): Atom[] {
  const g = (1 + Math.sqrt(5)) / 2;
  const seen = new Map<string, Atom>();
  for (const [a, b, c] of [[0, 1, 3 * g], [1, 2 + g, 2 * g], [g, 2, 2 * g + 1]]) {
    for (const p of [1, -1]) for (const q of [1, -1]) for (const r of [1, -1]) {
      const v: Atom = [p * a, q * b, r * c];
      for (const [i, j, k] of [[0, 1, 2], [1, 2, 0], [2, 0, 1]]) seen.set([v[i] + 0, v[j] + 0, v[k] + 0].map((x) => (Math.abs(x) < 1e-9 ? 0 : x).toFixed(4)).join(), [v[i], v[j], v[k]]);
    }
  }
  const atoms = [...seen.values()];
  const scale = C60_DIAMETER / 2 / Math.hypot(...atoms[0]);
  return atoms.map(([x, y, z]) => [x * scale, y * scale, z * scale]);
}

/** Pairs of atoms closer than `reach` nm. */
export function bondsOf(atoms: Atom[], reach: number): [number, number][] {
  const pairs: [number, number][] = [];
  atoms.forEach((p, i) => { for (let j = i + 1; j < atoms.length; j += 1) if (Math.hypot(p[0] - atoms[j][0], p[1] - atoms[j][1], p[2] - atoms[j][2]) < reach) pairs.push([i, j]); });
  return pairs;
}

/** Strain at a tension (N/m) before breaking. */
export const strainAt = (load: number) => (STIFF - Math.sqrt(Math.max(0, STIFF ** 2 + 4 * STIFF3 * load))) / (-2 * STIFF3);
