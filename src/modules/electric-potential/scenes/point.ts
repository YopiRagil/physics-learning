// Dasar level: potential of one point charge, V = k q / r (zero at infinity), its field E = k q / r^2 and the potential
// energy of a 1 nC test charge at the probe P, U = q_test V. Equipotential surfaces are see-through balls, drawn every 30 V
// (except where they would lie closer than 1.2 px to the previous one, near the charge) and filled with the sign color, so the
// color deepens toward the charge. Static scene: it redraws when a slider changes or the learner turns it.
import { COULOMB_CONSTANT } from '../../../core/physics/constants';
import { pairEnergy, pointField, pointPotential } from '../../../core/physics/potential';
import { formatFixed, formatNumber, formatSci } from '../../../core/format';
import { createPicture3d } from '../../../core/picture3d';
import { svgEl } from '../../../core/svg';
import type { Readout, Scene } from '../../../core/types';
import type { Camera, View3d } from '../../../core/view3d';
import { COLORS, NANO, addText, chargeSign, chargeText, mountSvg, num, rimPoint, shell, signColor } from './view';

/** Slider values of this level (keys are the slider ids in the manifest). */
export interface PointValues {
  charge: number; // nC
  distance: number; // m
}

export const TEST_CHARGE = 1 * NANO; // C, the test charge whose potential energy is shown
export const STEP_V = 30; // V between neighbouring equipotential surfaces

const CX = 128;
const CY = 148;
const CHARGE_R = 10;
const PX_PER_M = 104; // radius on screen = CHARGE_R + r * PX_PER_M (the charge itself is not to scale)
const MAX_R = 1.05; // m, outermost ball that is drawn
const MAX_RINGS = 80;
const PANEL_X = 262;
const ARROW_MAX = 24; // px, field arrow length
const ARROW_MIN = 10; // px, shortest arrow (a negative charge close to P leaves little room)

const ringPx = (r: number): number => CHARGE_R + r * PX_PER_M;

export interface PointCalc {
  potential: number; // V
  field: number; // N/C, signed (positive points away from the charge)
  energy: number; // J, of the 1 nC test charge
}

/** Pure physics for this scene (q in nC, r in m). */
export function computePoint({ charge, distance }: PointValues): PointCalc {
  const q = charge * NANO;
  return {
    potential: pointPotential(q, distance),
    field: pointField(q, distance),
    energy: pairEnergy(TEST_CHARGE, q, distance),
  };
}

