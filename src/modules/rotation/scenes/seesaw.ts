// Dasar level: a seesaw (weightless plank on a central pivot) with two masses. Each side turns the plank with the torque
// tau = m g d; the larger torque wins. Animated in 3D: held level, released, and the net torque turns the plank with
// alpha = net / (m1 d1^2 + m2 d2^2) until its end meets the floor; before it is played the picture shows the outcome. Values
// come from core/physics/rotation.ts; the picture from core/seesaw3d.ts.
import { formatFixed } from '../../../core/format';
import { STANDARD_GRAVITY } from '../../../core/physics/constants';
import { seesaw } from '../../../core/physics/rotation';
import type { Balance } from '../../../core/physics/rotation';
import { drawSeesaw, tipping, type Tipping } from '../../../core/seesaw3d';
import { svgEl } from '../../../core/svg';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, createView3d, type Camera } from '../../../core/view3d';
import { COLORS, mountSvg } from './view';

// Slider limits. Keep in sync with the manifest (distance in m from 0.5 to 2.5).
const HALF_PLANK = 2.5;

// Drawing geometry (viewBox 0 0 400 300).
const PX_PER_M = 66; // 2.5 m -> 165 px
const PIVOT_HEIGHT = 36; // px, 0.55 m
/** Tilt at which the end of the plank meets the floor, rad (about 12.6 degrees). */
const LIMIT = Math.asin(PIVOT_HEIGHT / (HALF_PLANK * PX_PER_M));

export interface SeesawValues {
  m1: number;
  d1: number;
  m2: number;
  d2: number;
}

export interface SeesawCalc {
  left: number;
  right: number;
  net: number;
  state: Balance;
  balancingDistance: number;
  weight1: number;
  weight2: number;
}

/** Pure physics for this scene: m in kg, d in m. */
export function computeSeesaw({ m1, d1, m2, d2 }: SeesawValues): SeesawCalc {
  const s = seesaw(m1, d1, m2, d2);
  return { left: s.left, right: s.right, net: s.net, state: s.state, balancingDistance: s.balancingDistance, weight1: m1 * STANDARD_GRAVITY, weight2: m2 * STANDARD_GRAVITY };
}

const blockSize = (mass: number): number => 14 + 2.4 * mass; // 1 kg -> 16 px, 10 kg -> 38 px
const arrowLength = (mass: number): number => 10 + 1.8 * mass;

const STATE_TEXT: Record<Balance, string> = {
  seimbang: 'Seimbang: τ₁ = τ₂, papan tidak berputar',
  'kiri-turun': 'Sisi kiri turun: τ₁ lebih besar dari τ₂',
  'kanan-turun': 'Sisi kanan turun: τ₂ lebih besar dari τ₁',
};

