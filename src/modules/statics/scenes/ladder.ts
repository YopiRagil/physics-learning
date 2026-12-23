// Lanjut level: a uniform ladder 4 m long leaning at angle theta on a smooth (frictionless) wall, foot on a rough floor, with
// a person standing at the fraction s of its length. Torque about the foot gives the wall force; force balance gives the
// floor normal force and the friction needed (core/physics/statics.ts). Static scene: it redraws when a slider changes. All
// force arrows share one scale (px per newton). The scene only checks the smallest friction coefficient; it does not model
// slipping.
import { formatFixed } from '../../../core/format';
import { STANDARD_GRAVITY } from '../../../core/physics/constants';
import { ladderForces } from '../../../core/physics/statics';
import { arc, createPicture3d, floor } from '../../../core/picture3d';
import { svgEl } from '../../../core/svg';
import type { Readout, Scene } from '../../../core/types';
import type { Vec3 } from '../../../core/view3d';
import { COLORS, mountSvg, one } from './view';

const LADDER_LENGTH = 4; // m (drawing only; the forces do not depend on the length)
const PX_PER_M = 50;
const PX_PER_N = 0.05;
// Picture in px; the origin is where the wall meets the floor, the ladder leans to the right.
const WALL = { height: 218, thickness: 16, depth: 80 };
const RAIL = { apart: 26, size: 4 }; // the two side rails of the ladder
const RUNGS = 7;
const FRONT = RAIL.apart / 2 + 16; // z of the forces, just in front of the ladder

export interface LadderValues {
  /** degrees above the floor */
  angle: number;
  /** kg */
  ladderMass: number;
  /** kg */
  personMass: number;
  /** fraction of the ladder length from the foot, 0..1 */
  position: number;
}

/** Pure physics for this scene: forces in N, the friction coefficient has no unit. */
export function computeLadder({ angle, ladderMass, personMass, position }: LadderValues) {
  return {
    ...ladderForces(ladderMass, personMass, position, angle),
    ladderWeight: ladderMass * STANDARD_GRAVITY,
    personWeight: personMass * STANDARD_GRAVITY,
  };
}

