// Lanjut level: an aircraft in steady level flight. Lift equals weight, so C_L = W / (q S); drag polar C_D = C_D0 + k C_L^2
// with C_D0 = 0.030 and k = 1 / (pi e AR) (e = 0.8, AR = 8); thrust equals drag. Air density from the standard atmosphere at
// the chosen altitude (core/physics/aerodynamics.ts). Turnable 3D aircraft with lift, weight, thrust and drag arrows on one scale
// (5 px per kN), and the drag-versus-speed U-curve (total, parasite ~ v^2, induced ~ 1/v^2) with the chosen speed and the
// minimum-drag speed. A warning appears when the needed C_L exceeds the linear-model limit (C_L at 12 degrees). Static scene.
import { formatFixed } from '../../../core/format';
import {
  LINEAR_LIFT_LIMIT_DEG,
  airDensity,
  dynamicPressure,
  levelFlight,
  levelFlightSpeed,
  liftCoefficient,
  maxLiftToDrag,
  minimumDragSpeed,
  weight,
} from '../../../core/physics/aerodynamics';
import { createPicture3d } from '../../../core/picture3d';
import { svgEl } from '../../../core/svg';
import type { Readout, Scene } from '../../../core/types';
import type { Vec3, View3d } from '../../../core/view3d';
import { COLORS, WING_AREA, addText, drawAxes, forceItem, forceText, mountSvg, niceStep, px, revolve, sig3, stageSpace } from './view';

/** Zero-lift drag coefficient (rounded, illustrative small aircraft). */
export const CD0 = 0.03;
/** Oswald efficiency factor and aspect ratio (illustrative). */
export const OSWALD = 0.8;
export const ASPECT_RATIO = 8;
/** Induced-drag factor k = 1 / (pi e AR) = 0.04974. */
export const INDUCED_K = 1 / (Math.PI * OSWALD * ASPECT_RATIO);
/** Largest C_L of the linear lift model (C_L at 12 degrees, 1.32). */
export const CL_LIMIT = liftCoefficient(LINEAR_LIFT_LIMIT_DEG);

export interface FlightValues {
  /** Airspeed, m/s. */
  speed: number;
  /** Altitude, m. */
  altitude: number;
  /** Aircraft mass, kg. */
  mass: number;
}

const PLANE = { x: 88, y: 92, half: 50 };
const CHORD_PX = 17; // drawn chord of the wing
const PX_PER_KN = 5;
const GRAPH = { x0: 48, x1: 385, y0: 176, y1: 258 };
const V_MIN = 20;
const V_MAX = 130;

/** Pure physics for this scene. */
export function computeFlight({ speed, altitude, mass }: FlightValues) {
  const rho = airDensity(altitude);
  const w = weight(mass);
  const f = levelFlight(w, rho, speed, WING_AREA, CD0, INDUCED_K);
  return {
    rho,
    weight: w,
    q: dynamicPressure(rho, speed),
    ...f,
    minDragSpeed: minimumDragSpeed(w, rho, WING_AREA, CD0, INDUCED_K),
    maxLD: maxLiftToDrag(CD0, INDUCED_K),
    overLimit: f.liftCoefficient > CL_LIMIT,
  };
}

