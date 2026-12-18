// Dasar level: a seesaw with mass m1 at distance d1 left of the pivot and mass m2 at d2 right of it. Each weight gives a
// torque m g d about the pivot. Static scene: the plank is drawn tilted by a fixed small angle toward the side with the larger
// torque (or level when the torques are equal); the tilt only shows the turning direction and the torques are those of the
// level plank. The balance distance m1 d1 / m2 for the right mass is marked on the plank when it lies within the slider range.
import { formatFixed } from '../../../core/format';
import { STANDARD_GRAVITY } from '../../../core/physics/constants';
import { balanceDistance, seesawNetTorque, weightTorque } from '../../../core/physics/statics';
import { svgEl } from '../../../core/svg';
import type { Readout, Scene } from '../../../core/types';
import { COLORS, createArrow, mountSvg, one, place, px } from './view';

const PIVOT_X = 200;
const PIVOT_Y = 180; // bottom of the plank at the pivot (rotation centre)
const PLANK_TOP = 172;
const PX_PER_M = 45;
const HALF_LENGTH_M = 3.4; // drawn half length of the plank
const MAX_D = 3; // largest distance on the sliders, m
const TILT_DEG = 6;
const ARROW_PX_PER_KG = 4.5;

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
  const status = svgEl('text', { class: 'st-strong', x: PIVOT_X, y: 56, 'text-anchor': 'middle' });
  svg.append(leftTorque, rightTorque, status);

  // ground and pivot (fixed)
  svg.append(svgEl('line', { class: 'st-ground', x1: 20, x2: 380, y1: 222, y2: 222 }));
  for (let x = 28; x <= 380; x += 10) svg.append(svgEl('line', { class: 'st-hatch', x1: x, y1: 222, x2: x - 7, y2: 229 }));
  svg.append(svgEl('polygon', { class: 'st-pivot', points: `${PIVOT_X},${PIVOT_Y} ${PIVOT_X - 14},222 ${PIVOT_X + 14},222` }));

  // plank group, rotated about the pivot
  const plankGroup = svgEl('g');
  const halfPx = HALF_LENGTH_M * PX_PER_M;
  plankGroup.append(svgEl('rect', { class: 'st-plank', x: PIVOT_X - halfPx, y: PLANK_TOP, width: 2 * halfPx, height: PIVOT_Y - PLANK_TOP, rx: 2 }));
  for (let d = 0.5; d <= HALF_LENGTH_M + 1e-9; d += 0.5) {
    for (const side of [-1, 1]) {
      const x = PIVOT_X + side * d * PX_PER_M;
      plankGroup.append(svgEl('line', { class: 'st-tick', x1: x, x2: x, y1: PLANK_TOP + 1, y2: PIVOT_Y - 1 }));
    }
  }
  const balanceMark = svgEl('line', { class: 'st-balance', y1: 132, y2: PIVOT_Y });
  const box1 = svgEl('rect', { fill: COLORS.first, stroke: '#0c4a6e', 'stroke-width': 1.5, rx: 2 });
  const box2 = svgEl('rect', { fill: COLORS.second, stroke: '#7c2d12', 'stroke-width': 1.5, rx: 2 });
  const label1 = svgEl('text', { class: 'st-strong st-halo', 'text-anchor': 'middle' });
  const label2 = svgEl('text', { class: 'st-strong st-halo', 'text-anchor': 'middle' });
  plankGroup.append(balanceMark, box1, box2, label1, label2);
  svg.append(plankGroup);
  const weight1 = createArrow(svg, COLORS.weight, 4);
  const weight2 = createArrow(svg, COLORS.weight, 4);

  const dist1 = svgEl('text', { class: 'st-strong', x: 110, y: 244, 'text-anchor': 'middle', style: `fill:${COLORS.first}` });
  const dist2 = svgEl('text', { class: 'st-strong', x: 290, y: 244, 'text-anchor': 'middle', style: `fill:${COLORS.second}` });
  const balanceText = svgEl('text', { class: 'st-text', x: PIVOT_X, y: 262, 'text-anchor': 'middle' });
  svg.append(
    dist1,
    dist2,
    balanceText,
    svgEl('text', { class: 'st-muted', x: PIVOT_X, y: 278, 'text-anchor': 'middle' }, 'Panah kuning: gaya berat. Garis hijau putus-putus: posisi seimbang m₂.'),
    svgEl('text', { class: 'st-muted', x: PIVOT_X, y: 293, 'text-anchor': 'middle' }, 'Garis tipis tiap 0,5 m. Kemiringan hanya menunjukkan arah putar.'),
  );

  let readout: Readout;

  function update(values: LeverValues): Readout {
    const { m1, d1, m2, d2 } = values;
    const r = computeLever(values);
    const angle = r.balanced ? 0 : r.net > 0 ? TILT_DEG : -TILT_DEG;
    plankGroup.setAttribute('transform', `rotate(${angle} ${PIVOT_X} ${PIVOT_Y})`);
    const rad = (angle * Math.PI) / 180;
    const toWorld = (x: number, y: number) => ({
      x: PIVOT_X + (x - PIVOT_X) * Math.cos(rad) - (y - PIVOT_Y) * Math.sin(rad),
      y: PIVOT_Y + (x - PIVOT_X) * Math.sin(rad) + (y - PIVOT_Y) * Math.cos(rad),
    });

    const placeBox = (box: SVGRectElement, label: SVGTextElement, arrow: ReturnType<typeof createArrow>, mass: number, x: number) => {
      const s = boxSize(mass);
      box.setAttribute('x', px(x - s / 2));
      box.setAttribute('y', px(PLANK_TOP - s));
      box.setAttribute('width', px(s));
      box.setAttribute('height', px(s));
      place(label, x, PLANK_TOP - s - 5, `${formatFixed(mass, 0)} kg`);
      const c = toWorld(x, PLANK_TOP - s / 2);
      arrow.set(c.x, c.y, c.x, c.y + ARROW_PX_PER_KG * mass);
    };
    placeBox(box1, label1, weight1, m1, PIVOT_X - d1 * PX_PER_M);
    placeBox(box2, label2, weight2, m2, PIVOT_X + d2 * PX_PER_M);

    const markVisible = r.balance <= MAX_D + 1e-9;
    balanceMark.setAttribute('visibility', markVisible ? 'visible' : 'hidden');
    const markX = PIVOT_X + Math.min(r.balance, MAX_D) * PX_PER_M;
    balanceMark.setAttribute('x1', px(markX));
    balanceMark.setAttribute('x2', px(markX));

    leftTorque.textContent = `τ kiri = ${one(r.left)} N·m`;
    rightTorque.textContent = `τ kanan = ${one(r.right)} N·m`;
    status.setAttribute('class', r.balanced ? 'st-ok' : 'st-strong');
    status.textContent = r.balanced
      ? 'Seimbang: torsi kiri = torsi kanan, papan datar'
      : r.net < 0
        ? 'Torsi kiri lebih besar: papan berputar turun ke kiri'
        : 'Torsi kanan lebih besar: papan berputar turun ke kanan';
    dist1.textContent = `d₁ = ${formatFixed(d1, 1)} m`;
    dist2.textContent = `d₂ = ${formatFixed(d2, 1)} m`;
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
        : 'Torsi neto tidak nol, jadi papan berputar ke sisi dengan torsi lebih besar. Torsi dihitung untuk papan datar; kemiringan gambar hanya menunjukkan arah putar. Geser m₂ ke garis hijau (bila ada) agar seimbang.',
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
