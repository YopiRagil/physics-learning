// Menengah level: a uniform beam 4 m long resting on two supports (0.5 m and 3.5 m from the left end) with one point load.
// Torque balance about the left support gives the right reaction, force balance the left one (core/physics/statics.ts).
// Static scene: it redraws when a slider changes. All force arrows share one scale (px per newton), so their lengths can
// be compared. The load stays between the supports, so both reactions are >= 0.
import { formatFixed } from '../../../core/format';
import { STANDARD_GRAVITY } from '../../../core/physics/constants';
import { beamReactions } from '../../../core/physics/statics';
import { svgEl } from '../../../core/svg';
import type { Readout, Scene } from '../../../core/types';
import { COLORS, createArrow, ground, mountSvg, one, place, px } from './view';

const BEAM_LENGTH = 4; // m
const SUPPORT_A = 0.5; // m from the left end
const SUPPORT_B = 3.5; // m from the left end
const LEFT_X = 40;
const PX_PER_M = 80;
const BEAM_TOP = 130;
const BEAM_BOTTOM = 142;
const PX_PER_N = 0.05;
const DIM_Y = 236;

export interface BeamValues {
  /** kg */
  beamMass: number;
  /** kg */
  loadMass: number;
  /** m from the left end */
  position: number;
}

/** Pure physics for this scene: forces in N, torques in N·m. */
export function computeBeam({ beamMass, loadMass, position }: BeamValues) {
  const r = beamReactions(beamMass, BEAM_LENGTH, SUPPORT_A, SUPPORT_B, loadMass, position);
  const beamWeight = beamMass * STANDARD_GRAVITY;
  const loadWeight = loadMass * STANDARD_GRAVITY;
  return {
    ...r,
    beamWeight,
    loadWeight,
    totalWeight: beamWeight + loadWeight,
    // torque of the right reaction about the left support; equals the torque of both weights about that support
    torqueAboutA: r.right * (SUPPORT_B - SUPPORT_A),
  };
}

const xOf = (meters: number) => LEFT_X + meters * PX_PER_M;

