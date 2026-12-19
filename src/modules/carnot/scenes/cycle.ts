// Lanjut level: a Carnot cycle of 0.1 mol of a monatomic ideal gas on a P-V diagram, V1 = 1.000 L fixed. Static scene. The
// corner states, the heats and the work come from carnotCycle(). The curves are sampled from the same physics: isotherms from
// P V = n R T, adiabats from T V^(gamma - 1) = constant with P = n R T / V, so they pass exactly through the corner states. Both
// axes start at zero and rescale with the settings (tick labels are drawn); the enclosed area is the net work.
import { formatFixed, formatNumber } from '../../../core/format';
import { GAMMA, carnotCycle } from '../../../core/physics/carnot';
import type { CarnotCycle } from '../../../core/physics/carnot';
import { GAS_CONSTANT } from '../../../core/physics/thermo';
import { arrowPoints, svgEl } from '../../../core/svg';
import type { Readout, Scene } from '../../../core/types';
import { COLORS, joule, mountSvg, niceStep, percent, px, sig4 } from './view';

const MOLES = 0.1;
const V1 = 0.001; // m^3 (1.000 L)
const GRAPH = { x0: 56, x1: 386, top: 34, bottom: 222 };
const SAMPLES = 48;

export interface CycleValues {
  /** Hot reservoir temperature, K. */
  hot: number;
  /** Cold reservoir temperature, K. */
  cold: number;
  /** Isothermal expansion ratio V2/V1, passed as a string by the choice slider ('1.5', '2', '3', '4'). */
  ratio: string;
}

/** Pure physics for this scene (core/physics/carnot.ts): 0.1 mol, V1 = 1.000 L. */
export function computeCycle({ hot, cold, ratio }: CycleValues): CarnotCycle {
  return carnotCycle(MOLES, hot, cold, V1, Number(ratio));
}

/** Pressure in Pa on an isotherm at temperature t (K) and volume v (m^3). */
const isothermPressure = (t: number, v: number): number => (MOLES * GAS_CONSTANT * t) / v;

/** Pressure in Pa on the adiabat through (t0, v0) at volume v: T = t0 (v0 / v)^(gamma - 1), P = n R T / v. */
const adiabatPressure = (t0: number, v0: number, v: number): number => isothermPressure(t0 * (v0 / v) ** (GAMMA - 1), v);

