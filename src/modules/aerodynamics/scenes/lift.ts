// Dasar level: lift of a wing. A symmetric wing cross-section (airfoil) is tilted by the angle of attack against a horizontal
// relative wind. Lift L = q S C_L with q = rho v^2 / 2 and the thin-airfoil coefficient C_L = 2 pi alpha (zero at 0 degrees),
// wing area S = 16 m^2 and sea-level density (core/physics/aerodynamics.ts). The lift arrow (perpendicular to the wind) and the
// weight arrow share one scale (3 px per kN, shown by a scale bar); a lift arrow longer than the space is cut and marked.
// A small C_L-alpha graph shows the chosen point and the 12 degree limit of the linear model. Animated: air parcels flow past a
// turnable 3D slice of wing; their paths and relative speeds come from the ideal flow in flow.ts (illustrative), and their
// overall pace is proportional to the airspeed.
import { formatFixed } from '../../../core/format';
import {
  LINEAR_LIFT_LIMIT_DEG,
  SEA_LEVEL_DENSITY,
  dynamicPressure,
  levelFlightSpeed,
  lift,
  liftCoefficient,
  weight,
} from '../../../core/physics/aerodynamics';
import { createPicture3d } from '../../../core/picture3d';
import { svgEl } from '../../../core/svg';
import type { Readout, Scene } from '../../../core/types';
import { shade, type Vec3, type View3d } from '../../../core/view3d';
import { COLORS, WING_AREA, addText, drawAxes, forceItem, forceText, mountSvg, px, sig3, stageSpace } from './view';
import { FLOW_STEP, airfoil, streamline } from './flow';

export interface LiftValues {
  /** Airspeed, m/s. */
  speed: number;
  /** Angle of attack, degrees. */
  angle: number;
  /** Aircraft mass, kg. */
  mass: number;
}

const CX = 125; // quarter-chord point of the airfoil (where the forces are drawn)
const CY = 118;
const CHORD = 130; // px
/** Drawn length of the wing slice along the span, px. */
const SPAN = 70;
/** Air shown from x = -FLOW.before to FLOW.after chords around the quarter-chord point, on lines at these heights (chords). */
const FLOW = { before: 0.74, after: 1.02, rows: [-0.44, -0.33, -0.22, -0.11, 0, 0.11, 0.22, 0.33, 0.44] };
/** Screen speed of the undisturbed air, chords per second at 1 m/s. */
const PACE = 0.012;
/** Distance between two rows of parcels, chords. */
const SPACING = 0.3;
const PX_PER_KN = 3;
const MAX_ARROW = 88; // px, longest lift arrow before it is cut
const GRAPH = { x0: 282, x1: 385, y0: 44, y1: 132 };

/** Pure physics for this scene. */
export function computeLift({ speed, angle, mass }: LiftValues) {
  const rho = SEA_LEVEL_DENSITY;
  const cl = liftCoefficient(angle);
  const w = weight(mass);
  const l = lift(rho, speed, WING_AREA, cl);
  return {
    rho,
    q: dynamicPressure(rho, speed),
    cl,
    lift: l,
    weight: w,
    ratio: l / w,
    /** Speed at which lift equals weight at this angle; null at 0 degrees (no lift). */
    levelSpeed: cl > 0 ? levelFlightSpeed(w, rho, WING_AREA, cl) : null,
  };
}

