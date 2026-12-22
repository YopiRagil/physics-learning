// Dasar level: a seesaw with mass m1 at distance d1 left of the pivot and mass m2 at d2 right of it. Each weight gives a
// torque m g d about the pivot. Animated in 3D: held level, released, and the net torque turns the plank with
// alpha = net / (m1 d1^2 + m2 d2^2) until its end meets the floor; before it is played the picture shows the outcome. The
// torques are those of the level plank. The balance distance m1 d1 / m2 for the right mass is marked on the plank when it lies
// within the slider range. The picture comes from core/seesaw3d.ts.
import { formatFixed } from '../../../core/format';
import { STANDARD_GRAVITY } from '../../../core/physics/constants';
import { balanceDistance, seesawNetTorque, weightTorque } from '../../../core/physics/statics';
import { drawSeesaw, tipping, type Tipping } from '../../../core/seesaw3d';
import { svgEl } from '../../../core/svg';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, createView3d, type Camera } from '../../../core/view3d';
import { COLORS, mountSvg, one } from './view';

const PX_PER_M = 48;
const HALF_LENGTH_M = 3.4; // drawn half length of the plank
const MAX_D = 3; // largest distance on the sliders, m
const PIVOT_HEIGHT = 36; // px
const ARROW_PX_PER_KG = 3.2;
/** Tilt at which the end of the plank meets the floor, rad. */
const LIMIT = Math.asin(PIVOT_HEIGHT / (HALF_LENGTH_M * PX_PER_M));

export interface LeverValues {
  /** kg */
  m1: number;
  /** m */
  d1: number;
  /** kg */
  m2: number;
  /** m */
  d2: number;
}

/** Pure physics for this scene (core/physics/statics.ts): torques in N·m, distances in m. */
export function computeLever({ m1, d1, m2, d2 }: LeverValues) {
  const left = weightTorque(m1, d1);
  const right = weightTorque(m2, d2);
  const net = seesawNetTorque(m1, d1, m2, d2);
  // equal products m d can differ in the last bit after multiplying by g; treat that as balanced
  const balanced = Math.abs(net) <= 1e-9 * Math.max(left, right);
  return { left, right, net: balanced ? 0 : net, balanced, balance: balanceDistance(m1, d1, m2) };
}

const boxSize = (mass: number) => 16 + 2 * mass;

