// Menengah level: air drag and the terminal speed of a body dropped from rest at sea level. F = q C_d A with A = pi D^2 / 4;
// terminal speed v_t = sqrt(2 m g / (rho C_d A)); v(t) = v_t tanh(g t / v_t); time to reach 95 % of v_t; Reynolds number at
// v_t and the module's rule of thumb for the constant drag coefficient (core/physics/aerodynamics.ts). The body is a 3D solid
// drawn to scale (1.5 px per cm) with its weight and drag arrows. The v(t) graph rises to the dashed terminal speed, with t95
// marked. Animated: the body falls from rest past marks in the still air while the drag arrow grows as (v / v_t)^2 and a point
// runs along the graph; before it is played the picture shows the balance at terminal speed.
import { formatFixed } from '../../../core/format';
import { STANDARD_GRAVITY } from '../../../core/physics/constants';
import {
  SEA_LEVEL_DENSITY,
  SHAPES,
  drag,
  dragRegime,
  reynoldsNumber,
  speedAfter,
  terminalSpeed,
  timeToFraction,
  weight,
} from '../../../core/physics/aerodynamics';
import { createPicture3d } from '../../../core/picture3d';
import { svgEl } from '../../../core/svg';
import type { Regime } from '../../../core/physics/aerodynamics';
import type { Readout, Scene } from '../../../core/types';
import type { View3d } from '../../../core/view3d';
import { COLORS, addText, drawAxes, forceItem, forceText, mountSvg, niceStep, px, revolve, sci3, sig3, stageSpace, tickText } from './view';

export interface DragValues {
  /** 'sphere' | 'disc' | 'teardrop' */
  shape: string;
  /** Diameter (frontal width), cm. */
  diameter: number;
  /** Mass, kg. */
  mass: number;
}

/** Above this terminal speed (about 0.3 times the speed of sound at sea level) the scene warns that compressibility is ignored. */
export const COMPRESSIBLE_SPEED = 100;
/** Speed of sound in the sea-level standard atmosphere, rounded (340.3 m/s); above it the model no longer applies. */
export const SOUND_SPEED = 340;

const BODY = { x: 75, y: 125 };
const PX_PER_CM = 1.5;
const RUN = 8; // s on screen for the whole graph
const AIR = { x0: 22, x1: 128, depth: 80, y0: 34, y1: 212 };
const GRAPH = { x0: 200, x1: 385, y0: 44, y1: 190 };
const SHORT: Record<string, string> = { sphere: 'Bola', disc: 'Cakram datar', teardrop: 'Bentuk tetesan' };

/** Pure physics for this scene. */
export function computeDrag({ shape, diameter, mass }: DragValues) {
  const s = SHAPES[shape];
  if (!s) throw new RangeError(`unknown shape "${shape}"`);
  const rho = SEA_LEVEL_DENSITY;
  const d = diameter / 100;
  const area = (Math.PI * d * d) / 4;
  const vt = terminalSpeed(mass, rho, s.dragCoefficient, area);
  const re = reynoldsNumber(vt, d);
  return {
    shape: s,
    rho,
    area,
    weight: weight(mass),
    vt,
    t95: timeToFraction(vt, 0.95),
    v2: speedAfter(vt, 2),
    dragAtVt: drag(rho, vt, s.dragCoefficient, area),
    re,
    regime: dragRegime(re, s),
  };
}

/** Messages for the Reynolds-number rule of thumb: a short one for the stage and a full one for the readout. */
const REGIME_TEXT: Record<Regime, { short: string; full: string }> = {
  ok: { short: 'Re dalam kisaran: C_d konstan masih wajar.', full: 'Re antara 10³ dan 2 × 10⁵: C_d konstan masih wajar.' },
  high: {
    short: 'Re > 2 × 10⁵: krisis hambatan, C_d konstan kurang tepat.',
    full: 'Re > 2 × 10⁵: bola mendekati krisis hambatan, C_d konstan kurang tepat.',
  },
  above: {
    short: 'Re > 2 × 10⁵: tanpa krisis tajam, C_d dianggap tetap.',
    full: 'Re di atas 2 × 10⁵; bentuk ini tidak mengalami krisis hambatan tajam, C_d dianggap kira-kira tetap.',
  },
  low: { short: 'Re < 10³: aliran lambat, C_d konstan kurang tepat.', full: 'Re < 10³: aliran lambat, C_d konstan kurang tepat.' },
};