export function createScene(host: HTMLElement): Scene<CycleValues> {
  const { root, svg } = mountSvg(host, 'Diagram tekanan terhadap volume untuk siklus Carnot: dua isoterm, dua adiabat, dan luas siklus sebagai kerja');

  const grid = svgEl('g');
  const faint = svgEl('g');
  const area = svgEl('polygon', { fill: COLORS.work, 'fill-opacity': 0.22 });
  const segments = [COLORS.hot, COLORS.adiabat, COLORS.cold, COLORS.adiabat].map((color, i) =>
    svgEl('polyline', { fill: 'none', stroke: color, 'stroke-width': 2.5, 'stroke-linejoin': 'round', ...(i % 2 ? { 'stroke-dasharray': '6 3' } : {}) }),
  );
  const heads = segments.map((_, i) => svgEl('polygon', { fill: [COLORS.hot, COLORS.adiabat, COLORS.cold, COLORS.adiabat][i] }));
  const dots = segments.map(() => svgEl('circle', { r: 3.5, fill: '#facc15', stroke: '#0b1220', 'stroke-width': 1 }));
  const labels = segments.map(() => svgEl('text', { class: 'cn-strong cn-halo' }));
  const tempText = svgEl('text', { class: 'cn-text', x: 390, y: 28, 'text-anchor': 'end' });
  const heatLine = svgEl('text', { class: 'cn-text', x: 10, y: 262 });
  const workLine = svgEl('text', { class: 'cn-text', x: 10, y: 276 });
  svg.append(
    svgEl('text', { class: 'cn-muted', x: 10, y: 14 }, 'Siklus Carnot, 0,1 mol gas monoatomik'),
    tempText,
    grid, faint, area, ...segments, ...heads,
    svgEl('line', { class: 'cn-axis', x1: GRAPH.x0, y1: GRAPH.top - 4, x2: GRAPH.x0, y2: GRAPH.bottom }),
    svgEl('line', { class: 'cn-axis', x1: GRAPH.x0, y1: GRAPH.bottom, x2: GRAPH.x1 + 4, y2: GRAPH.bottom }),
    svgEl('text', { class: 'cn-muted', x: 6, y: 24 }, 'P (kPa)'),
    svgEl('text', { class: 'cn-muted', x: GRAPH.x1, y: 246, 'text-anchor': 'end' }, 'V (L)'),
    ...dots, ...labels,
    heatLine, workLine,
    svgEl('text', { class: 'cn-muted', x: 10, y: 292 }, 'Merah: isoterm Th · Biru: isoterm Tc · Ungu: adiabat · Hijau: W'),
  );

  let readout: Readout;

  function update(values: CycleValues): Readout {
    const { hot, cold } = values;
    const r = computeCycle(values);
    const [s1, s2, s3, s4] = r.states;

    // Axes: V in liters from 0, P in kPa from 0, each up to a round number above the largest value.
    const vStep = niceStep(s3.volume * 1000 * 1.05);
    const vMax = Math.ceil((s3.volume * 1000 * 1.05) / vStep) * vStep;
    const pStep = niceStep((s1.pressure / 1000) * 1.08, 4);
    const pMax = Math.ceil(((s1.pressure / 1000) * 1.08) / pStep) * pStep;
    const xOf = (v: number): number => GRAPH.x0 + ((v * 1000) / vMax) * (GRAPH.x1 - GRAPH.x0);
    const yOf = (p: number): number => GRAPH.bottom - (p / 1000 / pMax) * (GRAPH.bottom - GRAPH.top);
    const point = (v: number, p: number): string => `${px(xOf(v))},${px(yOf(p))}`;

    grid.replaceChildren();
    for (let i = 1; i * vStep <= vMax + 1e-9; i += 1) {
      const x = xOf((i * vStep) / 1000);
      grid.append(
        svgEl('line', { class: 'cn-grid', x1: px(x), x2: px(x), y1: GRAPH.top, y2: GRAPH.bottom }),
        svgEl('text', { class: 'cn-muted', x: px(x), y: GRAPH.bottom + 12, 'text-anchor': 'middle' }, formatNumber(i * vStep, 2)),
      );
    }
    for (let i = 1; i * pStep <= pMax + 1e-9; i += 1) {
      const y = yOf(i * pStep * 1000);
      grid.append(
        svgEl('line', { class: 'cn-grid', x1: GRAPH.x0, x2: GRAPH.x1, y1: px(y), y2: px(y) }),
        svgEl('text', { class: 'cn-muted', x: GRAPH.x0 - 4, y: px(y + 3.5), 'text-anchor': 'end' }, formatNumber(i * pStep, 2)),
      );
    }
    grid.append(svgEl('text', { class: 'cn-muted', x: GRAPH.x0 - 4, y: GRAPH.bottom + 12, 'text-anchor': 'end' }, '0'));

    // Faint full isotherms of both reservoirs across the visible range.
    faint.replaceChildren();
    for (const [t, color] of [[hot, COLORS.hot], [cold, COLORS.cold]] as const) {
      const vStart = Math.max((MOLES * GAS_CONSTANT * t) / (pMax * 1000), (vMax / 1000) * 0.002);
      const pts: string[] = [];
      for (let i = 0; i <= SAMPLES * 2; i += 1) {
        const v = vStart + ((vMax / 1000 - vStart) * i) / (SAMPLES * 2);
        pts.push(point(v, isothermPressure(t, v)));
      }
      faint.append(svgEl('polyline', { points: pts.join(' '), fill: 'none', stroke: color, 'stroke-width': 1, opacity: 0.35 }));
    }

    // The four branches, each sampled from its own law.
    const branch = (va: number, vb: number, pressure: (v: number) => number): [number, number][] =>
      Array.from({ length: SAMPLES + 1 }, (_, i) => {
        const v = va + ((vb - va) * i) / SAMPLES;
        return [v, pressure(v)];
      });
    const branches = [
      branch(s1.volume, s2.volume, (v) => isothermPressure(hot, v)),
      branch(s2.volume, s3.volume, (v) => adiabatPressure(hot, s2.volume, v)),
      branch(s3.volume, s4.volume, (v) => isothermPressure(cold, v)),
      branch(s4.volume, s1.volume, (v) => adiabatPressure(cold, s4.volume, v)),
    ];
    branches.forEach((pts, i) => {
      segments[i].setAttribute('points', pts.map(([v, p]) => point(v, p)).join(' '));
      // direction arrowhead at the middle of the branch, along the curve on screen
      const [va, pa] = pts[SAMPLES / 2 - 2];
      const [vb, pb] = pts[SAMPLES / 2 + 2];
      const ax = xOf(va), ay = yOf(pa), bx = xOf(vb), by = yOf(pb);
      const len = Math.hypot(bx - ax, by - ay);
      const mx = (ax + bx) / 2, my = (ay + by) / 2;
      heads[i].setAttribute('points', len > 0.5 ? arrowPoints(mx - ((bx - ax) / len) * 6, my - ((by - ay) / len) * 6, mx + ((bx - ax) / len) * 6, my + ((by - ay) / len) * 6, 0.1) : '');
    });
    area.setAttribute('points', branches.flatMap((pts) => pts.map(([v, p]) => point(v, p))).join(' '));

    // Corner dots and numbers: 1 and 4 to the left, 2 and 3 to the right of their points, all outside the cycle.
    r.states.forEach((s, i) => {
      const x = xOf(s.volume);
      const y = yOf(s.pressure);
      dots[i].setAttribute('cx', px(x));
      dots[i].setAttribute('cy', px(y));
      const leftSide = i === 0 || i === 3;
      labels[i].setAttribute('x', px(x + (leftSide ? -7 : 7)));
      // state 4 is the lower-left corner: its number goes below-left, outside the cycle
      labels[i].setAttribute('y', px(i === 3 ? (y > GRAPH.bottom - 15 ? y - 8 : y + 13) : Math.max(GRAPH.top + 8, y - 5)));
      labels[i].setAttribute('text-anchor', leftSide ? 'end' : 'start');
      labels[i].textContent = String(i + 1);
    });

    tempText.textContent = `Th = ${formatFixed(hot, 0)} K, Tc = ${formatFixed(cold, 0)} K, V₂/V₁ = ${formatNumber(Number(values.ratio), 1)}`;
    heatLine.textContent = `Qh (isoterm Th) = ${joule(r.heatIn)} J, Qc (isoterm Tc) = ${joule(r.heatOut)} J`;
    workLine.textContent = `W = Qh − Qc = ${joule(r.work)} J, η = W/Qh = ${percent(r.efficiency)} %`;

    const state = (s: CarnotCycle['states'][number]) => `${sig4(s.pressure / 1000)} kPa; ${sig4(s.volume * 1000)} L; ${formatFixed(s.temperature, 0)} K`;
    const nR = `${formatFixed(MOLES, 1)} × ${formatFixed(GAS_CONSTANT, 4)}`;
    readout = {
      formulaHtml:
        `Q<sub>h</sub> = n R T<sub>h</sub> ln(V<sub>2</sub>/V<sub>1</sub>) = ${nR} × ${formatFixed(hot, 0)} × ln(${sig4(s2.volume * 1000)}/${sig4(s1.volume * 1000)}) = <b>${joule(r.heatIn)} J</b><br>` +
        `Q<sub>c</sub> = n R T<sub>c</sub> ln(V<sub>3</sub>/V<sub>4</sub>) = ${nR} × ${formatFixed(cold, 0)} × ln(${sig4(s3.volume * 1000)}/${sig4(s4.volume * 1000)}) = <b>${joule(r.heatOut)} J</b><br>` +
        `W = Q<sub>h</sub> − Q<sub>c</sub> = <b>${joule(r.work)} J</b>; η = W / Q<sub>h</sub> = 1 − T<sub>c</sub>/T<sub>h</sub> = <b>${percent(r.efficiency)} %</b>`,
      items: [
        { label: 'Keadaan 1 (P; V; T)', value: state(s1) },
        { label: 'Keadaan 2 (P; V; T)', value: state(s2) },
        { label: 'Keadaan 3 (P; V; T)', value: state(s3) },
        { label: 'Keadaan 4 (P; V; T)', value: state(s4) },
        { label: 'Kalor masuk pada isoterm Th (Qh)', value: joule(r.heatIn), unit: 'J' },
        { label: 'Kalor keluar pada isoterm Tc (Qc)', value: joule(r.heatOut), unit: 'J' },
        { label: 'Kerja bersih (W = Qh − Qc = luas siklus)', value: joule(r.work), unit: 'J' },
        { label: 'Efisiensi (η = W/Qh = 1 − Tc/Th)', value: percent(r.efficiency), unit: '%' },
      ],
      note:
        'Kalor hanya masuk dan keluar pada kedua isoterm; pada adiabat Q = 0. Luas daerah hijau adalah kerja bersih per siklus. Skala kedua sumbu berubah mengikuti pengaturan, jadi bacalah angka pada sumbu. Suhu dalam kelvin.',
    };
    return readout;
  }

  return {
    update,
    tick: () => readout,
    reset() {},
    destroy() {
      root.remove();
    },
  };
}