export function createScene(host: HTMLElement): Scene<LeverValues> {
  const { root, svg } = mountSvg(host, 'Jungkat-jungkit dengan dua beban dan torsi masing-masing');
  svg.append(svgEl('text', { class: 'st-muted', x: 10, y: 14 }, 'Jungkat-jungkit: torsi tiap beban τ = m g d'));
  const leftTorque = svgEl('text', { class: 'st-strong', x: 10, y: 34, style: `fill:${COLORS.first}` });
  const rightTorque = svgEl('text', { class: 'st-strong', x: 390, y: 34, 'text-anchor': 'end', style: `fill:${COLORS.second}` });
  const status = svgEl('text', { class: 'st-strong', x: 200, y: 56, 'text-anchor': 'middle' });
  svg.append(leftTorque, rightTorque, status);

  const paceLabel = svgEl('text', { class: 'st-muted', x: 200, y: 71, 'text-anchor': 'middle' });
  const picture = svgEl('g');
  const balanceText = svgEl('text', { class: 'st-text', x: 200, y: 258, 'text-anchor': 'middle' });
  svg.append(
    paceLabel,
    picture,
    balanceText,
    svgEl('text', { class: 'st-muted', x: 200, y: 275, 'text-anchor': 'middle' }, 'Panah kuning: gaya berat. Kotak hijau putus-putus: posisi seimbang m₂.'),
    svgEl('text', { class: 'st-muted', x: 200, y: 290, 'text-anchor': 'middle' }, 'Garis tipis di papan tiap 0,5 m.'),
  );
  const camera: Camera = { cx: 200, cy: 166, scale: 1, yaw: 0, pitch: 0.34 };
  const view = createView3d(camera, (layer, cls, x, y, content, anchor = 'start', fill) =>
    layer.append(svgEl('text', { class: `${cls} st-halo`, x: x.toFixed(1), y: y.toFixed(1), 'text-anchor': anchor, ...(fill ? { style: `fill:${fill}` } : {}) }, content)),
  );
  let values: LeverValues;
  let result: ReturnType<typeof computeLever>;
  let motion: Tipping;
  /** Seconds since the start; null before the run: the picture shows the outcome. */
  let time: number | null = null;
  const orbit = attachOrbit(svg, camera, () => drawPicture());

  function drawPicture(): void {
    const { m1, d1, m2, d2 } = values;
    const load = (mass: number, distance: number, color: string, name: string) => ({
      distance: distance * PX_PER_M,
      size: boxSize(mass),
      weight: ARROW_PX_PER_KG * mass,
      color,
      weightColor: COLORS.weight,
      massText: `${formatFixed(mass, 0)} kg`,
      distanceText: `${name} = ${formatFixed(distance, 1)} m`,
    });
    picture.replaceChildren();
    drawSeesaw(view, {
      halfPlank: HALF_LENGTH_M * PX_PER_M,
      mark: 0.5 * PX_PER_M,
      pivotHeight: PIVOT_HEIGHT,
      tilt: motion.tilt(time ?? motion.end),
      left: load(m1, d1, COLORS.first, 'd₁'),
      right: load(m2, d2, COLORS.second, 'd₂'),
      balance: !result.balanced && result.balance <= MAX_D + 1e-9 ? result.balance * PX_PER_M : null,
      balanceColor: '#4ade80',
      textClass: 'st-strong',
      smallClass: 'st-strong',
    });
    view.paint(picture);
    paceLabel.textContent = time === null ? '' : motion.pace;
  }

  let readout: Readout;

  function update(next: LeverValues): Readout {
    values = next;
    const { m1, d1, m2, d2 } = values;
    const r = computeLever(values);
    result = r;
    motion = tipping(r.net, m1 * d1 ** 2 + m2 * d2 ** 2, LIMIT);
    time = null;
    drawPicture();
    const markVisible = r.balance <= MAX_D + 1e-9;

    leftTorque.textContent = `τ kiri = ${one(r.left)} N·m`;
    rightTorque.textContent = `τ kanan = ${one(r.right)} N·m`;
    status.setAttribute('class', r.balanced ? 'st-ok' : 'st-strong');
    status.textContent = r.balanced
      ? 'Seimbang: torsi kiri = torsi kanan, papan datar'
      : r.net < 0
        ? 'Torsi kiri lebih besar: papan berputar turun ke kiri'
        : 'Torsi kanan lebih besar: papan berputar turun ke kanan';
    balanceText.textContent = `Jarak seimbang m₂ = m₁ d₁ / m₂ = ${formatFixed(r.balance, 2)} m${markVisible ? '' : ' (lebih dari 3,0 m)'}`;

    const g = formatFixed(STANDARD_GRAVITY, 3);
    readout = {
      formulaHtml:
        `τ<sub>kiri</sub> = m<sub>1</sub> g d<sub>1</sub> = ${formatFixed(m1, 0)} × ${g} × ${formatFixed(d1, 1)} = <b>${one(r.left)}</b> N·m<br>` +
        `τ<sub>kanan</sub> = m<sub>2</sub> g d<sub>2</sub> = ${formatFixed(m2, 0)} × ${g} × ${formatFixed(d2, 1)} = <b>${one(r.right)}</b> N·m<br>` +
        `τ<sub>neto</sub> = τ<sub>kanan</sub> − τ<sub>kiri</sub> = <b>${one(r.net)}</b> N·m`,
      items: [
        { label: 'Berat beban kiri (m₁ g)', value: one(m1 * STANDARD_GRAVITY), unit: 'N' },
        { label: 'Torsi kiri (τ kiri)', value: one(r.left), unit: 'N·m' },
        { label: 'Berat beban kanan (m₂ g)', value: one(m2 * STANDARD_GRAVITY), unit: 'N' },
        { label: 'Torsi kanan (τ kanan)', value: one(r.right), unit: 'N·m' },
        { label: 'Torsi neto (τ kanan − τ kiri)', value: one(r.net), unit: 'N·m' },
        { label: 'Keadaan', value: r.balanced ? 'Seimbang' : r.net < 0 ? 'Turun ke kiri' : 'Turun ke kanan' },
        { label: 'Jarak seimbang m₂ (m₁ d₁ / m₂)', value: formatFixed(r.balance, 2), unit: 'm' },
      ],
      note: r.balanced
        ? 'Torsi kiri sama dengan torsi kanan, jadi torsi neto nol dan papan tidak berputar. Massa yang lebih ringan bisa mengimbangi massa yang lebih berat asal jaraknya ke titik tumpu lebih jauh.'
        : 'Torsi neto tidak nol, jadi papan berputar ke sisi dengan torsi lebih besar. Torsi dihitung untuk papan datar; Mulai melepas papan dari keadaan datar sampai ujungnya menyentuh lantai. Geser m₂ ke kotak hijau (bila ada) agar seimbang.',
    };
    return readout;
  }

  return {
    update,
    tick(dt) {
      time = (time ?? 0) + dt;
      drawPicture();
      return { ...readout, done: time >= motion.end };
    },
    reset() {
      time = null;
      orbit.reset();
      if (values) drawPicture();
    },
    destroy() {
      root.remove();
    },
  };
}
