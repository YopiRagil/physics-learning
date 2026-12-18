// Dasar level: a seesaw (weightless plank on a central pivot) with two masses. Each side turns the plank with the torque
// tau = m g d; the larger torque wins. Static scene: it only redraws when a slider changes. Values come from
// core/physics/rotation.ts.
import { formatFixed } from '../../../core/format';
import { STANDARD_GRAVITY } from '../../../core/physics/constants';
import { seesaw } from '../../../core/physics/rotation';
import type { Balance } from '../../../core/physics/rotation';
import { arrowPoints, svgEl } from '../../../core/svg';
import type { Readout, Scene } from '../../../core/types';
import { COLORS, mountSvg } from './view';

// Slider limits. Keep in sync with the manifest (distance in m from 0.5 to 2.5).
const HALF_PLANK = 2.5;

// Drawing geometry (viewBox 0 0 400 300).
const PIVOT = { x: 200, y: 165 };
const PX_PER_M = 70; // 2.5 m -> 175 px, so the plank spans x = 25 .. 375
const PLANK_THICKNESS = 8;
const TILT = 8; // degrees: fixed tilt toward the side that goes down, not proportional to the torque difference
const DIM_Y = 70;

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
  /** Tilt of the plank in degrees, positive when the right end goes down. */
  tilt: number;
}

/** Pure physics for this scene: m in kg, d in m. */
export function computeSeesaw({ m1, d1, m2, d2 }: SeesawValues): SeesawCalc {
  const s = seesaw(m1, d1, m2, d2);
  const tilt = s.state === 'seimbang' ? 0 : s.state === 'kanan-turun' ? TILT : -TILT;
  return { left: s.left, right: s.right, net: s.net, state: s.state, balancingDistance: s.balancingDistance, weight1: m1 * STANDARD_GRAVITY, weight2: m2 * STANDARD_GRAVITY, tilt };
}

const blockSize = (mass: number): number => 14 + 3.2 * mass; // 1 kg -> 17 px, 10 kg -> 46 px
const arrowLength = (mass: number): number => 10 + 1.8 * mass;

const STATE_TEXT: Record<Balance, string> = {
  seimbang: 'Seimbang: τ₁ = τ₂, papan tidak berputar',
  'kiri-turun': 'Sisi kiri turun: τ₁ lebih besar dari τ₂',
  'kanan-turun': 'Sisi kanan turun: τ₂ lebih besar dari τ₁',
};