/** Message for the speed limits of the model (compressibility, speed of sound), or null below 100 m/s. */
function speedText(vt: number): { short: string; full: string } | null {
  if (vt > SOUND_SPEED) {
    return { short: `v_t > laju bunyi (≈ ${SOUND_SPEED} m/s): model tidak berlaku lagi.`, full: `v_t melebihi laju bunyi (≈ ${SOUND_SPEED} m/s): model ini tidak berlaku lagi.` };
  }
  if (vt > COMPRESSIBLE_SPEED) {
    return { short: `v_t > ${COMPRESSIBLE_SPEED} m/s: pemampatan udara diabaikan, angka kasar.`, full: `v_t > ${COMPRESSIBLE_SPEED} m/s: pemampatan udara diabaikan, angka hanya perkiraan kasar` };
  }
  return null;
}

export function createScene(host: HTMLElement): Scene<DragValues> {
  const { root, svg } = mountSvg(
    host,
    'Benda jatuh dengan panah berat dan gaya hambat udara, serta grafik laju terhadap waktu yang naik menuju laju terminal',
  );
  const layer = svgEl('g');
  svg.append(layer);
  const space = stageSpace(BODY.x, BODY.y, 0, 0.2);
  let paint: (view: View3d) => void = () => {};
  const picture = createPicture3d(svg, space.camera, (view) => paint(view), 'ae-halo', { yaw: 0.7, pitch: [0.1, 0.35] });
  let readout: Readout;
  let current: DragValues;
  /** Seconds on screen since the release; null before the run: the picture shows the terminal state. */
  let time: number | null = null;

  /** Draws the body to scale and returns its half height in px. */
  function drawBody(view: View3d, shape: string, diameter: number): number {
    const r = (diameter * PX_PER_CM) / 2;
    const center = space.at(BODY.x, BODY.y);
    if (shape === 'sphere') {
      view.ball(center, r, '#94a3b8');
      return r;
    }
    if (shape === 'disc') {
      const h = Math.max(2, r * 0.16);
      view.cylinder([center[0], center[1] - h / 2, center[2]], r, h, '#94a3b8');
      return h / 2 + r * 0.28;
    }
    // teardrop falling nose first: round nose at the bottom, tapered tail at the top; length 1.6 D
    const half = 1.6 * r;
    const middle = -half + r; // height of the widest place
    const nose = Array.from({ length: 7 }, (_, i): [number, number] => {
      const angle = (Math.PI / 2) * (i / 6);
      return [middle - r * Math.cos(angle), r * Math.sin(angle)];
    });
    const tail = [0.2, 0.4, 0.6, 0.8, 1].map((u): [number, number] => [middle + u * (half - middle), r * (1 - u) * (1 + 0.8 * u)]);
    revolve(view, center, 'y', [...nose, ...tail], '#94a3b8');
    return half;
  }

  function draw(values: DragValues, r: ReturnType<typeof computeDrag>): void {
    layer.replaceChildren();
    const { shape, diameter, mass } = values;
    addText(layer, 'ae-muted', 10, 14, `${SHORT[shape]}, D = ${formatFixed(diameter, 0)} cm, m = ${formatFixed(mass, 1)} kg, C_d ≈ ${formatFixed(r.shape.dragCoefficient, 2)}`);

    // time axis of the graph and the state at this moment
    const tStep = niceStep(1.6 * r.t95, 4);
    const tMax = Math.ceil((1.6 * r.t95) / tStep - 1e-9) * tStep;
    const now = time === null ? null : (Math.min(time, RUN) / RUN) * tMax;
    const speed = now === null ? r.vt : speedAfter(r.vt, now);
    const force = now === null ? r.dragAtVt : drag(r.rho, speed, r.shape.dragCoefficient, r.area);
    const fallen = now === null ? 0 : ((r.vt * r.vt) / STANDARD_GRAVITY) * Math.log(Math.cosh((STANDARD_GRAVITY * now) / r.vt));

    // height marks in the still air: they pass upward while the body falls
    const total = ((r.vt * r.vt) / STANDARD_GRAVITY) * Math.log(Math.cosh((STANDARD_GRAVITY * tMax) / r.vt));
    const mark = niceStep(total, 25);
    const pxPerM = 30 / mark;
    const middle = (AIR.y0 + AIR.y1) / 2;
    const level = (k: number) => middle + (k * mark - fallen) * pxPerM;
    const levels = Array.from({ length: 9 }, (_, i) => Math.round(fallen / mark) - 4 + i).filter((k) => k >= 0 && level(k) >= AIR.y0 && level(k) <= AIR.y1);

    paint = (view) => {
      const { at } = space;
      const z = AIR.depth / 2;
      for (const k of levels) {
        const y = level(k);
        const frame = [at(AIR.x0, y, -z), at(AIR.x1, y, -z), at(AIR.x1, y, z), at(AIR.x0, y, z), at(AIR.x0, y, -z)];
        view.line(frame, COLORS.wind, 0.8, { opacity: 0.35, bias: -500 });
        if (now !== null) view.label(at(AIR.x1, y), 'ae-small', `${tickText(k * mark)} m`, { dx: 5, dy: 3, anchor: 'start' });
      }

      // body with its forces; at terminal speed drag (up) equals weight (down)
      const half = drawBody(view, shape, diameter);
      const len = Math.max(45, half + 16);
      const up = len * (force / r.weight);
      const center = at(BODY.x, BODY.y);
      view.arrow(center, at(BODY.x, BODY.y - up), COLORS.drag, 5, { bias: 500 });
      view.arrow(center, at(BODY.x, BODY.y + len), COLORS.weight, 5, { bias: 500 });
      view.label(at(BODY.x, BODY.y - Math.max(up, half)), 'ae-strong', `F_hambat = ${forceText(force)}`, { dy: -5, fill: COLORS.drag });
      view.label(at(BODY.x, BODY.y + len), 'ae-strong', `W = mg = ${forceText(r.weight)}`, { dy: 13, fill: COLORS.weight });
    };
    picture.redraw();
    addText(layer, 'ae-text', 10, 28, now === null ? 'pada laju terminal' : `t = ${sig3(now)} s; v = ${sig3(speed)} m/s`);

    // scale bar (10 cm)
    layer.append(svgEl('line', { x1: 12, x2: 12 + 10 * PX_PER_CM, y1: 220, y2: 220, stroke: COLORS.body, 'stroke-width': 2 }));
    addText(layer, 'ae-small', 12 + 10 * PX_PER_CM + 4, 223, '= 10 cm (ukuran benda sesuai skala)');

    // v(t) graph
    addText(layer, 'ae-muted', (GRAPH.x0 + GRAPH.x1) / 2, 26, 'Laju v terhadap waktu t (jatuh dari diam)', 'middle');
    const vStep = niceStep(1.15 * r.vt, 4);
    const vMax = Math.ceil((1.15 * r.vt) / vStep - 1e-9) * vStep;
    const { sx, sy } = drawAxes(layer, GRAPH, { min: 0, max: tMax, step: tStep, label: 't (s)' }, { max: vMax, step: vStep, label: 'v (m/s)' });
    const points: string[] = [];
    for (let i = 0; i <= 80; i++) {
      const t = (tMax * i) / 80;
      points.push(`${px(sx(t))},${px(sy(speedAfter(r.vt, t)))}`);
    }
    layer.append(
      svgEl('line', { class: 'ae-guide', x1: GRAPH.x0, x2: GRAPH.x1, y1: px(sy(r.vt)), y2: px(sy(r.vt)), style: `stroke:${COLORS.drag}` }),
      svgEl('line', { class: 'ae-guide', x1: px(sx(r.t95)), x2: px(sx(r.t95)), y1: GRAPH.y0, y2: GRAPH.y1 }),
      svgEl('polyline', { class: 'ae-line', points: points.join(' '), stroke: COLORS.curve }),
      svgEl('circle', { cx: px(sx(r.t95)), cy: px(sy(0.95 * r.vt)), r: 3.5, fill: COLORS.curve, stroke: '#0f172a', 'stroke-width': 1 }),
    );
    if (now !== null) layer.append(svgEl('circle', { cx: px(sx(now)), cy: px(sy(speed)), r: 5, fill: '#ffffff', stroke: '#0f172a', 'stroke-width': 1.5 }));
    addText(layer, 'ae-small', GRAPH.x1, sy(r.vt) - 4, `v_t = ${sig3(r.vt)} m/s`, 'end', COLORS.drag);
    addText(layer, 'ae-small', sx(r.t95) + 4, GRAPH.y1 - 6, `t₉₅ = ${sig3(r.t95)} s`);

    // worked numbers
    const lines: [string, string, string?][] = [
      ['ae-text', `A = πD²/4 = ${sig3(r.area)} m²;  C_d ≈ ${formatFixed(r.shape.dragCoefficient, 2)} (nilai buku teks)`],
      ['ae-text', `v_t = √(2mg/(ρ C_d A)) = ${sig3(r.vt)} m/s;  t₉₅ = ${sig3(r.t95)} s`],
      ['ae-text', `v(2 s) = ${sig3(r.v2)} m/s;  pada v_t: F_hambat = mg = ${forceText(r.dragAtVt)}`],
      ['ae-text', `Re = v_t D/ν = ${sci3(r.re)}`],
      ['ae-strong', REGIME_TEXT[r.regime].short, r.regime === 'ok' ? COLORS.lift : COLORS.warn],
    ];
    const fast = speedText(r.vt);
    if (fast) lines.push(['ae-strong', fast.short, COLORS.warn]);
    const gap = lines.length > 5 ? 12 : 13;
    lines.forEach(([cls, text, fill], i) => addText(layer, cls, 10, (lines.length > 5 ? 233 : 237) + i * gap, text, 'start', fill));
  }

  return {
    update(values: DragValues) {
      current = values;
      time = null;
      const r = computeDrag(values);
      draw(values, r);
      const w = forceItem(r.weight);
      const f = forceItem(r.dragAtVt);
      const fast = speedText(r.vt);
      readout = {
        formulaHtml:
          `v<sub>t</sub> = √(2mg / (ρ C<sub>d</sub> A)) = <b>${sig3(r.vt)} m/s</b>; v(t) = v<sub>t</sub> tanh(gt / v<sub>t</sub>); t<sub>95</sub> = <b>${sig3(r.t95)} s</b><br>` +
          `Re = v<sub>t</sub> D / ν = <b>${sci3(r.re)}</b>`,
        items: [
          { label: 'Bentuk benda', value: r.shape.name },
          { label: 'Koefisien hambat (C_d, dibulatkan)', value: formatFixed(r.shape.dragCoefficient, 2) },
          { label: 'Diameter (D)', value: formatFixed(values.diameter, 0), unit: 'cm' },
          { label: 'Luas penampang depan (A = πD²/4)', value: sig3(r.area), unit: 'm²' },
          { label: 'Massa (m)', value: formatFixed(values.mass, 1), unit: 'kg' },
          { label: 'Berat (W = mg)', value: w.value, unit: w.unit },
          { label: 'Laju terminal (v_t)', value: sig3(r.vt), unit: 'm/s' },
          { label: 'Waktu mencapai 95 % v_t (t₉₅)', value: sig3(r.t95), unit: 's' },
          { label: 'Laju setelah 2 s, v(2 s)', value: sig3(r.v2), unit: 'm/s' },
          { label: 'Gaya hambat pada v_t', value: f.value, unit: f.unit },
          { label: 'Bilangan Reynolds pada v_t (Re)', value: sci3(r.re) },
          { label: 'Kisaran C_d konstan', value: REGIME_TEXT[r.regime].full },
          ...(fast ? [{ label: 'Batas laju model', value: fast.full }] : []),
        ],
        note:
          'Koefisien hambat C_d adalah nilai buku teks yang dibulatkan; nilai sebenarnya bergantung pada bilangan Reynolds dan permukaan benda. Bola halus mengalami krisis hambatan di sekitar Re 3 × 10⁵ (C_d turun tajam), jadi untuk bola modul memberi peringatan di atas 2 × 10⁵ (patokan modul, bukan batas tajam). Cakram dan bentuk tetesan tidak mengalami krisis hambatan yang tajam, sehingga di atas 2 × 10⁵ C_d-nya dianggap kira-kira tetap. Di bawah Re 10³ C_d naik; batas ini tidak tercapai di rentang slider. Udara di permukaan laut menurut atmosfer standar (ρ = 1,225 kg/m³, ν = 1,5 × 10⁻⁵ m²/s). Di atas sekitar 100 m/s (kira-kira 0,3 kali laju bunyi) udara mulai termampatkan; efek ini tidak dimodelkan. Di atas laju bunyi (≈ 340 m/s) model ini tidak berlaku lagi. Gaya apung udara diabaikan. g = 9,80665 m/s². Beberapa kombinasi slider (misalnya benda 2 cm bermassa 10 kg) jauh lebih padat daripada bahan nyata mana pun (bahan terpadat, osmium, sekitar 22.600 kg/m³).',
      };
      return readout;
    },
    tick(dt) {
      time = (time ?? 0) + dt;
      draw(current, computeDrag(current));
      return { ...readout, done: time >= RUN };
    },
    reset() {
      time = null;
      picture.resetView();
      if (current) draw(current, computeDrag(current));
    },
    destroy() {
      root.remove();
    },
  };
}