export function createScene(host: HTMLElement): Scene<PointValues> {
  const { root, svg } = mountSvg(host, 'Permukaan ekuipotensial berbentuk bola di sekitar muatan titik, dengan titik uji P');
  const panel = svgEl('g');
  svg.append(panel);

  let readout: Readout | undefined;
  let values!: PointValues;
  let calc!: PointCalc;

  const camera: Camera = { cx: CX, cy: CY, scale: 1, yaw: 0.15, pitch: 0.3 };
  const picture = createPicture3d(svg, camera, (view) => {
    drawShells(view);
    view.ball([0, 0, 0], CHARGE_R, signColor(values.charge), { bias: 200 });
    view.label([0, 0, 0], 'ep-sign', chargeSign(values.charge), { dy: 5 });
    drawProbe(view);
  }, 'ep-halo');

  function drawShells(view: View3d): void {
    const { charge } = values;
    if (charge === 0) return;
    const color = signColor(charge);
    // k |q|: the potential 1 m away. The surface of potential V has radius k |q| / V.
    const kq = Math.abs(pointPotential(charge * NANO, 1));
    const labelled: { radius: number; level: number }[] = [];
    let lastPx = Infinity;
    for (let n = 1; n <= MAX_RINGS; n += 1) {
      const level = n * STEP_V;
      const r = kq / level;
      if (r > MAX_R) continue;
      const radius = ringPx(r);
      if (radius < CHARGE_R + 1.5) break;
      if (lastPx - radius < 1.2) continue; // too crowded to see: this one is skipped, so near the charge not every 30 V step is drawn
      lastPx = radius;
      // a smaller ball lies inside the larger one, so it is painted later
      shell(view, camera, radius, color, { fill: 0.07, line: 0.75, equator: radius >= 24, bias: 100 - radius / 2 });
      const prev = labelled[labelled.length - 1];
      if (labelled.length < 4 && radius >= 34 && (prev === undefined || prev.radius - radius >= 16)) labelled.push({ radius, level });
    }
    for (const { radius, level } of labelled) {
      view.label(rimPoint(camera, radius, (3 * Math.PI) / 4), 'ep-muted', `${charge < 0 ? '−' : ''}${formatNumber(level, 0)} V`, { dy: 4 });
    }
  }

  function drawProbe(view: View3d): void {
    const x = ringPx(values.distance);
    shell(view, camera, x, COLORS.probe, { fill: 0, line: 1, width: 1.8, dash: '5 3', equator: true, bias: 210 });
    // Field direction only (not to scale): away from a positive charge, toward a negative one. Outward, the tip stops before
    // the panel; inward, it stops before the charge but is never shorter than ARROW_MIN (it may then overlap the charge).
    if (calc.field !== 0) {
      const tip = calc.field > 0
        ? Math.min(x + ARROW_MAX, PANEL_X - 4 - CX)
        : x - Math.max(ARROW_MIN, Math.min(ARROW_MAX, x - CHARGE_R - 3));
      view.arrow([x, 0, 0], [tip, 0, 0], COLORS.probe, 3, { bias: 220 });
      view.label([(x + tip) / 2, 0, 0], 'ep-strong', 'E', { dy: 17, fill: COLORS.probe });
    }
    view.ball([x, 0, 0], 4.5, '#ffffff', { bias: 230 });
    view.label([x, 0, 0], 'ep-strong', 'P', { dy: -10 });
  }

  function drawPanel(): void {
    panel.replaceChildren();
    let y = 34;
    const line = (cls: string, text: string, gap = 16, fill?: string): void => {
      addText(panel, cls, PANEL_X, y, text, 'start', fill);
      y += gap;
    };
    line('ep-strong', `q = ${chargeText(values.charge)}`, 18, signColor(values.charge));
    line('ep-text', `r = ${formatFixed(values.distance, 2)} m`, 22);
    line('ep-strong', `V = ${num(calc.potential, 1)} V`, 16, signColor(calc.potential));
    line('ep-text', `|E| = ${num(Math.abs(calc.field), 1)} N/C`, 16);
    line('ep-text', `U (1 nC) = ${num(calc.energy / NANO, 1)} nJ`, 30);
    line('ep-muted', 'Garis: tiap 30 V', 15);
    panel.append(svgEl('rect', { x: PANEL_X, y: y - 8, width: 10, height: 8, fill: COLORS.positive }));
    addText(panel, 'ep-muted', PANEL_X + 15, y, 'V positif');
    y += 15;
    panel.append(svgEl('rect', { x: PANEL_X, y: y - 8, width: 10, height: 8, fill: COLORS.negative }));
    addText(panel, 'ep-muted', PANEL_X + 15, y, 'V negatif');
    y += 15;
    panel.append(svgEl('line', { class: 'ep-probe-ring', x1: PANEL_X, y1: y - 4, x2: PANEL_X + 10, y2: y - 4 }));
    addText(panel, 'ep-muted', PANEL_X + 15, y, 'melalui P');
    y += 24;
    line('ep-muted', 'V = 0 jauh tak hingga', 14);
    line('ep-muted', 'Dekat muatan gambar', 14);
    line('ep-muted', 'tidak berskala.', 14);
  }

  function makeReadout(): Readout {
    const zero = values.charge === 0;
    const direction = calc.field > 0 ? 'menjauhi muatan' : calc.field < 0 ? 'menuju muatan' : 'tidak ada';
    const note = zero
      ? 'Muatan nol tidak menimbulkan potensial maupun medan: V = 0 dan E = 0 di mana pun, jadi tidak ada garis ekuipotensial.'
      : `Potensial adalah besaran skalar dan bertanda: positif di sekitar muatan positif, negatif di sekitar muatan negatif. Acuan V = 0 dipilih di jarak tak hingga. Garis ekuipotensial digambar tiap ${STEP_V} V (sangat dekat ke muatan, sebagian tidak digambar karena terlalu rapat); makin dekat ke muatan, garisnya makin rapat karena V berubah makin cepat, dan di situ medannya makin kuat. Setiap lingkaran adalah irisan permukaan bola yang potensialnya sama. Panah E hanya menunjukkan arah.`;
    return {
      formulaHtml:
        `V = k q / r = ${formatSci(COULOMB_CONSTANT, 2)} × ${values.charge < 0 ? `(${num(values.charge, 0)} × 10<sup>−9</sup>)` : `${num(values.charge, 0)} × 10<sup>−9</sup>`} / ${formatFixed(values.distance, 2)} = <b>${num(calc.potential, 1)} V</b><br>` +
        `E = k |q| / r² = <b>${num(Math.abs(calc.field), 1)} N/C</b> (${direction}),  U = q<sub>uji</sub> V = 1 nC × ${calc.potential < 0 ? `(${num(calc.potential, 1)} V)` : `${num(calc.potential, 1)} V`} = <b>${num(calc.energy / NANO, 1)} nJ</b>`,
      items: [
        { label: 'Muatan sumber (q)', value: num(values.charge, 0), unit: 'nC' },
        { label: 'Jarak P ke muatan (r)', value: formatFixed(values.distance, 2), unit: 'm' },
        { label: 'Potensial di P (V)', value: num(calc.potential, 1), unit: 'V' },
        { label: 'Besar medan di P (E)', value: num(Math.abs(calc.field), 1), unit: 'N/C' },
        { label: 'Arah medan di P', value: direction },
        { label: 'Energi potensial muatan uji 1 nC di P (U)', value: num(calc.energy / NANO, 1), unit: 'nJ' },
      ],
      note,
      done: true,
    };
  }

  return {
    update(next: PointValues): Readout {
      values = next;
      calc = computePoint(values);
      picture.redraw();
      drawPanel();
      readout = makeReadout();
      return readout;
    },
    tick(): Readout {
      return readout ?? makeReadout();
    },
    reset(): void {
      picture.resetView();
      if (readout) picture.redraw();
    },
    destroy(): void {
      root.remove();
    },
  };
}
