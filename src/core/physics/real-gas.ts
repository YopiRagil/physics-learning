/** Real gases with the van der Waals equation: pressure, liquefaction, throttling and the Linde cycle. Units: L, bar, mol, K. */
import { GAS_CONSTANT } from './thermo';

export const R = GAS_CONSTANT / 100; // L bar / (mol K)

export interface Gas {
  name: string;
  a: number; // L² bar / mol²
  b: number; // L / mol
  cv: number; // heat capacity at constant volume of the thin gas, in units of R
}

/** Van der Waals constants from the CRC Handbook, 53rd edition. */
export const GASES: Record<string, Gas> = {
  n2: { name: 'Nitrogen', a: 1.37, b: 0.0387, cv: 2.5 },
  o2: { name: 'Oksigen', a: 1.382, b: 0.03186, cv: 2.5 },
  co2: { name: 'Karbon dioksida', a: 3.6, b: 0.04267, cv: 3.5 },
  h2: { name: 'Hidrogen', a: 0.2476, b: 0.02661, cv: 2.5 },
  he: { name: 'Helium', a: 0.0346, b: 0.0238, cv: 1.5 },
  h2o: { name: 'Air', a: 5.536, b: 0.03049, cv: 3 },
};

/** Critical temperature (K), pressure (bar) and molar volume (L/mol). */
export const critical = ({ a, b }: Gas) => ({ t: (8 * a) / (27 * R * b), p: a / (27 * b * b), v: 3 * b });

/** Smooth van der Waals curve; below the critical temperature it has a loop that nature does not follow. */
export const curve = ({ a, b }: Gas, v: number, t: number) => (R * t) / (v - b) - a / (v * v);

/** Volumes of all states with this pressure, from small to large (one or three). */
function volumes(gas: Gas, p: number, t: number): number[] {
  // p V³ − (p b + R T) V² + a V − a b = 0
  const [B, C, D] = [-(gas.b + (R * t) / p), gas.a / p, (-gas.a * gas.b) / p];
  const q = (3 * C - B * B) / 9;
  const r = (9 * B * C - 27 * D - 2 * B ** 3) / 54;
  const d = q ** 3 + r * r;
  if (d >= 0) {
    const s = Math.sqrt(d);
    return [Math.cbrt(r + s) + Math.cbrt(r - s) - B / 3];
  }
  const angle = Math.acos(Math.max(-1, Math.min(1, r / Math.sqrt(-(q ** 3)))));
  return [2, 1, 0].map((k) => 2 * Math.sqrt(-q) * Math.cos((angle + 2 * Math.PI * k) / 3) - B / 3).sort((x, y) => x - y);
}

export interface Plateau {
  p: number;
  liquid: number;
  vapour: number;
}

const known = new Map<string, Plateau | null>();

/** Pressure and volumes at which liquid and vapour exist together: Maxwell's equal areas. Null at or above the critical temperature. */
export function plateau(gas: Gas, t: number): Plateau | null {
  const top = critical(gas);
  if (t >= top.t * 0.9999) return null;
  const key = `${gas.name} ${t}`;
  const before = known.get(key);
  if (before !== undefined) return before;
  // the smallest and largest pressure of the loop
  const slope = (v: number) => (-R * t) / (v - gas.b) ** 2 + (2 * gas.a) / v ** 3;
  const edge = (from: number, to: number) => {
    let [x, y] = [from, to];
    for (let i = 0; i < 60; i += 1) { const m = (x + y) / 2; if (slope(m) > 0) y = m; else x = m; }
    return x;
  };
  const low = curve(gas, edge(gas.b * 1.0001, top.v), t);
  const high = curve(gas, edge((2 * gas.a) / (R * t), top.v), t);
  let [x, y] = [Math.max(1e-9, low), high];
  let found: Plateau = { p: high, liquid: top.v, vapour: top.v };
  for (let i = 0; i < 60; i += 1) {
    const p = (x + y) / 2;
    const list = volumes(gas, p, t);
    if (list.length < 3) break;
    const [one, , three] = list;
    const area = R * t * Math.log((three - gas.b) / (one - gas.b)) + gas.a * (1 / three - 1 / one) - p * (three - one);
    found = { p, liquid: one, vapour: three };
    if (area > 0) x = p; else y = p;
  }
  if (known.size > 4000) known.clear();
  known.set(key, found);
  return found;
}