export function createScene(host: HTMLElement): Scene<LiftValues> {
  const { root, svg } = mountSvg(
    host,
    'Penampang sayap yang dimiringkan sebesar sudut serang terhadap angin relatif, dengan panah gaya angkat dan berat, serta grafik koefisien gaya angkat terhadap sudut serang',
  );
  const layer = svgEl('g');
  svg.append(layer);
  let readout: Readout;
  let time = 0;
  let paths: [number, number][][] = [];
  let current: { values: LiftValues; r: ReturnType<typeof computeLift> } | null = null;
  const space = stageSpace(CX, CY, -0.3, 0.3);
  const picture = createPicture3d(svg, space.camera, (view) => {
    if (!current) return;
    drawAir(view, current.values.speed);
    drawWing(view, (current.values.angle * Math.PI) / 180);
    drawForces(view, current.r);
  }, 'ae-halo', { yaw: 0.2, pitch: [0.1, 0.4] });
  /** Point of the wing section (chords from the quarter-chord point) at `z` px along the span. */
  const at = ([x, y]: [number, number], z: number): Vec3 => [x * CHORD, y * CHORD, z];

  /** Paths of the air at the near end of the slice. Rows of parcels left the inlet together: over the wing they get ahead. */
  function drawAir(view: View3d, airspeed: number): void {
    const near = SPAN / 2 + 1;
    const shift = (time * airspeed * PACE) % SPACING;
    for (const path of paths) {
      view.line(path.filter((_, i) => i % 3 === 0).map((p) => at(p, near)), COLORS.wind, 0.8, { opacity: 0.45, bias: 200 });
      for (let travelled = shift; travelled / FLOW_STEP < path.length - 1; travelled += SPACING) {
        const i = Math.floor(travelled / FLOW_STEP);
        const part = travelled / FLOW_STEP - i;
        const [a, b] = [path[i], path[i + 1]];
        const [x, y, z] = at([a[0] + (b[0] - a[0]) * part, a[1] + (b[1] - a[1]) * part], near);
        view.line([[x, y, z], [x + 0.6, y, z]], '#7dd3fc', 4, { bias: 210 }); // a round dot
      }
    }
  }

  function drawWing(view: View3d, alpha: number): void {
    const near = SPAN / 2;
    const profile = airfoil(alpha, 32);
    // upper skin between both ends, then the near end
    for (let i = 0; i < 16; i += 1) {
      const lit = 0.65 + 0.45 * Math.max(0, Math.sin((Math.PI * (i + 0.5)) / 16));
      view.face([at(profile[i], near), at(profile[i + 1], near), at(profile[i + 1], -near), at(profile[i], -near)], shade('#94a3b8', lit));
    }
    view.face(profile.map((p) => at(p, near)), '#64748b', { bias: 100, stroke: COLORS.body });
    // horizontal reference and the chord line, which leans by the angle of attack
    const reach = [-CHORD / 4 - 22, (3 * CHORD) / 4 + 8];
    view.line(reach.map((x): Vec3 => [x, 0, near]), COLORS.wind, 1, { opacity: 0.6, bias: 220 });
    view.line(reach.map((x): Vec3 => [x * Math.cos(alpha), -x * Math.sin(alpha), near]), COLORS.body, 0.8, { dash: '5 3', bias: 220 });
    if (alpha > 0) {
      const radius = CHORD / 4 + 16;
      view.line(Array.from({ length: 7 }, (_, i): Vec3 => [-radius * Math.cos((alpha * i) / 6), radius * Math.sin((alpha * i) / 6), near]), COLORS.curve, 1.2, { bias: 230 });
    }
    view.label([(-CHORD / 4) * Math.cos(alpha) + 4, -34, near], 'ae-text', `α = ${formatFixed((alpha * 180) / Math.PI, 0)}°`, { fill: COLORS.curve });
  }

  /** Lift (perpendicular to the wind: straight up) and weight (down) on one scale, at the quarter chord. */
  function drawForces(view: View3d, r: ReturnType<typeof computeLift>): void {
    const near = SPAN / 2 + 2;
    const liftLen = (r.lift / 1000) * PX_PER_KN;
    const cut = liftLen > MAX_ARROW;
    const shown = Math.min(liftLen, MAX_ARROW);
    view.arrow([0, 0, near], [0, shown, near], COLORS.lift, 5, { bias: 500 });
    if (cut) for (const y of [0.52, 0.58]) view.line([[-7, MAX_ARROW * y - 3, near], [7, MAX_ARROW * y + 3, near]], '#0b1220', 2.5, { bias: 510 });
    const labelY = shown > 0.5 ? shown - 10 : 24;
    view.label([9, labelY, near], 'ae-strong', `L = ${forceText(r.lift)}`, { anchor: 'start', fill: COLORS.lift });
    if (cut) view.label([9, labelY - 12, near], 'ae-small', '(panah dipotong)', { anchor: 'start' });
    const weightLen = (r.weight / 1000) * PX_PER_KN;
    view.arrow([0, 0, near], [0, -weightLen, near], COLORS.weight, 5, { bias: 500 });
    view.label([9, -Math.max(weightLen + 2, 34), near], 'ae-strong', `W = ${forceText(r.weight)}`, { anchor: 'start', fill: COLORS.weight });
  }

  function draw(values: LiftValues, r: ReturnType<typeof computeLift>): void {
    layer.replaceChildren();
    const { speed, angle, mass } = values;
    addText(layer, 'ae-muted', 10, 14, `Sayap S = ${WING_AREA} m², permukaan laut (ρ = ${formatFixed(r.rho, 3)} kg/m³)`);

    // relative wind (from the left, horizontal): paths of the air around the wing
    paths = FLOW.rows.map((y) => streamline((angle * Math.PI) / 180, -FLOW.before, y, FLOW.after).points);
    current = { values, r };
    picture.redraw();
    addText(layer, 'ae-small', 10, 28, `angin relatif v = ${formatFixed(speed, 0)} m/s →`);

    // scale bar
    layer.append(svgEl('line', { x1: 18, x2: 18 + 10 * PX_PER_KN, y1: 196, y2: 196, stroke: COLORS.body, 'stroke-width': 2 }));
    addText(layer, 'ae-small', 18 + 10 * PX_PER_KN + 5, 199, `= 10 kN (skala panah gaya)`);

    // C_L - alpha graph
    addText(layer, 'ae-muted', (GRAPH.x0 + GRAPH.x1) / 2, 26, 'C_L terhadap α', 'middle');
    const { sx, sy } = drawAxes(layer, GRAPH, { min: 0, max: 15, step: 5, label: 'α (°)' }, { max: 1.6, step: 0.4, label: 'C_L' });
    const limitCl = liftCoefficient(LINEAR_LIFT_LIMIT_DEG);
    layer.append(
      svgEl('line', { class: 'ae-line', x1: px(sx(0)), y1: px(sy(0)), x2: px(sx(LINEAR_LIFT_LIMIT_DEG)), y2: px(sy(limitCl)), stroke: COLORS.curve }),
      svgEl('line', { class: 'ae-guide', x1: px(sx(LINEAR_LIFT_LIMIT_DEG)), x2: px(sx(LINEAR_LIFT_LIMIT_DEG)), y1: GRAPH.y0, y2: GRAPH.y1, style: `stroke:${COLORS.warn}` }),
      svgEl('circle', { cx: px(sx(angle)), cy: px(sy(r.cl)), r: 4, fill: COLORS.lift, stroke: '#0f172a', 'stroke-width': 1 }),
    );
    addText(layer, 'ae-small', 245, 166, `jingga: batas model α = ${LINEAR_LIFT_LIMIT_DEG}°`);
    addText(layer, 'ae-small', 245, 177, 'di atasnya stall tidak dimodelkan');

    // worked numbers
    const x = 10;
    addText(layer, 'ae-text', x, 218, `q = ½ρv² = ½ × ${formatFixed(r.rho, 3)} × ${formatFixed(speed, 0)}² = ${sig3(r.q)} Pa`);
    addText(layer, 'ae-text', x, 232, `C_L = 2πα = 2π × ${formatFixed((angle * Math.PI) / 180, 4)} rad = ${sig3(r.cl)}`);
    addText(layer, 'ae-text', x, 246, `L = q S C_L = ${sig3(r.q)} Pa × ${WING_AREA} m² × ${formatFixed(r.cl, 4)} = ${forceText(r.lift)}`);
    addText(layer, 'ae-text', x, 260, `Berat W = mg ≈ ${formatFixed(mass, 0)} kg × 9,81 m/s² = ${forceText(r.weight)};  L/W = ${sig3(r.ratio)}`);
    const status =
      r.levelSpeed === null
        ? 'α = 0°: C_L = 0, sayap simetris tidak menghasilkan gaya angkat.'
        : `Pada α ini, L = W tercapai pada laju ${sig3(r.levelSpeed)} m/s.`;
    addText(layer, 'ae-strong', x, 276, status);
    const compare = r.ratio > 1 ? 'L > W: gaya angkat lebih besar daripada berat.' : r.ratio < 1 ? 'L < W: gaya angkat lebih kecil daripada berat.' : 'L = W.';
    addText(layer, 'ae-text', x, 291, compare, 'start', r.ratio >= 1 ? COLORS.lift : COLORS.weight);
  }

  return {
    update(values: LiftValues) {
      const r = computeLift(values);
      draw(values, r);
      const l = forceItem(r.lift);
      const w = forceItem(r.weight);
      readout = {
        formulaHtml:
          `q = ½ρv² = <b>${sig3(r.q)} Pa</b>; C<sub>L</sub> = 2πα = <b>${sig3(r.cl)}</b><br>` +
          `L = q S C<sub>L</sub> = ${sig3(r.q)} Pa × ${WING_AREA} m² × ${formatFixed(r.cl, 4)} = <b>${forceText(r.lift)}</b>; L/W = <b>${sig3(r.ratio)}</b>`,
        items: [
          { label: 'Laju udara (v)', value: formatFixed(values.speed, 0), unit: 'm/s' },
          { label: 'Sudut serang (α)', value: formatFixed(values.angle, 0), unit: '°' },
          { label: 'Massa pesawat (m)', value: formatFixed(values.mass, 0), unit: 'kg' },
          { label: 'Massa jenis udara (ρ, permukaan laut)', value: formatFixed(r.rho, 3), unit: 'kg/m³' },
          { label: 'Luas sayap (S, tetap)', value: String(WING_AREA), unit: 'm²' },
          { label: 'Tekanan dinamis (q = ½ρv²)', value: sig3(r.q), unit: 'Pa' },
          { label: 'Koefisien gaya angkat (C_L = 2πα)', value: sig3(r.cl) },
          { label: 'Gaya angkat (L)', value: l.value, unit: l.unit },
          { label: 'Berat pesawat (W = mg)', value: w.value, unit: w.unit },
          { label: 'Perbandingan L/W', value: sig3(r.ratio) },
          { label: 'Laju agar L = W pada α ini', value: r.levelSpeed === null ? 'tidak ada (C_L = 0)' : sig3(r.levelSpeed), unit: r.levelSpeed === null ? undefined : 'm/s' },
        ],
        note:
          'C_L = 2πα berasal dari teori sayap tipis untuk profil simetris dan hanya berlaku kira-kira pada sudut kecil; modul ini memakainya sampai 12°. Sayap nyata kehilangan gaya angkat (stall) pada sudut yang lebih besar, dan itu tidak dimodelkan. Luas sayap 16 m² dan massa pesawat adalah angka ilustratif untuk pesawat kecil, bukan data satu pesawat. Massa jenis udara dari atmosfer standar di permukaan laut, bukan cuaca nyata. Berat dihitung dengan g = 9,80665 m/s² (di layar dibulatkan 9,81). Garis putus yang ikut miring adalah tali busur sayap; garis tipis mendatar adalah arah angin relatif. Panjang panah gaya memakai satu skala (lihat batang skala); panah gaya angkat yang terlalu panjang dipotong. Titik biru adalah butir udara; lintasannya dihitung dari aliran ideal tanpa gesekan dan hanya ilustrasi. Udara di atas sayap mengalir lebih cepat dan tiba di belakang sayap lebih dulu daripada udara di bawahnya.',
      };
      return readout;
    },
    tick(dt) {
      time += dt;
      picture.redraw();
      return readout;
    },
    reset() {
      time = 0;
      picture.resetView();
      picture.redraw();
    },
    destroy() {
      root.remove();
    },
  };
}
