// Lanjut level: a uniform ladder 4 m long leaning at angle theta on a smooth (frictionless) wall, foot on a rough floor, with
// a person standing at the fraction s of its length. Torque about the foot gives the wall force; force balance gives the
// floor normal force and the friction needed (core/physics/statics.ts). Static scene: it redraws when a slider changes. All
// force arrows share one scale (px per newton). The scene only checks the smallest friction coefficient; it does not model
// slipping.
import { formatFixed } from '../../../core/format';
import { STANDARD_GRAVITY } from '../../../core/physics/constants';
import { ladderForces } from '../../../core/physics/statics';
import { svgEl } from '../../../core/svg';
import type { Readout, Scene } from '../../../core/types';
import { COLORS, createArrow, ground, mountSvg, one, place, px, wall } from './view';

const LADDER_LENGTH = 4; // m (drawing only; the forces do not depend on the length)
const WALL_X = 330;
const FLOOR_Y = 250;
const PX_PER_M = 50;
const PX_PER_N = 0.05;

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
  ground(svg, 120, WALL_X, FLOOR_Y);
  wall(svg, WALL_X, 20, FLOOR_Y);

  const arc = svgEl('path', { class: 'st-arc' });
  const theta = svgEl('text', { class: 'st-text', 'text-anchor': 'middle' }, 'θ');
  const ladder = svgEl('line', { class: 'st-ladder' });
  const rungs = svgEl('g');
  svg.append(arc, theta, rungs, ladder);
  const body = svgEl('line', { class: 'st-person' });
  const head = svgEl('circle', { class: 'st-head', r: 5 });
  svg.append(body, head);

  const floorArrow = createArrow(svg, COLORS.support);
  const frictionArrow = createArrow(svg, COLORS.friction);
  const wallArrow = createArrow(svg, COLORS.support);
  const ladderWeightArrow = createArrow(svg, COLORS.weight);
  const personArrow = createArrow(svg, COLORS.weight);
  const floorLabel = svgEl('text', { class: 'st-strong st-halo', style: `fill:${COLORS.support}` }, 'N');
  const frictionLabel = svgEl('text', { class: 'st-strong st-halo', 'text-anchor': 'middle', style: `fill:${COLORS.friction}` }, 'f');
  const wallLabel = svgEl('text', { class: 'st-strong st-halo', style: `fill:${COLORS.support}` }, 'F dinding');
  const ladderWeightLabel = svgEl('text', { class: 'st-text st-halo' }, 'Mg');
  const personLabel = svgEl('text', { class: 'st-text st-halo', 'text-anchor': 'end' }, 'mg');
  svg.append(floorLabel, frictionLabel, wallLabel, ladderWeightLabel, personLabel);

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

  let readout: Readout;

  function update(values: LadderValues): Readout {
    const { angle, ladderMass, personMass, position } = values;
    const r = computeLadder(values);
    const rad = (angle * Math.PI) / 180;
    const cos = Math.cos(rad);
    const sin = Math.sin(rad);
    const span = LADDER_LENGTH * PX_PER_M;
    const footX = WALL_X - span * cos;
    const topY = FLOOR_Y - span * sin;
    const at = (s: number) => ({ x: footX + s * span * cos, y: FLOOR_Y - s * span * sin });

    ladder.setAttribute('x1', px(footX));
    ladder.setAttribute('y1', px(FLOOR_Y));
    ladder.setAttribute('x2', px(WALL_X));
    ladder.setAttribute('y2', px(topY));
    rungs.replaceChildren();
    for (let i = 1; i < 8; i += 1) {
      const p = at(i / 8);
      // short tick perpendicular to the ladder
      rungs.append(svgEl('line', { class: 'st-rung', x1: px(p.x - 6 * sin), y1: px(p.y - 6 * cos), x2: px(p.x + 6 * sin), y2: px(p.y + 6 * cos) }));
    }
    const radius = 24;
    arc.setAttribute('d', `M ${px(footX + radius)} ${FLOOR_Y} A ${radius} ${radius} 0 0 0 ${px(footX + radius * cos)} ${px(FLOOR_Y - radius * sin)}`);
    const half = rad / 2;
    place(theta, footX + 33 * Math.cos(half), FLOOR_Y - 33 * Math.sin(half) + 4, 'θ');

    // floor normal (up) and friction (toward the wall) at the foot
    const nTip = FLOOR_Y - r.floorNormal * PX_PER_N;
    floorArrow.set(footX, FLOOR_Y, footX, nTip);
    place(floorLabel, footX + 6, Math.min(nTip + 10, 238), 'N');
    const fLen = r.friction * PX_PER_N;
    frictionArrow.set(footX, FLOOR_Y, footX + fLen, FLOOR_Y);
    place(frictionLabel, footX + Math.max(fLen / 2, 6), FLOOR_Y + 19, 'f');

    // smooth wall pushes horizontally, away from the wall
    wallArrow.set(WALL_X, topY, WALL_X - r.wall * PX_PER_N, topY);
    // label outside the wall, beside the arrow tail, so it never meets the ladder or the person
    place(wallLabel, WALL_X + 11, topY + 4, 'F dinding');

    // ladder weight at its middle
    const mid = at(0.5);
    const mgLen = r.ladderWeight * PX_PER_N;
    ladderWeightArrow.set(mid.x, mid.y, mid.x, mid.y + mgLen);
    place(ladderWeightLabel, mid.x + 7, mid.y + mgLen + 2, 'Mg');

    // person: body above the rung, the weight it puts on the ladder drawn exactly on the contact point (its line of action sets the lever arm)
    if (personMass > 0) {
      const p = at(position);
      const bx = p.x;
      body.setAttribute('visibility', 'visible');
      head.setAttribute('visibility', 'visible');
      body.setAttribute('x1', px(bx));
      body.setAttribute('x2', px(bx));
      body.setAttribute('y1', px(p.y));
      body.setAttribute('y2', px(p.y - 20));
      head.setAttribute('cx', px(bx));
      head.setAttribute('cy', px(p.y - 26));
      const len = r.personWeight * PX_PER_N;
      personArrow.set(bx, p.y - len, bx, p.y);
      place(personLabel, bx - 7, p.y - len / 2 + 4, 'mg');
    } else {
      body.setAttribute('visibility', 'hidden');
      head.setAttribute('visibility', 'hidden');
      personArrow.hide();
      personLabel.setAttribute('visibility', 'hidden');
    }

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
    reset() {},
    destroy() {
      root.remove();
    },
  };
}