export function createScene(host: HTMLElement): Scene<SeesawValues> {
  const { root, svg } = mountSvg(host, 'Jungkat-jungkit dengan dua beban: papan miring ke sisi yang torsinya lebih besar');
  const stateLabel = svgEl('text', { class: 'ro-strong', x: 200, y: 42, 'text-anchor': 'middle' });
  const plank = svgEl('g');
  const ghostBlock = svgEl('rect', { fill: 'none', stroke: COLORS.right, 'stroke-width': 1.5, 'stroke-dasharray': '4 3' });
  const blockLeft = svgEl('rect', { class: 'ro-outline', fill: COLORS.left, rx: 2 });
  const blockRight = svgEl('rect', { class: 'ro-outline', fill: COLORS.right, rx: 2 });
  const arrowLeft = svgEl('polygon', { fill: COLORS.left });
  const arrowRight = svgEl('polygon', { fill: COLORS.right });
  const massLeft = svgEl('text', { class: 'ro-strong ro-halo', 'text-anchor': 'middle' });
  const massRight = svgEl('text', { class: 'ro-strong ro-halo', 'text-anchor': 'middle' });
  const dimLeft = svgEl('g');
  const dimRight = svgEl('g');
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

  // plank, ticks every 0.5 m and the blocks all turn together about the pivot
  plank.append(svgEl('rect', { class: 'ro-plank', x: PIVOT.x - HALF_PLANK * PX_PER_M, y: PIVOT.y - PLANK_THICKNESS / 2, width: 2 * HALF_PLANK * PX_PER_M, height: PLANK_THICKNESS, rx: 2 }));
  for (let i = -5; i <= 5; i += 1) {
    if (i === 0) continue;
    plank.append(svgEl('line', { class: 'ro-tick', x1: PIVOT.x + i * 0.5 * PX_PER_M, y1: PIVOT.y - 2, x2: PIVOT.x + i * 0.5 * PX_PER_M, y2: PIVOT.y + 2 }));
  }
  plank.append(ghostBlock, blockLeft, blockRight);
  svg.append(
    svgEl('text', { class: 'ro-muted', x: 10, y: 18 }, 'Jungkat-jungkit: papan 5 m dengan tumpuan di tengah (tanda tiap 0,5 m)'),
    stateLabel,
    svgEl('polygon', { points: `${PIVOT.x},${PIVOT.y + PLANK_THICKNESS / 2} ${PIVOT.x - 16},212 ${PIVOT.x + 16},212`, fill: 'var(--c-ground)', stroke: 'var(--c-stage-muted)', 'stroke-width': 1 }),
    svgEl('line', { class: 'ro-ground', x1: PIVOT.x - 46, y1: 213.5, x2: PIVOT.x + 46, y2: 213.5 }),
    plank,
    arrowLeft,
    arrowRight,
    dimLeft,
    dimRight,
    massLeft,
    massRight,
    ...columnLeft,
    ...columnRight,
    legend,
  );

  let values: SeesawValues;
  let calc: SeesawCalc;

  /** Point at distance `dist` m from the pivot along the plank (negative: left) and `lift` px above its center line, after the tilt. */
  function world(signedDist: number, lift: number): { x: number; y: number } {
    const phi = (calc.tilt * Math.PI) / 180;
    const lx = signedDist * PX_PER_M;
    const ly = -lift;
    return { x: PIVOT.x + lx * Math.cos(phi) - ly * Math.sin(phi), y: PIVOT.y + lx * Math.sin(phi) + ly * Math.cos(phi) };
  }

  function placeBlock(block: SVGRectElement, signedDist: number, mass: number): void {
    const size = blockSize(mass);
    block.setAttribute('x', (PIVOT.x + signedDist * PX_PER_M - size / 2).toFixed(1));
    block.setAttribute('y', (PIVOT.y - PLANK_THICKNESS / 2 - size).toFixed(1));
    block.setAttribute('width', size.toFixed(1));
    block.setAttribute('height', size.toFixed(1));
  }

  /** Horizontal dimension line from the pivot to the block, with the distance written above it (kept clear of the other label). */
  function drawDimension(group: SVGGElement, side: 1 | -1, distance: number, x: number): void {
    const label = `${formatFixed(distance, 2)} m`;
    const centerRaw = (PIVOT.x + x) / 2;
    const center = side < 0 ? Math.min(centerRaw, PIVOT.x - 22) : Math.max(centerRaw, PIVOT.x + 22);
    group.replaceChildren(
      svgEl('line', { class: 'ro-guide', x1: PIVOT.x, y1: DIM_Y, x2: x, y2: DIM_Y }),
      svgEl('line', { class: 'ro-tick', x1: PIVOT.x, y1: DIM_Y - 3, x2: PIVOT.x, y2: DIM_Y + 3 }),
      svgEl('line', { class: 'ro-tick', x1: x, y1: DIM_Y - 3, x2: x, y2: DIM_Y + 3 }),
      svgEl('text', { class: 'ro-muted', x: center, y: DIM_Y - 5, 'text-anchor': 'middle' }, label),
    );
  }

  function draw() {
    const { m1, d1, m2, d2 } = values;
    plank.setAttribute('transform', `rotate(${calc.tilt} ${PIVOT.x} ${PIVOT.y})`);
    placeBlock(blockLeft, -d1, m1);
    placeBlock(blockRight, d2, m2);
    // dashed copy of the right block where it would balance the left one (only if that spot is on the plank)
    const onPlank = calc.balancingDistance <= HALF_PLANK;
    ghostBlock.setAttribute('visibility', onPlank ? 'visible' : 'hidden');
    if (onPlank) {
      const size = blockSize(m2);
      ghostBlock.setAttribute('x', (PIVOT.x + calc.balancingDistance * PX_PER_M - size / 2).toFixed(1));
      ghostBlock.setAttribute('y', (PIVOT.y - PLANK_THICKNESS / 2 - size).toFixed(1));
      ghostBlock.setAttribute('width', size.toFixed(1));
      ghostBlock.setAttribute('height', size.toFixed(1));
    }
    // weights: straight down from the plank under each block (the arrow length grows with the mass)
    const underLeft = world(-d1, -PLANK_THICKNESS / 2);
    const underRight = world(d2, -PLANK_THICKNESS / 2);
    arrowLeft.setAttribute('points', arrowPoints(underLeft.x, underLeft.y, underLeft.x, underLeft.y + arrowLength(m1), 4));
    arrowRight.setAttribute('points', arrowPoints(underRight.x, underRight.y, underRight.x, underRight.y + arrowLength(m2), 4));
    const topLeft = world(-d1, PLANK_THICKNESS / 2 + blockSize(m1));
    const topRight = world(d2, PLANK_THICKNESS / 2 + blockSize(m2));
    massLeft.setAttribute('x', topLeft.x.toFixed(1));
    massLeft.setAttribute('y', (topLeft.y - 5).toFixed(1));
    massLeft.textContent = `${formatFixed(m1, 0)} kg`;
    massRight.setAttribute('x', topRight.x.toFixed(1));
    massRight.setAttribute('y', (topRight.y - 5).toFixed(1));
    massRight.textContent = `${formatFixed(m2, 0)} kg`;
    drawDimension(dimLeft, -1, d1, PIVOT.x - d1 * PX_PER_M * Math.cos((calc.tilt * Math.PI) / 180));
    drawDimension(dimRight, 1, d2, PIVOT.x + d2 * PX_PER_M * Math.cos((calc.tilt * Math.PI) / 180));
    stateLabel.textContent = STATE_TEXT[calc.state];
    columnLeft[0].textContent = `Kiri: ${formatFixed(m1, 0)} kg di ${formatFixed(d1, 2)} m`;
    columnLeft[1].textContent = `w₁ = ${formatFixed(calc.weight1, 2)} N`;
    columnLeft[2].textContent = `τ₁ = ${formatFixed(calc.left, 2)} N·m`;
    columnRight[0].textContent = `Kanan: ${formatFixed(m2, 0)} kg di ${formatFixed(d2, 2)} m`;
    columnRight[1].textContent = `w₂ = ${formatFixed(calc.weight2, 2)} N`;
    columnRight[2].textContent = `τ₂ = ${formatFixed(calc.right, 2)} N·m`;
    legend.textContent = onPlank
      ? `Kotak putus-putus: beban kanan seimbang di d₂ = ${formatFixed(calc.balancingDistance, 2)} m${calc.balancingDistance < 0.5 ? ' (lebih dekat dari batas penggeser 0,5 m)' : ''}`
      : `Seimbang butuh d₂ = ${formatFixed(calc.balancingDistance, 2)} m: di luar papan (maks 2,5 m)`;
  }

  function readout(): Readout {
    const { m1, d1, m2, d2 } = values;
    const onPlank = calc.balancingDistance <= HALF_PLANK;
    const stateName = calc.state === 'seimbang' ? 'Seimbang' : calc.state === 'kiri-turun' ? 'Sisi kiri turun' : 'Sisi kanan turun';
    let note =
      'Yang menentukan adalah torsi (gaya × jarak ke tumpuan), bukan berat saja: beban ringan yang jauh dari tumpuan bisa mengalahkan beban berat yang dekat. Percepatan gravitasi sama untuk kedua beban sehingga saling meniadakan: seimbang bila m₁ d₁ = m₂ d₂. Miringnya papan pada gambar hanya penanda sisi yang turun (selalu 8°), bukan ukuran selisih torsi.';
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
    draw();
    return readout();
  }

  return {
    update: apply,
    tick: () => readout(),
    reset() {
      if (values) apply(values);
    },
    destroy() {
      root.remove();
    },
  };
}
