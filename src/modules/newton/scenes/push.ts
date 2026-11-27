// Dasar level: a block is pushed on a frictionless floor. Newton I (no net force: velocity stays), II (F = m a)
// and III (the block pushes back on the hand with an equal force). Position follows s = v0 t + a t^2 / 2 exactly.
import { acceleration, kinematics, timeToTravel } from '../../../core/physics/newton';
import { STANDARD_GRAVITY } from '../../../core/physics/constants';
import { formatFixed, formatNumber } from '../../../core/format';
import { arrowPoints, svgEl } from '../../../core/svg';
import type { Scene } from '../../../core/types';
import { mountSvg } from './view';

export const TRACK_M = 5; // distance the block may travel before the run ends
const FLOOR_Y = 215;
const START_X = 120; // left edge of the block at s = 0
const PX_PER_M = 30;
const BLOCK_H = 40;
const HAND_W = 14;
const FORCE_PX_PER_N = 1.8;
const WEIGHT_PX_PER_N = 0.4;

/** Pure physics for this scene: force in N, mass in kg, v0 in m/s. */
export function computePush({ force, mass, v0 }: { force: number; mass: number; v0: number }) {
  const a = acceleration(force, mass);
  return { a, duration: timeToTravel(TRACK_M, v0, a) };
}

export interface PushValues {
  force: number;
  mass: number;
  v0: number;
}