export function createScene(host: HTMLElement): Scene<LadderValues> {
  const { root, svg } = mountSvg(host, 'Tangga bersandar pada dinding licin dengan gaya-gaya yang bekerja padanya');
  svg.append(svgEl('text', { class: 'st-muted', x: 10, y: 14 }, 'Tangga 4 m pada dinding licin dan lantai kasar'));
  const lineN = svgEl('text', { class: 'st-strong', x: 10, y: 32, style: `fill:${COLORS.support}` });
  const lineF = svgEl('text', { class: 'st-strong', x: 10, y: 48 });
  const lineMu = svgEl('text', { class: 'st-strong', x: 10, y: 64 });
  const status1 = svgEl('text', { x: 10, y: 80 });
  const status2 = svgEl('text', { x: 10, y: 95 });
  svg.append(
    lineN,
    lineF,
    lineMu,
    status1,
    status2,
    svgEl('text', { class: 'st-muted', x: 10, y: 280 }, 'Torsi terhadap kaki tangga: F L sin θ = (M/2 + m s) g L cos θ'),
    svgEl('text', { class: 'st-muted', x: 10, y: 295 }, 'Hijau: gaya normal. Ungu: gesek. Kuning: berat. Panjang sebanding gaya.'),
  );

  let values: LadderValues;
  let forces: ReturnType<typeof computeLadder>;

  const picture = createPicture3d(svg, { cx: 330, cy: 244, scale: 1, yaw: 0.2, pitch: 0.16 }, (view) => {
    const rad = (values.angle * Math.PI) / 180;
    const [cos, sin] = [Math.cos(rad), Math.sin(rad)];
    const span = LADDER_LENGTH * PX_PER_M;
    const footX = -span * cos;
    /** Point at the fraction `s` of the ladder, counted from its foot. */
    const at = (s: number, z = 0): Vec3 => [footX + s * span * cos, s * span * sin, z];
    floor(view, -226, WALL.thickness, 0, WALL.depth, '#475569');
    view.box([WALL.thickness / 2, WALL.height / 2, 0], [WALL.thickness, WALL.height, WALL.depth], '#64748b', { bias: -900 });

    for (const z of [-RAIL.apart / 2, RAIL.apart / 2]) {
      const [x, y] = at(0.5);
      view.box([x, y, z], [span, RAIL.size, RAIL.size], '#e2e8f0', { turn: rad, bias: z < 0 ? -200 : 100 });
    }
    for (let i = 1; i <= RUNGS; i += 1) view.line([at(i / (RUNGS + 1), -RAIL.apart / 2), at(i / (RUNGS + 1), RAIL.apart / 2)], '#cbd5e1', 2.6, { bias: -100 });
    const [foot, top, middle] = [at(0, FRONT), at(1, FRONT), at(0.5, FRONT)];
    view.line(arc(foot, 24, 0, rad), '#94a3b8', 1.4, { bias: 300 });
    view.label([foot[0] + 34 * Math.cos(rad / 2), 34 * Math.sin(rad / 2), FRONT], 'st-text', 'θ', { dy: 4 });

    // floor normal (up) and friction (toward the wall) at the foot
    const normal = forces.floorNormal * PX_PER_N;
    const friction = forces.friction * PX_PER_N;
    view.arrow(foot, [foot[0], normal, FRONT], COLORS.support, 5, { bias: 500 });
    view.label([foot[0], Math.max(normal, 22), FRONT], 'st-strong', 'N', { dx: -8, dy: 10, anchor: 'end', fill: COLORS.support });
    view.arrow(foot, [foot[0] + friction, 0, FRONT], COLORS.friction, 5, { bias: 501 });
    view.label([foot[0] + Math.max(friction / 2, 6), 0, FRONT], 'st-strong', 'f', { dy: 16, fill: COLORS.friction });
    // the smooth wall pushes horizontally, away from the wall
    view.arrow(top, [-forces.wall * PX_PER_N, top[1], FRONT], COLORS.support, 5, { bias: 500 });
    view.label([WALL.thickness, top[1], FRONT], 'st-strong', 'F dinding', { dx: 2, dy: 4, anchor: 'start', fill: COLORS.support });
    const drop = forces.ladderWeight * PX_PER_N;
    view.arrow(middle, [middle[0], middle[1] - drop, FRONT], COLORS.weight, 5, { bias: 500 });
    view.label([middle[0], middle[1] - drop, FRONT], 'st-text', 'Mg', { dx: 8, dy: 4, anchor: 'start' });

    // person on a rung; the arrow tip is the contact point, whose line of action sets the lever arm
    if (values.personMass > 0) {
      const [x, y] = at(values.position);
      for (const z of [-5, 5]) view.box([x, y + 8, z], [6, 16, 6], '#1d4ed8', { bias: 200 });
      view.box([x, y + 23, 0], [10, 15, 18], '#f97316', { bias: 210 });
      view.ball([x, y + 37, 0], 6.5, '#fdba74', { bias: 220 });
      const push = forces.personWeight * PX_PER_N;
      view.arrow([x, y + push, FRONT], [x, y, FRONT], COLORS.weight, 5, { bias: 500 });
      view.label([x, y + push / 2, FRONT], 'st-text', 'mg', { dx: -10, dy: 4, anchor: 'end' });
    }
  }, 'st-halo', { yaw: 0.3, pitch: [0.1, 0.26] });

  let readout: Readout;

  function update(next: LadderValues): Readout {
    values = next;
    const { angle, ladderMass, personMass, position } = values;
    const r = computeLadder(values);
    forces = r;
    picture.redraw();

    const tooRough = r.minFriction > 1;
    lineN.textContent = `N lantai = (M + m) g = ${one(r.floorNormal)} N`;
    lineF.textContent = `F dinding = f = ${one(r.wall)} N`;
    lineMu.textContent = `μ minimum = f / N = ${formatFixed(r.minFriction, 3)}`;
    status1.setAttribute('class', tooRough ? 'st-bad' : 'st-muted');
    status2.setAttribute('class', tooRough ? 'st-bad' : 'st-muted');
    status1.textContent = tooRough ? 'μ minimum lebih dari 1: di atas nilai' : 'Tangga tetap diam bila μ lantai';
    status2.textContent = tooRough ? 'khas permukaan biasa.' : `paling sedikit ${formatFixed(r.minFriction, 3)}.`;

    const g = formatFixed(STANDARD_GRAVITY, 3);
    readout = {
      formulaHtml:
        `F<sub>dinding</sub> = (M/2 + m s) g / tan θ = (${formatFixed(ladderMass / 2, 1)} + ${formatFixed(personMass, 0)} × ${formatFixed(position, 1)}) × ${g} / tan ${formatFixed(angle, 0)}° = <b>${one(r.wall)}</b> N<br>` +
        `N<sub>lantai</sub> = (M + m) g = ${formatFixed(ladderMass + personMass, 0)} × ${g} = <b>${one(r.floorNormal)}</b> N<br>` +
        `μ<sub>min</sub> = f / N<sub>lantai</sub> = ${one(r.friction)} / ${one(r.floorNormal)} = <b>${formatFixed(r.minFriction, 3)}</b>`,
      items: [
        { label: 'Sudut tangga dengan lantai (θ)', value: formatFixed(angle, 0), unit: '°' },
        { label: 'Posisi orang (s, fraksi panjang dari kaki)', value: formatFixed(position, 1) },
        { label: 'Berat tangga (M g)', value: one(r.ladderWeight), unit: 'N' },
        { label: 'Berat orang (m g)', value: one(r.personWeight), unit: 'N' },
        { label: 'Gaya normal lantai (N lantai)', value: one(r.floorNormal), unit: 'N' },
        { label: 'Gaya dinding (F dinding)', value: one(r.wall), unit: 'N' },
        { label: 'Gaya gesek yang dibutuhkan (f)', value: one(r.friction), unit: 'N' },
        { label: 'Koefisien gesek statis minimum (μ min)', value: formatFixed(r.minFriction, 3) },
      ],
      note: tooRough
        ? 'Koefisien gesek minimum lebih dari 1, di atas nilai khas permukaan biasa. Dalam model ini tangga hanya diam bila lantai mampu memberi gesek sebesar itu. Perbesar θ atau turunkan posisi orang, lalu amati μ minimum turun.'
        : 'Gesek lantai harus sama besar dengan gaya dinding agar tangga tidak bergeser. Tangga tetap diam bila koefisien gesek statis lantai paling sedikit μ minimum. Makin tegak tangga dan makin rendah posisi orang, makin kecil μ minimum.',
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