export function createScene(host: HTMLElement): Scene<FlightValues> {
  const { root, svg } = mountSvg(
    host,
    'Pesawat terbang mendatar dengan panah gaya angkat, berat, gaya dorong, dan hambatan, serta grafik hambatan terhadap laju berbentuk U',
  );
  const layer = svgEl('g');
  svg.append(layer);
  const space = stageSpace(PLANE.x, PLANE.y, -0.3, 0.3);
  let paint: (view: View3d) => void = () => {};
  const picture = createPicture3d(svg, space.camera, (view) => paint(view), 'ae-halo', { yaw: 0.15, pitch: [0.1, 0.35] });
  let readout: Readout;

  /** The aircraft flies to the right (+x); the wing has the aspect ratio of the model, the rest is an illustration. */
  function drawPlane(view: View3d): void {
    const { half } = PLANE;
    const body: [number, number][] = [[-half, 1], [-half * 0.5, 4.5], [0, 8], [half * 0.4, 8.5], [half * 0.75, 7], [half * 0.93, 4], [half, 0.5]];
    revolve(view, [0, 0, 0], 'x', body, '#94a3b8');
    const wing = (x: number, y: number, chord: number, span: number, bias: number) => view.box([x, y, 0], [chord, 2.5, span], '#cbd5e1', { bias });
    wing(4, 8, CHORD_PX, CHORD_PX * ASPECT_RATIO, 40);
    wing(-half + 6, 3, 10, 44, 20);
    // vertical tail and cockpit window
    const tail: Vec3[] = [[-half + 16, 4, 0], [-half + 5, 24, 0], [-half - 3, 24, 0], [-half + 1, 2, 0]];
    view.face(tail, '#64748b', { bias: 60, stroke: COLORS.body });
    view.face([[half * 0.45, 8, 5], [half * 0.72, 5.5, 5], [half * 0.72, 5.5, -5], [half * 0.45, 8, -5]], '#bae6fd', { bias: 60 });
  }

  function draw(values: FlightValues, r: ReturnType<typeof computeFlight>): void {
    layer.replaceChildren();
    const { speed, altitude, mass } = values;
    addText(layer, 'ae-muted', 10, 14, `Terbang mendatar: S = ${WING_AREA} m², C_D0 = 0,030, k = ${formatFixed(INDUCED_K, 5)}`);

    // aircraft and the four forces (one scale): lift = weight, thrust = drag
    const vert = (r.weight / 1000) * PX_PER_KN;
    const horiz = (r.drag / 1000) * PX_PER_KN;
    paint = (view) => {
      const { half } = PLANE;
      drawPlane(view);
      const force = (from: Vec3, to: Vec3, color: string, thickness: number) => view.arrow(from, to, color, thickness, { bias: 500 });
      force([0, 0, 0], [0, vert, 0], COLORS.lift, 5);
      force([0, 0, 0], [0, -vert, 0], COLORS.weight, 5);
      force([half, 0, 0], [half + horiz, 0, 0], COLORS.thrust, 4);
      force([-half, 0, 0], [-half - horiz, 0, 0], COLORS.drag, 4);
      view.label([7, vert - 9, 0], 'ae-strong', `L = ${forceText(r.weight)}`, { anchor: 'start', fill: COLORS.lift });
      view.label([7, -vert + 2, 0], 'ae-strong', `W = ${forceText(r.weight)}`, { anchor: 'start', fill: COLORS.weight });
      view.label([half + 2, -17, 0], 'ae-text', `T = ${forceText(r.drag)}`, { anchor: 'start', fill: COLORS.thrust });
      view.label([-half - 32, -42, 0], 'ae-text', `D = ${forceText(r.drag)}`, { anchor: 'start', fill: COLORS.drag });
    };
    picture.redraw();
    addText(layer, 'ae-small', 10, 40, 'arah terbang →');
    layer.append(svgEl('line', { x1: 10, x2: 10 + 5 * PX_PER_KN, y1: 140, y2: 140, stroke: COLORS.body, 'stroke-width': 2 }));
    addText(layer, 'ae-small', 10 + 5 * PX_PER_KN + 4, 143, '= 5 kN');

    // values column
    const x = 214;
    const rows: [string, string, string?][] = [
      ['ae-text', `h = ${formatFixed(altitude, 0)} m: ρ = ${formatFixed(r.rho, 3)} kg/m³`],
      ['ae-text', `q = ½ρv² = ${sig3(r.q)} Pa`],
      ['ae-text', `C_L = W/(qS) = ${sig3(r.liftCoefficient)}`],
      ['ae-text', `C_D = C_D0 + k C_L² = ${sig3(r.dragCoefficient)}`],
      ['ae-strong', `D = q S C_D = ${forceText(r.drag)} = T`],
      ['ae-text', `parasit ${forceText(r.parasiteDrag)}; induksi ${forceText(r.inducedDrag)}`],
      ['ae-text', `L/D = ${sig3(r.liftToDrag)} (maksimum ${sig3(r.maxLD)})`],
      ['ae-text', `laju hambatan minimum ${sig3(r.minDragSpeed)} m/s`],
    ];
    if (r.overLimit) {
      rows.push(['ae-strong', `⚠ C_L > ${sig3(CL_LIMIT)}: di luar model`, COLORS.warn]);
      rows.push(['ae-small', 'linear (α > 12°); stall tidak dimodelkan', COLORS.warn]);
    } else {
      rows.push(['ae-small', `C_L ≤ ${sig3(CL_LIMIT)}: dalam batas model linear`]);
    }
    rows.forEach(([cls, text, fill], i) => addText(layer, cls === 'ae-text' ? 'ae-col' : cls, x, 27 + i * 12.5, text, 'start', fill));

    // drag-versus-speed U-curve
    addText(layer, 'ae-muted', 216, 161, `Hambatan terhadap laju (h = ${formatFixed(altitude, 0)} m, m = ${formatFixed(mass, 0)} kg)`, 'middle');
    // C_L falls as v rises, so samples beyond the linear-model limit are the slow ones; the limit speed itself is added so the
    // solid (valid) and dashed (C_L > limit) parts meet.
    const limitSpeed = levelFlightSpeed(r.weight, r.rho, WING_AREA, CL_LIMIT);
    const speeds = Array.from({ length: 111 }, (_, i) => V_MIN + ((V_MAX - V_MIN) * i) / 110);
    if (limitSpeed > V_MIN && limitSpeed < V_MAX) speeds.push(limitSpeed);
    speeds.sort((a, b) => a - b);
    const samples = speeds.map((v) => {
      const f = levelFlight(r.weight, r.rho, v, WING_AREA, CD0, INDUCED_K);
      return { v, total: f.drag / 1000, parasite: f.parasiteDrag / 1000, induced: f.inducedDrag / 1000, valid: v >= limitSpeed };
    });
    const top = Math.max(...samples.map((s) => s.total));
    const yStep = niceStep(top, 3);
    const yMax = Math.ceil(top / yStep - 1e-9) * yStep;
    const { sx, sy } = drawAxes(layer, GRAPH, { min: V_MIN, max: V_MAX, step: 20, label: 'v (m/s)' }, { max: yMax, step: yStep, label: 'D (kN)' });
    const valid = samples.filter((s) => s.valid);
    const outside = samples.filter((s) => s.v <= limitSpeed);
    const line = (list: typeof samples, key: 'total' | 'parasite' | 'induced'): string => list.map((s) => `${px(sx(s.v))},${px(sy(s[key]))}`).join(' ');
    const curves: ['total' | 'parasite' | 'induced', string, string][] = [
      ['parasite', COLORS.parasite, 'stroke-width:1.6'],
      ['induced', COLORS.induced, 'stroke-width:1.6'],
      ['total', COLORS.curve, ''],
    ];
    for (const [key, color, width] of curves) {
      if (outside.length > 1) layer.append(svgEl('polyline', { class: 'ae-line', points: line(outside, key), stroke: color, opacity: 0.5, style: `${width};stroke-dasharray:4 3` }));
      if (valid.length > 1) layer.append(svgEl('polyline', { class: 'ae-line', points: line(valid, key), stroke: color, style: width }));
    }
    if (outside.length > 1) addText(layer, 'ae-small', GRAPH.x0 + 4, GRAPH.y0 + 20, `putus: C_L > ${sig3(CL_LIMIT)} (di luar model)`);
    layer.append(
      svgEl('line', { class: 'ae-guide', x1: px(sx(r.minDragSpeed)), x2: px(sx(r.minDragSpeed)), y1: GRAPH.y0, y2: GRAPH.y1 }),
      svgEl('circle', { cx: px(sx(speed)), cy: px(sy(r.drag / 1000)), r: 4.5, fill: COLORS.thrust, stroke: '#0f172a', 'stroke-width': 1 }),
    );
    addText(layer, 'ae-small', sx(r.minDragSpeed) + 3, GRAPH.y0 + 8, `hambatan min ${sig3(r.minDragSpeed)} m/s`);

    // legend
    const legend: [string, string][] = [
      [COLORS.curve, 'total'],
      [COLORS.parasite, 'parasit ∝ v²'],
      [COLORS.induced, 'induksi ∝ 1/v²'],
    ];
    let lx = 12;
    for (const [color, label] of legend) {
      layer.append(svgEl('line', { x1: lx, x2: lx + 14, y1: 290, y2: 290, stroke: color, 'stroke-width': 2.5 }));
      addText(layer, 'ae-small', lx + 18, 293, label);
      lx += 30 + label.length * 5;
    }
    layer.append(svgEl('circle', { cx: lx + 4, cy: 290, r: 3.5, fill: COLORS.thrust, stroke: '#0f172a', 'stroke-width': 1 }));
    addText(layer, 'ae-small', lx + 12, 293, 'laju terpilih');
  }

  return {
    update(values: FlightValues) {
      const r = computeFlight(values);
      draw(values, r);
      const w = forceItem(r.weight);
      const d = forceItem(r.drag);
      const dp = forceItem(r.parasiteDrag);
      const di = forceItem(r.inducedDrag);
      readout = {
        formulaHtml:
          `C<sub>L</sub> = W / (q S) = <b>${sig3(r.liftCoefficient)}</b>; C<sub>D</sub> = C<sub>D0</sub> + k C<sub>L</sub><sup>2</sup> = <b>${sig3(r.dragCoefficient)}</b><br>` +
          `D = q S C<sub>D</sub> = <b>${forceText(r.drag)}</b> (parasit ${forceText(r.parasiteDrag)} + induksi ${forceText(r.inducedDrag)}); L/D = <b>${sig3(r.liftToDrag)}</b>`,
        items: [
          { label: 'Laju udara (v)', value: formatFixed(values.speed, 0), unit: 'm/s' },
          { label: 'Ketinggian (h)', value: formatFixed(values.altitude, 0), unit: 'm' },
          { label: 'Massa jenis udara (ρ, atmosfer standar)', value: formatFixed(r.rho, 3), unit: 'kg/m³' },
          { label: 'Massa pesawat (m)', value: formatFixed(values.mass, 0), unit: 'kg' },
          { label: 'Berat = gaya angkat (W = L)', value: w.value, unit: w.unit },
          { label: 'Tekanan dinamis (q = ½ρv²)', value: sig3(r.q), unit: 'Pa' },
          { label: 'Koefisien gaya angkat perlu (C_L = W/(qS))', value: sig3(r.liftCoefficient) },
          { label: 'Koefisien hambat total (C_D = C_D0 + kC_L²)', value: sig3(r.dragCoefficient) },
          { label: 'Hambatan total = gaya dorong (D = T)', value: d.value, unit: d.unit },
          { label: 'Hambatan parasit (q S C_D0)', value: dp.value, unit: dp.unit },
          { label: 'Hambatan induksi (q S k C_L²)', value: di.value, unit: di.unit },
          { label: 'Perbandingan gaya angkat dan hambatan (L/D)', value: sig3(r.liftToDrag) },
          { label: 'Laju hambatan minimum', value: sig3(r.minDragSpeed), unit: 'm/s' },
          { label: 'L/D maksimum', value: sig3(r.maxLD) },
          { label: 'Batas model (C_L ≤ 1,32)', value: r.overLimit ? 'C_L di atas batas model linear' : 'dalam batas' },
        ],
        note:
          'C_D0 = 0,030, e = 0,8, dan AR = 8 (sehingga k = 1/(πeAR) = 0,04974), luas sayap 16 m², serta massa pesawat adalah angka ilustratif untuk pesawat kecil yang dibulatkan, bukan data satu pesawat. Batas C_L 1,32 adalah C_L = 2πα pada 12°; sayap nyata bisa stall, dan itu tidak dimodelkan. Pada grafik, bagian kurva dengan C_L di atas 1,32 (laju rendah) digambar putus-putus dan pudar karena berada di luar model. Massa jenis udara dari atmosfer standar (troposfer), bukan cuaca nyata hari itu. Panah gaya memakai satu skala; letak panah hanya skema. Modul ini menjelaskan fisika, bukan panduan menerbangkan pesawat.',
      };
      return readout;
    },
    tick() {
      return readout;
    },
    reset() {
      picture.resetView();
      picture.redraw();
    },
    destroy() {
      root.remove();
    },
  };
}
