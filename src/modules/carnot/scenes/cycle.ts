// Lanjut level: a Carnot cycle of 0.1 mol of a monatomic ideal gas on a P-V diagram, V1 = 1.000 L fixed. The
// corner states, the heats and the work come from carnotCycle(). The curves are sampled from the same physics: isotherms from
// P V = n R T, adiabats from T V^(gamma - 1) = constant with P = n R T / V, so they pass exactly through the corner states. Both
// axes start at zero and rescale with the settings (tick labels are drawn); the enclosed area is the net work. Animated: a
// point runs around the cycle while a 3D cylinder on the right shows the same state (gas height proportional to V on the volume
// axis, gas color from Tc to Th) on the hot reservoir, on an insulator or on the cold reservoir. Every step takes the same time.
import { formatFixed, formatNumber } from '../../../core/format';
import { GAMMA, carnotCycle } from '../../../core/physics/carnot';
import type { CarnotCycle } from '../../../core/physics/carnot';
import { GAS_CONSTANT } from '../../../core/physics/thermo';
import { arrowPoints, svgEl } from '../../../core/svg';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, createView3d, type Camera } from '../../../core/view3d';
import { COLORS, joule, mountSvg, niceStep, percent, px, sig4 } from './view';

const MOLES = 0.1;
const V1 = 0.001; // m^3 (1.000 L)
const GRAPH = { x0: 56, x1: 262, top: 34, bottom: 222 };
const SAMPLES = 48;
const STEP_SECONDS = 2.5;
const CYLINDER_RADIUS = 34;
const CYLINDER_HEIGHT = 118;
const STEPS = ['1→2: isoterm Th', '2→3: adiabat', '3→4: isoterm Tc', '4→1: adiabat'];
const STEP_NOTES = ['Qh masuk, T tetap', 'Q = 0, T turun', 'Qc keluar, T tetap', 'Q = 0, T naik'];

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

