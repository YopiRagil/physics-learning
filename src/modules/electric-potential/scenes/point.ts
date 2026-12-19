// Dasar level: potential of one point charge, V = k q / r (zero at infinity), its field E = k q / r^2 and the potential
// energy of a 1 nC test charge at the probe P, U = q_test V. Equipotential circles are drawn every 30 V (except where they
// would lie closer than 1.2 px to the previous one, near the charge) and filled with the sign color, so the color deepens
// toward the charge (a simple color map). Static scene: it redraws when a slider changes.
import { COULOMB_CONSTANT } from '../../../core/physics/constants';
import { pairEnergy, pointField, pointPotential } from '../../../core/physics/potential';
import { formatFixed, formatNumber, formatSci } from '../../../core/format';
import { arrowPoints, svgEl } from '../../../core/svg';
import type { Readout, Scene } from '../../../core/types';
import { COLORS, NANO, addText, chargeSign, chargeText, mountSvg, num, signColor } from './view';

/** Slider values of this level (keys are the slider ids in the manifest). */
export interface PointValues {
  charge: number; // nC
  distance: number; // m
}

export const TEST_CHARGE = 1 * NANO; // C, the test charge whose potential energy is shown
export const STEP_V = 30; // V between neighbouring equipotential circles

const CX = 128;
const CY = 148;
const CHARGE_R = 10;
const PX_PER_M = 104; // radius on screen = CHARGE_R + r * PX_PER_M (the charge disc is not to scale)
const MAX_R = 1.05; // m, outermost circle that is drawn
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
  const { root, svg } = mountSvg(host, 'Garis ekuipotensial berbentuk lingkaran di sekitar muatan titik, dengan titik uji P');
  const rings = svgEl('g');
  const probeLayer = svgEl('g');
  const body = svgEl('circle', { cx: CX, cy: CY, r: CHARGE_R });
  const sign = svgEl('text', { class: 'ep-sign', x: CX, y: CY + 5, 'text-anchor': 'middle' });
  const panel = svgEl('g');
  svg.append(rings, body, sign, probeLayer, panel);

  let readout!: Readout;

  function drawRings(charge: number): void {
    rings.replaceChildren();
    if (charge === 0) return;
    const color = signColor(charge);
    // k |q|: the potential 1 m away. The circle for potential V has radius k |q| / V.
    const kq = Math.abs(pointPotential(charge * NANO, 1));
    const labelled: { radius: number; level: number }[] = [];
    let lastPx = Infinity;
    for (let n = 1; n <= MAX_RINGS; n += 1) {
      const level = n * STEP_V;
      const r = kq / level;
      if (r > MAX_R) continue;
      const radius = ringPx(r);
      if (radius < CHARGE_R + 1.5) break;
      if (lastPx - radius < 1.2) continue; // too crowded to see: this circle is skipped, so near the charge not every 30 V step is drawn
      lastPx = radius;
      rings.append(svgEl('circle', { cx: CX, cy: CY, r: radius.toFixed(1), fill: color, 'fill-opacity': 0.07, stroke: color, 'stroke-opacity': 0.75, 'stroke-width': 1 }));
      const prev = labelled[labelled.length - 1];
      if (labelled.length < 4 && radius >= 34 && (prev === undefined || prev.radius - radius >= 16)) labelled.push({ radius, level });
    }
    for (const { radius, level } of labelled) {
      const x = CX - radius * Math.SQRT1_2;
      const y = CY - radius * Math.SQRT1_2 + 4;
      addText(rings, 'ep-muted', x, y, `${charge < 0 ? '−' : ''}${formatNumber(level, 0)} V`, 'middle');
    }
  }

  function drawProbe(values: PointValues, calc: PointCalc): void {
    probeLayer.replaceChildren();
    const radius = ringPx(values.distance);
    const x = CX + radius;
    probeLayer.append(svgEl('circle', { class: 'ep-probe-ring', cx: CX, cy: CY, r: radius.toFixed(1) }));
    // Field direction only (not to scale): away from a positive charge, toward a negative one. Outward, the tip stops before
    // the panel; inward, it stops before the charge disc but is never shorter than ARROW_MIN (it may then overlap the disc).
    if (calc.field !== 0) {
      const tip = calc.field > 0
        ? Math.min(x + ARROW_MAX, PANEL_X - 4)
        : x - Math.max(ARROW_MIN, Math.min(ARROW_MAX, radius - CHARGE_R - 3));
      probeLayer.append(svgEl('polygon', { points: arrowPoints(x, CY, tip, CY, 3), fill: COLORS.probe }));
      addText(probeLayer, 'ep-strong', (x + tip) / 2, CY + 17, 'E', 'middle', COLORS.probe);
    }
    probeLayer.append(svgEl('circle', { cx: x, cy: CY, r: 4.5, fill: '#ffffff', stroke: '#0b1220', 'stroke-width': 1.5 }));
    addText(probeLayer, 'ep-strong', x, CY - 10, 'P', 'middle');
  }

  function drawPanel(values: PointValues, calc: PointCalc): void {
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

  function makeReadout(values: PointValues, calc: PointCalc): Readout {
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
    update(values: PointValues): Readout {
      const calc = computePoint(values);
      body.setAttribute('fill', signColor(values.charge));
      sign.textContent = chargeSign(values.charge);
      drawRings(values.charge);
      drawProbe(values, calc);
      drawPanel(values, calc);
      readout = makeReadout(values, calc);
      return readout;
    },
    tick(): Readout {
      return readout;
    },
    reset(): void {},
    destroy(): void {
      root.remove();
    },
  };
}