export function createScene(host: HTMLElement): Scene<PushValues> {
  const { root, svg } = mountSvg(host, 'Balok didorong di lantai licin dengan panah gaya pada balok dan pada tangan');

  const block = svgEl('rect', { class: 'nw-block', y: FLOOR_Y - BLOCK_H, height: BLOCK_H, rx: 3 });
  const hand = svgEl('rect', { y: FLOOR_Y - BLOCK_H + 3, width: HAND_W, height: BLOCK_H - 6, rx: 3, fill: '#fde68a', stroke: '#92400e', 'stroke-width': 1.2 });
  const pushArrow = svgEl('polygon', { class: 'nw-applied' });
  const reactionArrow = svgEl('polygon', { class: 'nw-applied', 'fill-opacity': 0.75 });
  const pushLabel = svgEl('text', { class: 'nw-strong', 'text-anchor': 'middle' }, 'F');
  const reactionLabel = svgEl('text', { class: 'nw-strong', 'text-anchor': 'middle' }, 'F′');
  const weightArrow = svgEl('polygon', { class: 'nw-weight' });
  const normalArrow = svgEl('polygon', { class: 'nw-normal' });
  const weightLabel = svgEl('text', { class: 'nw-strong', 'text-anchor': 'middle' }, 'W');
  const normalLabel = svgEl('text', { class: 'nw-strong', 'text-anchor': 'middle' }, 'N');
  const velocityLabel = svgEl('text', { class: 'nw-text', 'text-anchor': 'middle' });
  const timeLabel = svgEl('text', { class: 'nw-strong', x: 390, y: 18, 'text-anchor': 'end' });

  const ruler = svgEl('g');
  for (let k = 0; k <= TRACK_M; k += 1) {
    const x = START_X + k * PX_PER_M;
    ruler.append(svgEl('line', { class: 'nw-tick', x1: x, y1: 262, x2: x, y2: 268 }));
    if (k % 2 === 0) ruler.append(svgEl('text', { class: 'nw-muted', x, y: 280, 'text-anchor': 'middle' }, `${k} m`));
  }

  svg.append(
    svgEl('text', { class: 'nw-muted', x: 10, y: 18 }, 'Lantai licin (tanpa gesekan)'),
    timeLabel,
    svgEl('line', { class: 'nw-floor', x1: 20, y1: FLOOR_Y, x2: 392, y2: FLOOR_Y }),
    ruler,
    svgEl('line', { class: 'nw-tick', x1: START_X, y1: 268, x2: START_X + TRACK_M * PX_PER_M, y2: 268 }),
    svgEl('text', { class: 'nw-muted', x: 200, y: 296, 'text-anchor': 'middle' }, 'F: tangan pada balok. F′: balok pada tangan.'),
    hand,
    block,
    velocityLabel,
    weightArrow,
    normalArrow,
    weightLabel,
    normalLabel,
    pushArrow,
    reactionArrow,
    pushLabel,
    reactionLabel,
  );

  let values: PushValues;
  let calc: ReturnType<typeof computePush>;
  let t = 0;
  let done = false;

  function readState() {
    const duration = calc.duration;
    const reached = t >= duration;
    const time = reached ? duration : t;
    const { v, s } = kinematics(values.v0, calc.a, time);
    return { time, v, s: reached ? TRACK_M : s, reached };
  }

  function draw() {
    const { time, v, s } = readState();
    const width = 44 + 3 * values.mass;
    const x = START_X + s * PX_PER_M;
    const yc = FLOOR_Y - BLOCK_H / 2;
    block.setAttribute('x', String(x));
    block.setAttribute('width', String(width));
    const pushing = values.force > 0;
    hand.style.display = pushing ? '' : 'none';
    hand.setAttribute('x', String(x - HAND_W));
    hand.setAttribute('height', String(BLOCK_H - 12));
    hand.setAttribute('y', String(FLOOR_Y - BLOCK_H + 6));

    const lenF = values.force * FORCE_PX_PER_N;
    // Like a free-body diagram: F starts at the block's center, F′ at the center of the hand.
    const handCenter = x - HAND_W / 2;
    pushArrow.setAttribute('points', pushing ? arrowPoints(x + width / 2, yc, x + width / 2 + lenF, yc, 5) : '');
    reactionArrow.setAttribute('points', pushing ? arrowPoints(handCenter, yc, handCenter - lenF, yc, 5) : '');
    pushLabel.style.display = pushing ? '' : 'none';
    reactionLabel.style.display = pushing ? '' : 'none';
    pushLabel.setAttribute('x', String(x + width / 2 + lenF + 8));
    pushLabel.setAttribute('y', String(yc + 4));
    reactionLabel.setAttribute('x', String(handCenter - lenF - 8));
    reactionLabel.setAttribute('y', String(yc + 4));

    const lenW = Math.min(46, values.mass * STANDARD_GRAVITY * WEIGHT_PX_PER_N);
    const cx = x + width / 2;
    weightArrow.setAttribute('points', arrowPoints(cx, yc, cx, yc + lenW, 4));
    normalArrow.setAttribute('points', arrowPoints(cx, yc, cx, yc - lenW, 4));
    weightLabel.setAttribute('x', String(cx));
    weightLabel.setAttribute('y', String(yc + lenW + 12));
    normalLabel.setAttribute('x', String(cx));
    normalLabel.setAttribute('y', String(yc - lenW - 4));
    velocityLabel.setAttribute('x', String(cx));
    velocityLabel.setAttribute('y', String(120));
    velocityLabel.textContent = `v = ${formatFixed(v, 2)} m/s`;
    timeLabel.textContent = `t = ${formatFixed(time, 2)} s`;
  }

  function readout() {
    const { time, v, s, reached } = readState();
    done = reached || (values.force === 0 && values.v0 === 0); // nothing moves: do not leave the clock running
    let note: string;
    if (values.force === 0 && values.v0 === 0) {
      note = 'Tidak ada gaya total, jadi balok tetap diam (Hukum Newton I).';
    } else if (values.force === 0) {
      note = 'Tidak ada gaya total, jadi balok terus bergerak lurus dengan kecepatan tetap (Hukum Newton I). Tangan tidak lagi menyentuhnya.';
    } else {
      note = 'Gaya total memberi percepatan a = ΣF / m (Hukum II). Balok mendorong tangan dengan gaya sama besar dan berlawanan arah (Hukum III); kedua gaya bekerja pada benda yang berbeda, jadi tidak saling meniadakan. Gaya berat dan gaya normal seimbang dan tidak memengaruhi gerak mendatar; keduanya bekerja pada balok yang sama, jadi bukan pasangan aksi-reaksi.';
    }
    if (reached) note = `Balok mencapai ujung lintasan ${TRACK_M} m. ${note}`;
    else if (time === 0) note = `Tekan Mulai untuk melepas balok. ${note}`;
    return {
      formulaHtml:
        'ΣF = m · a<br>' +
        `${formatNumber(values.force, 1)} N = ${formatNumber(values.mass, 1)} kg · <b>${formatFixed(calc.a, 2)}</b> m/s²`,
      items: [
        { label: 'Gaya total (ΣF)', value: formatNumber(values.force, 1), unit: 'N' },
        { label: 'Massa (m)', value: formatNumber(values.mass, 1), unit: 'kg' },
        { label: 'Percepatan (a)', value: formatFixed(calc.a, 2), unit: 'm/s²' },
        { label: 'Kecepatan (v)', value: formatFixed(v, 2), unit: 'm/s' },
        { label: 'Jarak tempuh (s)', value: formatFixed(s, 2), unit: 'm' },
        { label: 'Waktu (t)', value: formatFixed(time, 2), unit: 's' },
      ],
      note,
      done,
    };
  }

  return {
    update(next: PushValues) {
      values = next;
      calc = computePush(values);
      t = 0;
      done = false;
      draw();
      return readout();
    },
    tick(dt: number) {
      if (!done) {
        t += dt;
        draw();
      }
      return readout();
    },
    reset() {
      t = 0;
      done = false;
      if (calc) draw();
    },
    destroy() {
      root.remove();
    },
  };
}