/** Mixes the cold and hot colors: 0 cold, 1 hot, as "#rrggbb". */
function gasColor(warmth: number): string {
  const cold = [56, 189, 248];
  const hot = [248, 113, 113];
  return `#${cold.map((c, i) => Math.round(c + (hot[i] - c) * warmth).toString(16).padStart(2, '0')).join('')}`;
}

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
  const marker = svgEl('circle', { r: 5.5, fill: '#ffffff', stroke: '#0b1220', 'stroke-width': 1.5 });
  const machine = svgEl('g');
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
    marker, machine,
    heatLine, workLine,
    svgEl('text', { class: 'cn-muted', x: 10, y: 292 }, 'Merah: Th · Biru: Tc · Ungu: adiabat · Hijau: W'),
  );

  const drawText = (layer: SVGElement, cls: string, x: number, y: number, content: string, anchor = 'start', fill?: string) =>
    layer.append(svgEl('text', { class: `${cls} cn-halo`, x, y, 'text-anchor': anchor, ...(fill ? { style: `fill:${fill}` } : {}) }, content));
  const camera: Camera = { cx: 336, cy: 196, scale: 1, yaw: 0, pitch: 0.32 };
  const view = createView3d(camera, drawText);
  let readout: Readout;
  let time = 0;
  /** Filled by update(): the four branches as [V, P] samples and the mapping to the graph. */
  let path: { branches: [number, number][][]; x: (v: number) => number; y: (p: number) => number; vMax: number; hot: number; cold: number };
  const orbit = attachOrbit(svg, camera, () => drawMotion());

  function drawMotion(): void {
    const { branches, x, y, vMax, hot, cold } = path;
    const progress = (time / STEP_SECONDS) % 4;
    const step = Math.floor(progress);
    const at = (progress - step) * SAMPLES;
    const i = Math.min(SAMPLES - 1, Math.floor(at));
    const mix = (a: number, b: number) => a + (b - a) * (at - i);
    const volume = mix(branches[step][i][0], branches[step][i + 1][0]);
    const pressure = mix(branches[step][i][1], branches[step][i + 1][1]);
    const temperature = (pressure * volume) / (MOLES * GAS_CONSTANT);
    marker.setAttribute('cx', px(x(volume)));
    marker.setAttribute('cy', px(y(pressure)));

    // reservoir under the cylinder: hot, insulator, cold, insulator
    const base = [COLORS.hot, '#64748b', COLORS.cold, '#64748b'][step];
    machine.replaceChildren();
    view.cylinder([0, -16, 0], CYLINDER_RADIUS + 9, 13, base, { bias: -300 });
    view.label([0, -10, CYLINDER_RADIUS + 9], 'cn-strong', ['Th', 'isolator', 'Tc', 'isolator'][step], { dy: 4, fill: '#ffffff' });
    const height = Math.max(3, (CYLINDER_HEIGHT * volume * 1000) / vMax);
    view.cylinder([0, 0, 0], CYLINDER_RADIUS, height, gasColor((temperature - cold) / (hot - cold)), { bias: -100, opacity: 0.85 });
    view.cylinder([0, height, 0], CYLINDER_RADIUS, 7, '#cbd5e1', { bias: 0 });
    view.cylinder([0, height + 7, 0], 4, 14, '#94a3b8', { bias: 50 });
    // glass wall
    const ring = (level: number) => Array.from({ length: 33 }, (_, k): [number, number, number] => [CYLINDER_RADIUS * Math.cos((k * Math.PI) / 16), level, CYLINDER_RADIUS * Math.sin((k * Math.PI) / 16)]);
    view.line(ring(CYLINDER_HEIGHT), '#94a3b8', 1, { bias: 200, opacity: 0.8 });
    for (const side of [camera.yaw, camera.yaw + Math.PI]) {
      const wall = (level: number): [number, number, number] => [CYLINDER_RADIUS * Math.cos(side), level, CYLINDER_RADIUS * Math.sin(side)];
      view.line([wall(0), wall(CYLINDER_HEIGHT)], '#94a3b8', 1, { bias: 200, opacity: 0.8 });
    }
    view.paint(machine);
    // heat in on the hot isotherm, out on the cold one
    if (step === 0 || step === 2) {
      const [from, to] = step === 0 ? [232, 214] : [214, 232];
      for (const dx of [-18, 0, 18]) machine.append(svgEl('polygon', { points: arrowPoints(camera.cx + dx, from + 2, camera.cx + dx, to + 2, 3), fill: base }));
    }
    drawText(machine, 'cn-strong', camera.cx, 42, STEPS[step], 'middle');
    drawText(machine, 'cn-muted', camera.cx, 54, STEP_NOTES[step], 'middle');
    drawText(machine, 'cn-text', 392, 262, `P = ${sig4(pressure / 1000)} kPa`, 'end');
    drawText(machine, 'cn-text', 392, 276, `V = ${sig4(volume * 1000)} L`, 'end');
    drawText(machine, 'cn-text', 392, 290, `T = ${formatFixed(temperature, 0)} K`, 'end');
  }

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
    path = { branches, x: xOf, y: yOf, vMax, hot, cold };
    time = 0;
    drawMotion();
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
        'Kalor hanya masuk dan keluar pada kedua isoterm; pada adiabat Q = 0. Luas daerah hijau adalah kerja bersih per siklus. Titik putih dan silinder menunjukkan keadaan gas yang sama; tempo tiap langkah dibuat sama, bukan lama yang sebenarnya. Skala kedua sumbu berubah mengikuti pengaturan, jadi bacalah angka pada sumbu. Suhu dalam kelvin.',
    };
    return readout;
  }

  return {
    update,
    tick(dt) {
      time += dt;
      drawMotion();
      return readout;
    },
    reset() {
      time = 0;
      orbit.reset();
    },
    destroy() {
      root.remove();
    },
  };
}
