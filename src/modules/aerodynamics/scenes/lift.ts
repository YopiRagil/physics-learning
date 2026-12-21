// Dasar level: lift of a wing. A symmetric wing cross-section (airfoil) is tilted by the angle of attack against a horizontal
// relative wind. Lift L = q S C_L with q = rho v^2 / 2 and the thin-airfoil coefficient C_L = 2 pi alpha (zero at 0 degrees),
// wing area S = 16 m^2 and sea-level density (core/physics/aerodynamics.ts). The lift arrow (perpendicular to the wind) and the
// weight arrow share one scale (3 px per kN, shown by a scale bar); a lift arrow longer than the space is cut and marked.
// A small C_L-alpha graph shows the chosen point and the 12 degree limit of the linear model. Static scene.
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
import { svgEl } from '../../../core/svg';
import type { Readout, Scene } from '../../../core/types';
import { COLORS, WING_AREA, addArrow, addText, drawAxes, forceItem, forceText, mountSvg, px, sig3 } from './view';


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

/** Symmetric 12 % thick airfoil (NACA 0012 shape) with its quarter-chord point at (CX, CY) and the leading edge on the left. */
function airfoilPath(): string {
  const n = 24;
  const upper: string[] = [];
  const lower: string[] = [];
  for (let i = 0; i <= n; i++) {
    const x = (1 - Math.cos((Math.PI * i) / n)) / 2; // denser points near the leading edge
    const yt = 5 * 0.12 * (0.2969 * Math.sqrt(x) - 0.126 * x - 0.3516 * x * x + 0.2843 * x ** 3 - 0.1036 * x ** 4);
    const sx = CX + (x - 0.25) * CHORD;
    upper.push(`${px(sx)},${px(CY - yt * CHORD)}`);
    lower.unshift(`${px(sx)},${px(CY + yt * CHORD)}`);
  }
  return `M${upper.join('L')}L${lower.join('L')}Z`;
}

export function createScene(host: HTMLElement): Scene<LiftValues> {
  const { root, svg } = mountSvg(
    host,
    'Penampang sayap yang dimiringkan sebesar sudut serang terhadap angin relatif, dengan panah gaya angkat dan berat, serta grafik koefisien gaya angkat terhadap sudut serang',
  );
  const layer = svgEl('g');
  svg.append(layer);
  const shape = airfoilPath();
  let readout: Readout;

  function draw(values: LiftValues, r: ReturnType<typeof computeLift>): void {
    layer.replaceChildren();
    const { speed, angle, mass } = values;
    addText(layer, 'ae-muted', 10, 14, `Sayap S = ${WING_AREA} m², permukaan laut (ρ = ${formatFixed(r.rho, 3)} kg/m³)`);

    // relative wind (from the left, horizontal)
    for (const y of [96, 118, 140]) addArrow(layer, 18, y, 64, y, COLORS.wind, 2);
    addText(layer, 'ae-small', 14, 74, 'angin relatif');
    addText(layer, 'ae-small', 14, 85, `v = ${formatFixed(speed, 0)} m/s`);

    // horizontal reference and the tilted airfoil with its chord line
    const le = { x: CX - (CHORD / 4) * Math.cos((angle * Math.PI) / 180), y: CY - (CHORD / 4) * Math.sin((angle * Math.PI) / 180) };
    layer.append(svgEl('line', { x1: px(CX - CHORD / 4 - 22), x2: px(CX + (3 * CHORD) / 4 + 8), y1: CY, y2: CY, stroke: COLORS.wind, 'stroke-width': 1, opacity: 0.45 }));
    const wing = svgEl('g', { transform: `rotate(${angle} ${CX} ${CY})` });
    wing.append(
      svgEl('path', { d: shape, fill: '#64748b', stroke: COLORS.body, 'stroke-width': 1.2 }),
      svgEl('line', { x1: px(CX - CHORD / 4 - 22), x2: px(CX + (3 * CHORD) / 4 + 8), y1: CY, y2: CY, stroke: COLORS.body, 'stroke-width': 0.8, 'stroke-dasharray': '5 3' }),
    );
    layer.append(wing);
    if (angle > 0) {
      const rr = CHORD / 4 + 16;
      const a = (angle * Math.PI) / 180;
      layer.append(svgEl('path', { d: `M${px(CX - rr)} ${CY}A${rr} ${rr} 0 0 1 ${px(CX - rr * Math.cos(a))} ${px(CY - rr * Math.sin(a))}`, fill: 'none', stroke: COLORS.curve, 'stroke-width': 1.2 }));
    }
    addText(layer, 'ae-text', le.x + 4, CY + 26, `α = ${formatFixed(angle, 0)}°`, 'middle', COLORS.curve);

    // lift (perpendicular to the wind: straight up) and weight (down), one scale
    const liftLen = (r.lift / 1000) * PX_PER_KN;
    const cut = liftLen > MAX_ARROW;
    const shown = Math.min(liftLen, MAX_ARROW);
    addArrow(layer, CX, CY, CX, CY - shown, COLORS.lift, 5);
    if (cut) {
      const yb = CY - MAX_ARROW * 0.55;
      layer.append(svgEl('path', { d: `M${CX - 7} ${px(yb + 3)}L${CX + 7} ${px(yb - 3)}M${CX - 7} ${px(yb + 8)}L${CX + 7} ${px(yb + 2)}`, stroke: '#0b1220', 'stroke-width': 2.5 }));
    }
    const liftLabelY = shown > 0.5 ? CY - shown + 10 : CY - 24;
    addText(layer, 'ae-strong', CX + 9, liftLabelY, `L = ${forceText(r.lift)}`, 'start', COLORS.lift);
    if (cut) addText(layer, 'ae-small', CX + 9, liftLabelY + 12, '(panah dipotong)');
    const weightLen = (r.weight / 1000) * PX_PER_KN;
    addArrow(layer, CX, CY, CX, CY + weightLen, COLORS.weight, 5);
    addText(layer, 'ae-strong', CX + 9, Math.max(CY + weightLen + 2, 152), `W = ${forceText(r.weight)}`, 'start', COLORS.weight);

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
          'C_L = 2πα berasal dari teori sayap tipis untuk profil simetris dan hanya berlaku kira-kira pada sudut kecil; modul ini memakainya sampai 12°. Sayap nyata kehilangan gaya angkat (stall) pada sudut yang lebih besar, dan itu tidak dimodelkan. Luas sayap 16 m² dan massa pesawat adalah angka ilustratif untuk pesawat kecil, bukan data satu pesawat. Massa jenis udara dari atmosfer standar di permukaan laut, bukan cuaca nyata. Berat dihitung dengan g = 9,80665 m/s² (di layar dibulatkan 9,81). Garis putus yang ikut miring adalah tali busur sayap; garis tipis mendatar adalah arah angin relatif. Panjang panah gaya memakai satu skala (lihat batang skala); panah gaya angkat yang terlalu panjang dipotong.',
      };
      return readout;
    },
    tick() {
      return readout;
    },
    reset() {},
    destroy() {
      root.remove();
    },
  };
}