export function createScene(host: HTMLElement): Scene<BeamValues> {
  const { root, svg } = mountSvg(host, 'Balok di atas dua tumpuan dengan satu beban dan gaya tumpuannya');
  svg.append(svgEl('text', { class: 'st-muted', x: 10, y: 14 }, 'Balok seragam 4 m di atas dua tumpuan, dengan satu beban'));

  // supports (fixed)
  for (const [meters, color, name] of [
    [SUPPORT_A, COLORS.first, 'A'],
    [SUPPORT_B, COLORS.second, 'B'],
  ] as const) {
    const x = xOf(meters);
    svg.append(svgEl('polygon', { class: 'st-support', points: `${x},${BEAM_BOTTOM} ${x - 10},158 ${x + 10},158` }));
    ground(svg, x - 18, x + 18, 158);
    svg.append(svgEl('text', { class: 'st-strong', x: x + (name === 'A' ? -16 : 16), y: 156, 'text-anchor': name === 'A' ? 'end' : 'start', style: `fill:${color}` }, name));
  }
  svg.append(
    svgEl('rect', { class: 'st-beam', x: LEFT_X, y: BEAM_TOP, width: BEAM_LENGTH * PX_PER_M, height: BEAM_BOTTOM - BEAM_TOP, rx: 2 }),
  );
  for (let m = 0.5; m < BEAM_LENGTH; m += 0.5) {
    svg.append(svgEl('line', { class: 'st-tick', x1: xOf(m), x2: xOf(m), y1: BEAM_TOP + 1, y2: BEAM_TOP + 5 }));
  }

  const reactionA = createArrow(svg, COLORS.support);
  const reactionB = createArrow(svg, COLORS.support);
  const beamWeightArrow = createArrow(svg, COLORS.weight);
  const loadArrow = createArrow(svg, COLORS.weight);
  const loadBox = svgEl('rect', { fill: 'var(--c-body-b)', stroke: '#7c2d12', 'stroke-width': 1.5, rx: 2 });
  svg.append(loadBox);
  const labelA = svgEl('text', { class: 'st-strong st-halo', 'text-anchor': 'middle', style: `fill:${COLORS.first}` });
  const labelB = svgEl('text', { class: 'st-strong st-halo', 'text-anchor': 'middle', style: `fill:${COLORS.second}` });
  const beamWeightLabel = svgEl('text', { class: 'st-text st-halo', 'text-anchor': 'middle' });
  const loadMassLabel = svgEl('text', { class: 'st-strong st-halo', 'text-anchor': 'middle' });
  const loadWeightLabel = svgEl('text', { class: 'st-text st-halo', 'text-anchor': 'middle' });
  const dimLine = svgEl('line', { class: 'st-dim', x1: LEFT_X, y1: DIM_Y, y2: DIM_Y });
  const dimTickA = svgEl('line', { class: 'st-dim', x1: LEFT_X, x2: LEFT_X, y1: DIM_Y - 4, y2: DIM_Y + 4 });
  const dimTickB = svgEl('line', { class: 'st-dim', y1: DIM_Y - 4, y2: DIM_Y + 4 });
  const dimLabel = svgEl('text', { class: 'st-text st-halo', 'text-anchor': 'middle' });
  const forceLine = svgEl('text', { class: 'st-strong', x: 10, y: 256 });
  const torqueLine = svgEl('text', { class: 'st-text', x: 10, y: 272 });
  svg.append(
    labelA,
    labelB,
    beamWeightLabel,
    loadMassLabel,
    loadWeightLabel,
    dimLine,
    dimTickA,
    dimTickB,
    dimLabel,
    forceLine,
    torqueLine,
    svgEl('text', { class: 'st-muted', x: 10, y: 290 }, 'Panah hijau: gaya tumpuan. Kuning: berat. Panjang panah sebanding gaya.'),
  );

  let readout: Readout;

  function update(values: BeamValues): Readout {
    const { beamMass, loadMass, position } = values;
    const r = computeBeam(values);
    const xA = xOf(SUPPORT_A);
    const xB = xOf(SUPPORT_B);
    const xLoad = xOf(position);

    const tailA = BEAM_BOTTOM + r.left * PX_PER_N;
    const tailB = BEAM_BOTTOM + r.right * PX_PER_N;
    reactionA.set(xA, tailA, xA, BEAM_BOTTOM);
    reactionB.set(xB, tailB, xB, BEAM_BOTTOM);
    place(labelA, xA, Math.max(tailA + 13, 174), `N₁ = ${one(r.left)} N`);
    place(labelB, xB, Math.max(tailB + 13, 174), `N₂ = ${one(r.right)} N`);

    const beamTail = BEAM_BOTTOM + r.beamWeight * PX_PER_N;
    beamWeightArrow.set(xOf(BEAM_LENGTH / 2), BEAM_BOTTOM, xOf(BEAM_LENGTH / 2), beamTail);
    place(beamWeightLabel, xOf(BEAM_LENGTH / 2), beamTail + 13, `Mg = ${one(r.beamWeight)} N`);

    if (loadMass > 0) {
      const s = 14 + 0.2 * loadMass;
      loadBox.setAttribute('visibility', 'visible');
      loadBox.setAttribute('x', px(xLoad - s / 2));
      loadBox.setAttribute('y', px(BEAM_TOP - s));
      loadBox.setAttribute('width', px(s));
      loadBox.setAttribute('height', px(s));
      const tail = BEAM_TOP - s - r.loadWeight * PX_PER_N;
      loadArrow.set(xLoad, tail, xLoad, BEAM_TOP - s);
      place(loadMassLabel, xLoad, tail - 18, `${formatFixed(loadMass, 0)} kg`);
      place(loadWeightLabel, xLoad, tail - 5, `mg = ${one(r.loadWeight)} N`);
    } else {
      loadBox.setAttribute('visibility', 'hidden');
      loadArrow.hide();
      loadMassLabel.setAttribute('visibility', 'hidden');
      place(loadWeightLabel, xLoad, BEAM_TOP - 6, 'tanpa beban');
    }

    dimLine.setAttribute('x2', px(xLoad));
    dimTickB.setAttribute('x1', px(xLoad));
    dimTickB.setAttribute('x2', px(xLoad));
    place(dimLabel, (LEFT_X + xLoad) / 2, DIM_Y - 5, `x = ${formatFixed(position, 2)} m`);

    forceLine.textContent = `Gaya: N₁ + N₂ = (M + m) g = ${one(r.totalWeight)} N`;
    torqueLine.textContent = `Torsi terhadap A: N₂ × 3,0 m = ${one(r.torqueAboutA)} N·m = torsi kedua berat`;

    const nearer = Math.abs(position - BEAM_LENGTH / 2) < 1e-9 ? 'tengah' : position < BEAM_LENGTH / 2 ? 'A' : 'B';
    readout = {
      formulaHtml:
        `N<sub>2</sub> = [M g (L/2 − a) + m g (x − a)] / (b − a) = (${one(r.beamWeight)} × 1,5 + ${one(r.loadWeight)} × ${formatFixed(position - SUPPORT_A, 2)}) / 3,0 = <b>${one(r.right)}</b> N<br>` +
        `N<sub>1</sub> = (M + m) g − N<sub>2</sub> = ${one(r.totalWeight)} − ${one(r.right)} = <b>${one(r.left)}</b> N (dari nilai tak dibulatkan)`,
      items: [
        { label: 'Berat balok (M g)', value: one(r.beamWeight), unit: 'N' },
        { label: 'Berat beban (m g)', value: one(r.loadWeight), unit: 'N' },
        { label: 'Posisi beban dari ujung kiri (x)', value: formatFixed(position, 2), unit: 'm' },
        { label: 'Gaya tumpuan A (N₁, di 0,5 m)', value: one(r.left), unit: 'N' },
        { label: 'Gaya tumpuan B (N₂, di 3,5 m)', value: one(r.right), unit: 'N' },
        { label: 'Jumlah gaya tumpuan (N₁ + N₂)', value: one(r.totalWeight), unit: 'N' },
        { label: 'Torsi terhadap A (N₂ × 3,0 m)', value: one(r.torqueAboutA), unit: 'N·m' },
      ],
      note:
        loadMass === 0
          ? `Tanpa beban, berat balok (${one(r.beamWeight)} N) dibagi sama rata karena titik beratnya tepat di tengah antara kedua tumpuan. Massa balok ${formatFixed(beamMass, 0)} kg.`
          : nearer === 'tengah'
            ? 'Beban tepat di tengah, sama jauh dari kedua tumpuan, jadi kedua tumpuan menahan gaya yang sama. Jumlahnya selalu sama dengan berat total.'
            : `Beban lebih dekat ke tumpuan ${nearer}, jadi tumpuan ${nearer} menahan gaya lebih besar. Jumlah kedua gaya tetap sama dengan berat total; yang berubah hanya pembagiannya.`,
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
