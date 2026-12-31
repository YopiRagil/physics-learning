// From an earthquake to a tsunami at the coast. Distances are in km and times in s unless a name says otherwise.
// Axis x points from the epicentre (x = 0) to the coast (x = distance); axis s runs along the coast.
// Sources: docs/specs/2026-12-31-tsunami-design.md.
import { arrivalTimes } from './seismic';

export const G = 9.81; // m/s2
export const RIGIDITY = 3e10; // Pa, a typical value for the crust
export const SHORE_DEPTH = 10; // m, where the height near the coast is given
const WATER = 1025; // kg/m3, sea water

/** Seismic moment in N m from the moment magnitude (IASPEI standard form). */
export const seismicMoment = (magnitude: number): number => 10 ** (1.5 * magnitude + 9.1);

/** Mean length and width (km) of a subduction rupture, Strasser et al. (2010). */
export const ruptureSize = (magnitude: number): { length: number; width: number } => ({
  length: 10 ** (-2.477 + 0.585 * magnitude),
  width: 10 ** (-0.882 + 0.351 * magnitude),
});

export interface Quake {
  magnitude: number;
  /** Depth of the hypocentre, km. */
  focus: number;
  /** Dip of the fault toward the coast, degrees. */
  dip: number;
  /** Direction of slip on the fault, degrees: 90 thrust, -90 normal, 0 or 180 sideways. */
  rake: number;
}

export interface Fault {
  length: number;
  width: number;
  /** Mean slip, m. */
  slip: number;
  moment: number;
  /** Upper and lower edge: x and depth, km. */
  top: { x: number; depth: number };
  bottom: { x: number; depth: number };
}

const RAD = Math.PI / 180;
const MIN_TOP = 1; // km below the sea floor

/** Rectangular fault through the hypocentre, centred on it unless its upper edge would then stick out of the sea floor. */
export function faultOf(quake: Quake): Fault {
  const { length, width } = ruptureSize(quake.magnitude);
  const moment = seismicMoment(quake.magnitude);
  const [sin, cos] = [Math.sin(quake.dip * RAD), Math.cos(quake.dip * RAD)];
  const topDepth = Math.max(MIN_TOP, quake.focus - (width / 2) * sin);
  const up = (quake.focus - topDepth) / sin; // from the hypocentre to the upper edge, along the fault
  const down = width - up;
  return {
    length,
    width,
    moment,
    slip: moment / (RIGIDITY * length * width * 1e6),
    top: { x: -up * cos, depth: topDepth },
    bottom: { x: down * cos, depth: quake.focus + down * sin },
  };
}

/** Vertical displacement of the surface for unit slip, Okada (1985) equations 25, 26, 28-30, with lambda = mu.
 *  Origin above the lower corner of the fault, x along strike, y up-dip, d depth of the lower edge. */
export function okadaUz(x: number, y: number, d: number, dip: number, length: number, width: number): { strike: number; dip: number } {
  const sin = Math.sin(dip * RAD);
  const cos = Math.abs(dip) === 90 ? 0 : Math.cos(dip * RAD);
  const p = y * cos + d * sin;
  const q = y * sin - d * cos;
  const term = (xi: number, eta: number) => {
    const R = Math.hypot(xi, eta, q);
    const dt = eta * sin - q * cos;
    const X = Math.hypot(xi, q);
    const nearLine = R + eta < 1e-9; // the point lies on the line of an edge
    const overEta = nearLine ? 0 : 1 / (R + eta);
    const lnEta = nearLine ? -Math.log(R - eta) : Math.log(R + eta);
    const overXi = R + xi < 1e-9 ? 0 : 1 / (R + xi);
    const angle = q === 0 ? 0 : Math.atan((xi * eta) / (q * R));
    let i4: number;
    let i5: number;
    if (cos === 0) {
      i4 = (-0.5 * q) / (R + dt);
      i5 = (-0.5 * xi * sin) / (R + dt);
    } else {
      i4 = (0.5 / cos) * (Math.log(R + dt) - sin * lnEta);
      i5 = xi === 0 ? 0 : (1 / cos) * Math.atan((eta * (X + q * cos) + X * (R + X) * sin) / (xi * (R + X) * cos));
    }
    return {
      strike: (dt * q * overEta) / R + q * sin * overEta + i4 * sin,
      dip: (dt * q * overXi) / R + sin * angle - i5 * sin * cos,
    };
  };
  const [a, b, c, e] = [term(x, p), term(x, p - width), term(x - length, p), term(x - length, p - width)];
  const sum = (k: 'strike' | 'dip') => -(a[k] - b[k] - c[k] + e[k]) / (2 * Math.PI);
  return { strike: sum('strike'), dip: sum('dip') };
}