/** Pressure in bar as nature gives it: flat while liquid and vapour exist together. */
export function pressure(gas: Gas, v: number, t: number) {
  const flat = plateau(gas, t);
  const mixed = flat !== null && v > flat.liquid && v < flat.vapour;
  return { p: mixed ? flat.p : curve(gas, v, t), mixed, liquid: mixed ? (flat.vapour - v) / (flat.vapour - flat.liquid) : 0, flat };
}

export const idealPressure = (v: number, t: number) => (R * t) / v;

/** Boyle temperature: size and attraction cancel in a thin gas. */
export const boyle = ({ a, b }: Gas) => a / (R * b);

/** Highest inversion temperature: above it a thin gas warms when it is throttled. */
export const inversion = (gas: Gas) => 2 * boyle(gas);

/** Inversion pressure in bar at a temperature; negative outside the region that cools. */
export function inversionPressure(gas: Gas, t: number): number {
  const s = Math.sqrt(t / inversion(gas)); // 1 − b / V
  return s <= 0 || s >= 1 ? -1 : curve(gas, gas.b / (1 - s), t);
}

const enthalpyAt = (gas: Gas, v: number, t: number) => gas.cv * R * t + (R * t * v) / (v - gas.b) - (2 * gas.a) / v;

/** Molar volume of the stable single state. */
function volume(gas: Gas, p: number, t: number): number {
  const list = volumes(gas, p, t);
  if (list.length === 1) return list[0];
  const flat = plateau(gas, t);
  return flat && p > flat.p ? list[0] : list[2];
}

export const enthalpy = (gas: Gas, p: number, t: number) => enthalpyAt(gas, volume(gas, p, t), t);

/** Boiling temperature in K at a pressure below the critical one. */
export function boiling(gas: Gas, p: number): number {
  let [x, y] = [critical(gas).t * 0.25, critical(gas).t * 0.9998];
  for (let i = 0; i < 40; i += 1) { const m = (x + y) / 2; if ((plateau(gas, m)?.p ?? Infinity) > p) y = m; else x = m; }
  return (x + y) / 2;
}

export const OUTLET = 1; // bar

/** Throttling from a pressure and temperature to the outlet pressure: enthalpy stays the same. */
export function throttle(gas: Gas, p: number, t: number) {
  const h = enthalpy(gas, p, t);
  const cold = boiling(gas, OUTLET);
  const flat = plateau(gas, cold);
  if (flat) {
    const [hl, hg] = [enthalpyAt(gas, flat.liquid, cold), enthalpyAt(gas, flat.vapour, cold)];
    if (h < hg) return { t: cold, liquid: Math.min(1, (hg - h) / (hg - hl)) };
  }
  let [x, y] = [cold, 4 * t + 100];
  for (let i = 0; i < 50; i += 1) { const m = (x + y) / 2; if (enthalpy(gas, OUTLET, m) > h) y = m; else x = m; }
  return { t: (x + y) / 2, liquid: 0 };
}

export interface Pass {
  from: number; // K before the valve
  to: number; // K after the valve
  liquid: number;
}

/** Passes through the valve; with a perfect heat exchanger the next portion arrives as cold as the last one left. */
export function passes(gas: Gas, p: number, start: number, exchanger: boolean, most: number): Pass[] {
  const list: Pass[] = [];
  let t = start;
  for (let i = 0; i < (exchanger ? most : 1); i += 1) {
    const out = throttle(gas, p, t);
    list.push({ from: t, to: out.t, liquid: out.liquid });
    if (out.liquid > 0 || out.t >= t - 1e-6) break;
    t = out.t;
  }
  return list;
}

/** Largest share that can leave as liquid once the machine runs steadily: energy balance over the cold part. */
export function linde(gas: Gas, p: number, start: number): number {
  const cold = boiling(gas, OUTLET);
  const flat = plateau(gas, cold);
  if (!flat) return 0;
  const back = enthalpy(gas, OUTLET, start);
  return Math.max(0, (back - enthalpy(gas, p, start)) / (back - enthalpyAt(gas, flat.liquid, cold)));
}
