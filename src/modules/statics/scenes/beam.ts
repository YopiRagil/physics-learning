// Menengah level: a uniform beam 4 m long resting on two supports (0.5 m and 3.5 m from the left end) with one point load.
// Torque balance about the left support gives the right reaction, force balance the left one (core/physics/statics.ts).
// Static scene: it redraws when a slider changes. All force arrows share one scale (px per newton), so their lengths can
// be compared. The load stays between the supports, so both reactions are >= 0.
import { formatFixed } from '../../../core/format';
import { STANDARD_GRAVITY } from '../../../core/physics/constants';
import { beamReactions } from '../../../core/physics/statics';
import { BEHIND, createPicture3d, floor } from '../../../core/picture3d';
import { svgEl } from '../../../core/svg';
import type { Readout, Scene } from '../../../core/types';
import type { Vec3 } from '../../../core/view3d';
import { COLORS, mountSvg, one } from './view';

const BEAM_LENGTH = 4; // m
const SUPPORT_A = 0.5; // m from the left end
const SUPPORT_B = 3.5; // m from the left end
const PX_PER_M = 80;
const PX_PER_N = 0.05;
// Picture in px; the origin is the middle of the beam's lower face.
const BEAM = { height: 12, depth: 34 };
const STAND = 72; // height of a support
const FRONT = 27; // z of the support forces, just in front of the stands
const RULER_Z = 42; // z of the distance line on the floor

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

const xOf = (meters: number) => (meters - BEAM_LENGTH / 2) * PX_PER_M;

export function createScene(host: HTMLElement): Scene<BeamValues> {
  const { root, svg } = mountSvg(host, 'Balok di atas dua tumpuan dengan satu beban dan gaya tumpuannya');
  const forceLine = svgEl('text', { class: 'st-strong', x: 10, y: 262 });
  const torqueLine = svgEl('text', { class: 'st-text', x: 10, y: 277 });
  svg.append(
    svgEl('text', { class: 'st-muted', x: 10, y: 14 }, 'Balok seragam 4 m di atas dua tumpuan, dengan satu beban'),
    forceLine,
    torqueLine,
    svgEl('text', { class: 'st-muted', x: 10, y: 292 }, 'Panah hijau: gaya tumpuan. Kuning: berat. Panjang panah sebanding gaya.'),
  );

  let values: BeamValues;
  let forces: ReturnType<typeof computeBeam>;

  const picture = createPicture3d(svg, { cx: 200, cy: 148, scale: 1, yaw: 0.14, pitch: 0.24 }, (view) => {
    floor(view, -178, 178, -STAND, 100, '#334155', 6);
    for (const [meters, force, color, name, index] of [
      [SUPPORT_A, forces.left, COLORS.first, 'A', '₁'],
      [SUPPORT_B, forces.right, COLORS.second, 'B', '₂'],
    ] as const) {
      const x = xOf(meters);
      view.prism([[x, 0], [x - 15, -STAND], [x + 15, -STAND]], 0, BEAM.depth + 10, '#64748b', { bias: -300 });
      const length = force * PX_PER_N;
      view.arrow([x, -length, FRONT], [x, 0, FRONT], COLORS.support, 5, { bias: 500 });
      const side = name === 'A' ? -1 : 1;
      // below a short arrow, beside a long one, so it stays clear of the letter A or B and of the distance line
      const place = length > 40 ? { dx: -8 * side, dy: 2, anchor: side < 0 ? 'start' as const : 'end' as const } : { dy: 13 };
      view.label([x, -Math.max(length, 20), FRONT], 'st-strong', `N${index} = ${one(force)} N`, { ...place, fill: color });
      view.label([x + side * 17, -14, 0], 'st-strong', name, { anchor: side < 0 ? 'end' : 'start', fill: color });
    }
    view.box([0, BEAM.height / 2, 0], [BEAM_LENGTH * PX_PER_M, BEAM.height, BEAM.depth], '#94a3b8');
    for (let m = 0.5; m < BEAM_LENGTH; m += 0.5) view.line([[xOf(m), BEAM.height, -BEAM.depth / 2], [xOf(m), BEAM.height, BEAM.depth / 2]], '#fde68a', 0.8, { bias: 1, opacity: 0.7 });
    const drop = forces.beamWeight * PX_PER_N;
    view.arrow([0, BEAM.height / 2, FRONT], [0, BEAM.height / 2 - drop, FRONT], COLORS.weight, 5, { bias: 500 });
    view.label([0, BEAM.height / 2 - drop, FRONT], 'st-text', `Mg = ${one(forces.beamWeight)} N`, { dy: 13 });

    const x = xOf(values.position);
    if (values.loadMass > 0) {
      const s = 14 + 0.2 * values.loadMass;
      const top = BEAM.height + s;
      const tail: Vec3 = [x, top + forces.loadWeight * PX_PER_N, 0];
      view.box([x, BEAM.height + s / 2, 0], [s, s, s], '#f97316', { bias: 200 });
      view.arrow(tail, [x, top, 0], COLORS.weight, 5, { bias: 500 });
      view.label(tail, 'st-strong', `${formatFixed(values.loadMass, 0)} kg`, { dy: -18 });
      view.label(tail, 'st-text', `mg = ${one(forces.loadWeight)} N`, { dy: -5 });
    } else {
      view.label([x, BEAM.height, 0], 'st-text', 'tanpa beban', { dy: -10 });
    }

    // distance of the load from the left end, on the floor in front of the beam
    const left = xOf(0);
    const mark = (at: number): void => view.line([[at, -STAND, RULER_Z - 6], [at, -STAND, RULER_Z + 6]], '#cbd5e1', 1.4, { bias: BEHIND / 2 });
    view.line([[left, -STAND, RULER_Z], [x, -STAND, RULER_Z]], '#cbd5e1', 1.4, { bias: BEHIND / 2 });
    mark(left);
    mark(x);
    view.label([(left + x) / 2, -STAND, RULER_Z], 'st-text', `x = ${formatFixed(values.position, 2)} m`, { dy: 14 });
  }, 'st-halo', { yaw: 0.24, pitch: [0.12, 0.34] });

  let readout: Readout;

  function update(next: BeamValues): Readout {
    values = next;
    const { beamMass, loadMass, position } = values;
    const r = computeBeam(values);
    forces = r;
    picture.redraw();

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
    reset() {
      picture.resetView();
      if (forces) picture.redraw();
    },
    destroy() {
      root.remove();
    },
  };
}