/** Vertical movement of the sea floor in m at x (toward the coast) and s (along it, 0 at the middle of the fault). */
export function seabedLift(quake: Quake, fault: Fault, x: number, s: number): number {
  const u = okadaUz(s + fault.length / 2, fault.bottom.x - x, fault.bottom.depth, quake.dip, fault.length, fault.width);
  return fault.slip * (Math.cos(quake.rake * RAD) * u.strike + Math.sin(quake.rake * RAD) * u.dip);
}

/** Weights of the water's smoothing filter 1/cosh(kh) (Kajiura 1963) on points `step` km apart, for a depth in m: the surface does
 *  not copy details of the sea floor that are narrow compared with the depth. */
export function smoothing(ocean: number, step: number): number[] {
  const h = ocean / 1000;
  const n = Math.ceil((4 * h) / step);
  const w = Array.from({ length: 2 * n + 1 }, (_, i) => 1 / Math.cosh((Math.PI * (i - n) * step) / (2 * h)));
  const sum = w.reduce((a, b) => a + b, 0);
  return w.map((v) => v / sum);
}

/** How far from the fault the sea floor still moves clearly, km: a deep fault moves an area much wider than itself. */
export const reachOf = (quake: Quake, fault: Fault): { across: number; along: number } => ({
  across: Math.max(fault.width, 1.2 * quake.focus),
  along: Math.max(0.75 * fault.length, 0.5 * fault.length + 0.8 * quake.focus),
});

/** Largest rise and fall of the sea floor itself, m. */
export function seabedRange(quake: Quake, fault: Fault): { up: number; down: number } {
  let [up, down] = [0, 0];
  const { across, along } = reachOf(quake, fault);
  const from = fault.top.x - across;
  const span = fault.bottom.x + across - from;
  for (let j = 0; j <= 30; j += 1) {
    for (let i = 0; i <= 400; i += 1) {
      const u = seabedLift(quake, fault, from + (span * i) / 400, (j / 15 - 1) * along);
      up = Math.max(up, u);
      down = Math.min(down, u);
    }
  }
  return { up, down };
}

/** Rise of the water surface just after the quake, m: the sea floor movement across the fault, smoothed by the water. */
export function surfaceLift(quake: Quake, fault: Fault, ocean: number, x: number, s: number, step: number, weights: number[]): number {
  const n = (weights.length - 1) / 2;
  let sum = 0;
  for (let i = -n; i <= n; i += 1) sum += weights[i + n] * seabedLift(quake, fault, x + i * step, s);
  return sum;
}

/** Example sea: flat floor out to the foot of the slope, then an even slope up to the shoreline. */
export interface Sea {
  distance: number;
  /** Depth at the epicentre, m. */
  ocean: number;
  /** Width of the slope as a share (0..1) of the distance; see seaOf. */
  slope: number;
}

/** Sea with a slope of a given width in km; the slope never starts beyond the epicentre. */
export const seaOf = (distance: number, ocean: number, slopeKm: number): Sea => ({ distance, ocean, slope: Math.min(1, slopeKm / distance) });

export function seaDepthAt(x: number, sea: Sea): number {
  const foot = sea.distance * (1 - sea.slope);
  return x <= foot ? sea.ocean : Math.max(0, (sea.ocean * (sea.distance - x)) / (sea.distance * sea.slope));
}

/** Long-wave speed, m/s, for a depth in m. */
export const waveSpeed = (depth: number): number => Math.sqrt(G * depth);