export function createScene(host: HTMLElement): Scene<SeesawValues> {
  const { root, svg } = mountSvg(host, 'Jungkat-jungkit dengan dua beban: papan miring ke sisi yang torsinya lebih besar');
  const stateLabel = svgEl('text', { class: 'ro-strong', x: 200, y: 42, 'text-anchor': 'middle' });
  const paceLabel = svgEl('text', { class: 'ro-muted', x: 200, y: 57, 'text-anchor': 'middle' });
  const picture = svgEl('g');
  const columnLeft = [
    svgEl('text', { class: 'ro-strong', x: 12, y: 236, style: `fill:${COLORS.left}` }),
    svgEl('text', { class: 'ro-text', x: 12, y: 252 }),
    svgEl('text', { class: 'ro-strong', x: 12, y: 268, style: `fill:${COLORS.left}` }),
  ];
  const columnRight = [
    svgEl('text', { class: 'ro-strong', x: 388, y: 236, 'text-anchor': 'end', style: `fill:${COLORS.right}` }),
    svgEl('text', { class: 'ro-text', x: 388, y: 252, 'text-anchor': 'end' }),
    svgEl('text', { class: 'ro-strong', x: 388, y: 268, 'text-anchor': 'end', style: `fill:${COLORS.right}` }),
  ];
  const legend = svgEl('text', { class: 'ro-muted', x: 200, y: 290, 'text-anchor': 'middle' });

  svg.append(
    svgEl('text', { class: 'ro-muted', x: 10, y: 18 }, 'Jungkat-jungkit: papan 5 m dengan tumpuan di tengah (tanda tiap 0,5 m)'),
    stateLabel,
    paceLabel,
    picture,
    ...columnLeft,
    ...columnRight,
    legend,
  );

  const camera: Camera = { cx: 200, cy: 152, scale: 1, yaw: 0, pitch: 0.34 };
  const view = createView3d(camera, (layer, cls, x, y, content, anchor = 'start', fill) =>
    layer.append(svgEl('text', { class: `${cls} ro-halo`, x: x.toFixed(1), y: y.toFixed(1), 'text-anchor': anchor, ...(fill ? { style: `fill:${fill}` } : {}) }, content)),
  );
  let values: SeesawValues;
  let calc: SeesawCalc;
  let motion: Tipping;
  /** Seconds since the start; null before the run: the picture shows the outcome. */
  let time: number | null = null;
  const orbit = attachOrbit(svg, camera, () => drawPicture());

  function drawPicture(): void {
    const { m1, d1, m2, d2 } = values;
    const load = (mass: number, distance: number, color: string) => ({
      distance: distance * PX_PER_M,
      size: blockSize(mass),
      weight: arrowLength(mass),
      color,
      weightColor: '#facc15',
      massText: `${formatFixed(mass, 0)} kg`,
      distanceText: `${formatFixed(distance, 2)} m`,
    });
    picture.replaceChildren();
    drawSeesaw(view, {
      halfPlank: HALF_PLANK * PX_PER_M,
      mark: 0.5 * PX_PER_M,
      pivotHeight: PIVOT_HEIGHT,
      tilt: motion.tilt(time ?? motion.end),
      left: load(m1, d1, COLORS.left),
      right: load(m2, d2, COLORS.right),
      balance: calc.state !== 'seimbang' && calc.balancingDistance <= HALF_PLANK ? calc.balancingDistance * PX_PER_M : null,
      balanceColor: COLORS.right,
      textClass: 'ro-strong',
      smallClass: 'ro-muted',
    });
    view.paint(picture);
    paceLabel.textContent = time === null ? '' : motion.pace;
  }

  function draw() {
    const { m1, d1, m2, d2 } = values;
    const onPlank = calc.balancingDistance <= HALF_PLANK;
    drawPicture();
    stateLabel.textContent = STATE_TEXT[calc.state];
    columnLeft[0].textContent = `Kiri: ${formatFixed(m1, 0)} kg di ${formatFixed(d1, 2)} m`;
    columnLeft[1].textContent = `w₁ = ${formatFixed(calc.weight1, 2)} N`;
    columnLeft[2].textContent = `τ₁ = ${formatFixed(calc.left, 2)} N·m`;
    columnRight[0].textContent = `Kanan: ${formatFixed(m2, 0)} kg di ${formatFixed(d2, 2)} m`;
    columnRight[1].textContent = `w₂ = ${formatFixed(calc.weight2, 2)} N`;
    columnRight[2].textContent = `τ₂ = ${formatFixed(calc.right, 2)} N·m`;
    legend.textContent = calc.state === 'seimbang'
      ? 'Kedua torsi sama besar: d₂ sudah tepat di jarak seimbang.'
      : onPlank
      ? `Kotak putus-putus: seimbang di d₂ = ${formatFixed(calc.balancingDistance, 2)} m${calc.balancingDistance < 0.5 ? ' (di bawah batas penggeser 0,5 m)' : ''}`
      : `Seimbang butuh d₂ = ${formatFixed(calc.balancingDistance, 2)} m: di luar papan (maks 2,5 m)`;
  }

  function readout(): Readout {
    const { m1, d1, m2, d2 } = values;
    const onPlank = calc.balancingDistance <= HALF_PLANK;
    const stateName = calc.state === 'seimbang' ? 'Seimbang' : calc.state === 'kiri-turun' ? 'Sisi kiri turun' : 'Sisi kanan turun';
    let note =
      'Yang menentukan adalah torsi (gaya × jarak ke tumpuan), bukan berat saja: beban ringan yang jauh dari tumpuan bisa mengalahkan beban berat yang dekat. Percepatan gravitasi sama untuk kedua beban sehingga saling meniadakan: seimbang bila m₁ d₁ = m₂ d₂. Saat Mulai ditekan, papan dilepas dari keadaan datar dan torsi neto memutarnya sampai ujungnya menyentuh lantai; lajunya dihitung dari α = (τ₂ − τ₁) / (m₁ d₁² + m₂ d₂²) dengan torsi papan datar. Papan yang seimbang tidak berputar sendiri; ia hanya bergoyang karena disentuh pelan.';
    if (calc.state === 'seimbang') note = `Papan seimbang. ${note}`;
    else if (!onPlank) note = `Agar seimbang, beban kanan harus berada ${formatFixed(calc.balancingDistance, 2)} m dari tumpuan, di luar papan (setiap sisi hanya 2,5 m). Coba tambah massa beban kanan atau kurangi torsi sisi kiri. ${note}`;
    return {
      formulaHtml:
        'τ = F r sin θ = m g d (gaya berat tegak lurus papan, sin 90° = 1)<br>' +
        `τ<sub>1</sub> = ${formatFixed(m1, 0)} × 9,80665 × ${formatFixed(d1, 2)} = <b>${formatFixed(calc.left, 2)}</b> N·m, ` +
        `τ<sub>2</sub> = ${formatFixed(m2, 0)} × 9,80665 × ${formatFixed(d2, 2)} = <b>${formatFixed(calc.right, 2)}</b> N·m<br>` +
        `d<sub>2</sub> seimbang = m<sub>1</sub> d<sub>1</sub> / m<sub>2</sub> = <b>${formatFixed(calc.balancingDistance, 2)}</b> m`,
      items: [
        { label: 'Massa kiri (m₁)', value: formatFixed(m1, 0), unit: 'kg' },
        { label: 'Jarak kiri (d₁)', value: formatFixed(d1, 2), unit: 'm' },
        { label: 'Massa kanan (m₂)', value: formatFixed(m2, 0), unit: 'kg' },
        { label: 'Jarak kanan (d₂)', value: formatFixed(d2, 2), unit: 'm' },
        { label: 'Gaya berat kiri (w₁ = m₁ g)', value: formatFixed(calc.weight1, 2), unit: 'N' },
        { label: 'Gaya berat kanan (w₂ = m₂ g)', value: formatFixed(calc.weight2, 2), unit: 'N' },
        { label: 'Torsi kiri (τ₁ = m₁ g d₁)', value: formatFixed(calc.left, 2), unit: 'N·m' },
        { label: 'Torsi kanan (τ₂ = m₂ g d₂)', value: formatFixed(calc.right, 2), unit: 'N·m' },
        { label: 'Selisih torsi (τ₂ − τ₁)', value: formatFixed(calc.net, 2), unit: 'N·m' },
        { label: 'Keadaan', value: stateName },
        { label: 'Jarak seimbang beban kanan (d₂ = m₁ d₁ / m₂)', value: formatFixed(calc.balancingDistance, 2), unit: 'm' },
      ],
      note,
    };
  }

  function apply(next: SeesawValues): Readout {
    values = next;
    calc = computeSeesaw(values);
    motion = tipping(calc.state === 'seimbang' ? 0 : calc.net, values.m1 * values.d1 ** 2 + values.m2 * values.d2 ** 2, LIMIT);
    time = null;
    draw();
    return readout();
  }

  return {
    update: apply,
    tick(dt) {
      time = (time ?? 0) + dt;
      drawPicture();
      return { ...readout(), done: time >= motion.end };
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