/** Travel time in s from x = 0 to x (negative on the ocean side). Exact, also up to the shoreline. */
export function travelTime(x: number, sea: Sea): number {
  const foot = sea.distance * (1 - sea.slope);
  const c = waveSpeed(sea.ocean);
  if (x <= foot) return (x * 1000) / c;
  return (foot * 1000) / c + segmentTime(Math.min(x, sea.distance) - foot, sea.ocean, seaDepthAt(x, sea));
}

/** Time over a stretch of `km` whose depth changes evenly: the mean speed is the average of the speeds at the two ends. */
export const segmentTime = (km: number, from: number, to: number): number => (km * 1000) / ((waveSpeed(from) + waveSpeed(to)) / 2);

/** Where a wave that leaves x = 0 is after t seconds: the inverse of travelTime. */
export function positionAt(t: number, sea: Sea): number {
  const foot = sea.distance * (1 - sea.slope);
  const c = waveSpeed(sea.ocean);
  const footTime = (foot * 1000) / c;
  if (t <= footTime) return (c * t) / 1000;
  const full = travelTime(sea.distance, sea) - footTime;
  const left = Math.max(0, 1 - (t - footTime) / full); // speed falls evenly in time on an even slope
  return sea.distance - sea.distance * sea.slope * left * left;
}

/** Growth of a wave in shallower water (Green's law), stopped at SHORE_DEPTH where the law no longer holds. */
export const greenFactor = (from: number, to: number): number => (Math.max(from, SHORE_DEPTH) / Math.max(to, SHORE_DEPTH)) ** 0.25;

/** Loss of height by sideways spreading on the axis of a beam (paraxial wave), after `km` km. */
export const spreadFactor = (km: number, length: number, width: number): number => (1 + (km / rayleigh(length, width)) ** 2) ** -0.25;
const rayleigh = (length: number, width: number): number => (Math.PI * (length / 2) ** 2) / (2 * width);

export interface Source {
  fault: Fault;
  /** Row along the coast (s, km) that the cross-section and the tide gauge use. */
  row: number;
  /** Largest movement of the sea floor on that row, m (negative: down), and where it is. */
  lift: number;
  at: number;
  /** Size of the patch that moved by more than half of that, km. */
  long: number;
  wide: number;
  /** Largest rise and fall anywhere, m. */
  up: number;
  down: number;
  profile: (x: number) => number;
}

/** Finds the part of the sea that moves most. Only water counts, so the search stops short of the coast. */
export function sourceOf(quake: Quake, sea: Sea): Source {
  const { ocean } = sea;
  const fault = faultOf(quake);
  const { across: reach, along } = reachOf(quake, fault);
  const [from, to] = [fault.top.x - reach, Math.min(fault.bottom.x + reach, 0.9 * sea.distance)];
  const step = (to - from) / 90;
  const fine = ocean / 2000;
  const weights = smoothing(ocean, fine);
  const lift = (x: number, s: number) => surfaceLift(quake, fault, ocean, x, s, fine, weights);
  let [up, down] = [0, 0];
  const best = (s: number) => {
    let found = { x: 0, u: 0 };
    for (let x = from; x <= to; x += step) {
      const u = lift(x, s);
      up = Math.max(up, u);
      down = Math.min(down, u);
      if (Math.abs(u) > Math.abs(found.u)) found = { x, u };
    }
    return found;
  };
  let row = 0;
  let peak = best(0);
  const middle = peak;
  for (let i = -24; i <= 24; i += 1) {
    const s = (i / 24) * along;
    const found = best(s);
    if (Math.abs(found.u) > Math.abs(peak.u) * 1.0001) [row, peak] = [s, found];
  }
  // a rupture that is almost even along its length is best seen in the middle
  if (Math.abs(middle.u) > 0.8 * Math.abs(peak.u)) [row, peak] = [0, middle];
  // refine the position
  for (let x = peak.x - step, end = Math.min(to, peak.x + step); x <= end; x += step / 12) {
    const u = lift(x, row);
    if (Math.abs(u) > Math.abs(peak.u)) peak = { x, u };
  }
  const half = (f: (d: number) => number, limit: number) => {
    let d = 0;
    while (d < limit && f(d) / peak.u > 0.5) d += limit / 160;
    return d;
  };
  const long = half((d) => lift(peak.x, row + d), 3 * along) + half((d) => lift(peak.x, row - d), 3 * along);
  const wide = half((d) => lift(peak.x + d, row), 2 * reach) + half((d) => lift(peak.x - d, row), 2 * reach);
  return { fault, row, lift: peak.u, at: peak.x, long, wide, up, down, profile: (x) => lift(x, row) };
}

const PER_WIDTH = 11; // cells across the patch that moved
const FRAMES = 150;
export const SECTION = 140; // points of the stored cross-section
export const MESH = { x: 42, s: 18 }; // stored points of the sea surface

/** Linear long waves (shallow-water equations) on a staggered grid, evenly spaced in travel time across the slope, so a wave
 *  keeps the same number of cells while it slows down. The ocean sides let waves leave; the coast, in water SHORE_DEPTH deep,
 *  throws them back. `detail` makes the grid finer to check that the result has settled. */
export function createWaveField(quake: Quake, sea: Sea, source: Source, detail = 1) {
  const c0 = waveSpeed(sea.ocean);
  const { fault } = source;
  const cell = Math.max(1.5, sea.distance / 400, Math.min(source.wide / PER_WIDTH, sea.distance / 30, 14)) / detail; // km over the deep sea
  const tauStep = (cell * 1000) / c0;
  const left = fault.top.x - Math.max(40, 0.9 * source.wide);
  const end = sea.distance - (sea.distance * sea.slope * SHORE_DEPTH) / sea.ocean;
  const [tau0, tau1] = [travelTime(left, sea), travelTime(end, sea)];
  const nx = Math.ceil((tau1 - tau0) / tauStep);
  const stepTau = (tau1 - tau0) / nx;
  const half = fault.length / 2 + Math.max(60, 1.2 * source.wide);
  const ny = Math.ceil((2 * half) / Math.max(cell, fault.length / (90 * detail)));
  const dy = (2 * half) / ny;
  const edge = Array.from({ length: nx + 1 }, (_, i) => positionAt(tau0 + i * stepTau, sea));
  const xs = Array.from({ length: nx }, (_, i) => (edge[i] + edge[i + 1]) / 2);
  const ss = Array.from({ length: ny }, (_, j) => -half + (j + 0.5) * dy);
  const depth = xs.map((x) => seaDepthAt(x, sea));
  const faceDepth = edge.map((x) => Math.max(SHORE_DEPTH, seaDepthAt(x, sea)));
  const eta = new Float64Array(nx * ny);

  // start: sea floor movement on an even line of points per row, smoothed by the water, then read off at the cells
  const fine = Math.max(sea.ocean / 2000, cell / 4);
  const weights = smoothing(sea.ocean, fine);
  const reach = (weights.length - 1) / 2;
  const from = left - (reach + 1) * fine;
  const count = Math.ceil((Math.min(end, fault.bottom.x + 2 * fault.width) - from) / fine) + reach + 2;
  const floor = new Float64Array(count);
  ss.forEach((s, j) => {
    for (let k = 0; k < count; k += 1) floor[k] = seabedLift(quake, fault, from + k * fine, s);
    xs.forEach((x, i) => {
      const at = (x - from) / fine;
      const k = Math.floor(at);
      if (k + reach + 1 >= count) return;
      let [a, b] = [0, 0];
      for (let n = -reach; n <= reach; n += 1) {
        a += weights[n + reach] * floor[k + n];
        b += weights[n + reach] * floor[k + n + 1];
      }
      eta[i * ny + j] = a + (b - a) * (at - k);
    });
  });
  let energy = 0; // J
  for (let i = 0; i < nx; i += 1) for (let j = 0; j < ny; j += 1) energy += 0.5 * WATER * G * eta[i * ny + j] ** 2 * (edge[i + 1] - edge[i]) * dy * 1e6;

  const mx = new Float64Array((nx + 1) * ny);
  const my = new Float64Array(nx * (ny + 1));
  const dt = 0.6 / Math.hypot(1 / stepTau, c0 / (dy * 1000)); // within the stability limit
  const row = Math.min(ny - 1, Math.max(0, Math.round((source.row + half) / dy - 0.5)));
  const pull = Array.from({ length: nx }, (_, i) => (i ? (dt * G * faceDepth[i]) / ((xs[i] - xs[i - 1]) * 1000) : 0));
  const side = depth.map((h) => (dt * G * h) / (dy * 1000));
  const speed = depth.map(waveSpeed);
  let time = 0;

  function step(): void {
    for (let j = 0; j < ny; j += 1) mx[j] = -c0 * eta[j];
    for (let i = 1; i < nx; i += 1) {
      const k = pull[i];
      const o = i * ny;
      for (let j = 0; j < ny; j += 1) mx[o + j] -= k * (eta[o + j] - eta[o - ny + j]);
    }
    for (let i = 0; i < nx; i += 1) {
      const o = i * (ny + 1);
      const e = i * ny;
      for (let j = 1; j < ny; j += 1) my[o + j] -= side[i] * (eta[e + j] - eta[e + j - 1]);
      my[o] = -speed[i] * eta[e];
      my[o + ny] = speed[i] * eta[e + ny - 1];
    }
    const ky = dt / (dy * 1000);
    for (let i = 0; i < nx; i += 1) {
      const kx = dt / ((edge[i + 1] - edge[i]) * 1000);
      const o = i * (ny + 1);
      const e = i * ny;
      for (let j = 0; j < ny; j += 1) eta[e + j] -= kx * (mx[e + ny + j] - mx[e + j]) + ky * (my[o + j + 1] - my[o + j]);
    }
    time += dt;
  }

  return {
    xs,
    nx,
    ny,
    half,
    left,
    end,
    row,
    eta,
    energy,
    dt,
    step,
    get time() {
      return time;
    },
    /** Water level at the coast end of the source's row. */
    gauge: () => eta[(nx - 1) * ny + row],
  };
}

export const ROUGHNESS = 0.03; // Manning coefficient, an example for a built-up coast

/** Estimated farthest reach over flat land in m for a water height in m at the shoreline (empirical, see the spec). */
export const inundation = (height: number): number => (height > 0 ? (0.06 * height ** 1.33) / ROUGHNESS ** 2 : 0);

/** Water on land from the level at the shoreline, a sketch between two facts: it never passes the estimated reach, and it advances
 *  no faster than a long wave of that height. It drains more slowly than it came. Returns [front in m, depth at the shoreline in m]. */
function landFlow(levels: number[], dt: number): [number, number][] {
  let [front, depth] = [0, 0];
  return levels.map((level) => {
    const goal = inundation(level);
    if (goal > front) front = Math.min(goal, front + waveSpeed(level) * dt);
    else front = Math.max(goal, front - 1.5 * dt);
    depth = front > 0 ? Math.max(level, depth * Math.exp(-dt / 240)) : 0;
    return [front, depth];
  });
}

export interface Simulation {
  quake: Quake;
  sea: Sea;
  source: Source;
  left: number;
  end: number;
  half: number;
  /** Seconds covered. */
  duration: number;
  /** FRAMES + 1 pictures, evenly spaced in time: the source's row (SECTION points) and the surface (MESH.x by MESH.s). */
  section: Float32Array[];
  mesh: Float32Array[];
  /** Water on land at the same times: front (m) and depth at the shoreline (m) in turn, for the row and for each MESH.s. */
  landRow: Float32Array[];
  landMesh: Float32Array[];
  /** Water level at the coast, evenly spaced over the duration. */
  gauge: number[];
  /** Highest and lowest level at the coast (m) and when (s after the quake). */
  crest: { height: number; time: number };
  trough: { height: number; time: number };
  /** First clear change at the coast: a tenth of the largest one; up or down. */
  first: { time: number; up: boolean };
  /** Seconds for the ray from the place that moved most to the shoreline. */
  ray: number;
  /** Energy of the raised water, J. */
  energy: number;
}

let last: { key: string; result: Simulation } | null = null;

export function simulate(quake: Quake, sea: Sea, detail = 1): Simulation {
  const key = JSON.stringify([quake, sea, detail]);
  if (last?.key === key) return last.result;
  const source = sourceOf(quake, sea);
  const field = createWaveField(quake, sea, source, detail);
  const ray = travelTime(sea.distance, sea) - travelTime(source.at, sea);
  const duration = 1.12 * ray + (1500 * source.wide) / waveSpeed(sea.ocean);
  const rest = segmentTime(sea.distance - field.end, SHORE_DEPTH, 0); // from the last cell to the shoreline
  const { nx, ny, eta } = field;
  const cellOf = (x: number) => {
    let [low, high] = [0, nx - 1];
    while (low < high) {
      const mid = (low + high) >> 1;
      if (field.xs[mid] < x) low = mid + 1;
      else high = mid;
    }
    return low;
  };
  // cell and share of the next one, for an even mix between cell centres
  const cells = (n: number) =>
    Array.from({ length: n }, (_, i) => {
      const x = field.left + ((field.end - field.left) * i) / (n - 1);
      const b = Math.max(1, cellOf(x));
      const share = (x - field.xs[b - 1]) / (field.xs[b] - field.xs[b - 1]);
      return { a: (b - 1) * ny, b: b * ny, share: Math.min(1, Math.max(0, share)) };
    });
  const level = (c: { a: number; b: number; share: number }, j: number) => eta[c.a + j] * (1 - c.share) + eta[c.b + j] * c.share;
  const [sectionCells, meshCells] = [cells(SECTION), cells(MESH.x)];
  const meshRows = Array.from({ length: MESH.s }, (_, j) => Math.min(ny - 1, Math.round(((ny - 1) * j) / (MESH.s - 1))));
  const section: Float32Array[] = [];
  const mesh: Float32Array[] = [];
  const keep = () => {
    section.push(Float32Array.from(sectionCells, (c) => level(c, field.row)));
    mesh.push(Float32Array.from({ length: MESH.x * MESH.s }, (_, k) => level(meshCells[Math.floor(k / MESH.s)], meshRows[k % MESH.s])));
  };
  const levels: { t: number; y: number }[] = [{ t: 0, y: field.gauge() }];
  keep();
  while (section.length <= FRAMES) {
    field.step();
    levels.push({ t: field.time, y: field.gauge() });
    while (section.length <= FRAMES && field.time >= (duration * section.length) / FRAMES) keep();
  }
  const high = levels.reduce((a, b) => (b.y > a.y ? b : a));
  const low = levels.reduce((a, b) => (b.y < a.y ? b : a));
  const limit = 0.1 * Math.max(high.y, -low.y);
  const early = levels.find((l) => Math.abs(l.y) > limit) ?? levels[0];
  const gauge = Array.from({ length: 241 }, (_, i) => levels[Math.min(levels.length - 1, Math.round((duration * i) / 240 / field.dt))].y);
  const later = (t: number) => (t === 0 ? 0 : t + rest);
  const frameTime = duration / FRAMES;
  const rowFlow = landFlow(section.map((f) => f[SECTION - 1]), frameTime);
  const meshFlow = Array.from({ length: MESH.s }, (_, j) => landFlow(mesh.map((f) => f[(MESH.x - 1) * MESH.s + j]), frameTime));
  const result: Simulation = {
    quake,
    sea,
    source,
    left: field.left,
    end: field.end,
    half: field.half,
    duration,
    section,
    mesh,
    landRow: rowFlow.map((v) => Float32Array.from(v)),
    landMesh: section.map((_, n) => Float32Array.from(meshFlow.flatMap((flow) => flow[n]))),
    gauge,
    crest: { height: Math.max(0, high.y), time: later(high.t) },
    trough: { height: Math.min(0, low.y), time: later(low.t) },
    first: { time: later(early.t), up: early.y > 0 },
    ray,
    energy: field.energy,
  };
  last = { key, result };
  return result;
}

/** The quick estimate by hand: half of the lift travels to the coast, spreads sideways and grows in shallow water. */
export function estimate(source: Source, sea: Sea): { half: number; spread: number; green: number; height: number } {
  const half = Math.abs(source.lift) / 2;
  const spread = spreadFactor(sea.distance - source.at, source.long, source.wide);
  const green = greenFactor(seaDepthAt(source.at, sea), SHORE_DEPTH);
  return { half, spread, green, height: half * spread * green };
}

/** S waves shake the coast long before the water comes, s. */
export const shakingTime = (quake: Quake, sea: Sea): number => arrivalTimes(Math.hypot(sea.distance, quake.focus)).s;
