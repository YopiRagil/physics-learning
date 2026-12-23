// Dasar level: a block is pushed on a frictionless floor. Newton I (no net force: velocity stays), II (F = m a)
// and III (the block pushes back on the hand with an equal force). Position follows s = v0 t + a t^2 / 2 exactly.
import { acceleration, kinematics, timeToTravel } from '../../../core/physics/newton';
import { STANDARD_GRAVITY } from '../../../core/physics/constants';
import { formatFixed, formatNumber } from '../../../core/format';
import { BEHIND, createPicture3d, floor, forceArrow } from '../../../core/picture3d';
import { svgEl } from '../../../core/svg';
import type { Scene } from '../../../core/types';
import { COLORS, mountSvg } from './view';

export const TRACK_M = 5; // distance the block may travel before the run ends
const FLOOR_Y = 212; // screen height of the floor
const START_X = -80; // left edge of the block at s = 0, px from the middle
const DEPTH = 40; // px, block and hand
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

  const timeLabel = svgEl('text', { class: 'nw-strong', x: 390, y: 18, 'text-anchor': 'end' });
  svg.append(
    svgEl('text', { class: 'nw-muted', x: 10, y: 18 }, 'Lantai licin (tanpa gesekan)'),
    timeLabel,
    svgEl('text', { class: 'nw-muted', x: 200, y: 296, 'text-anchor': 'middle' }, 'F: tangan pada balok. F′: balok pada tangan.'),
  );
  const picture = createPicture3d(svg, { cx: 200, cy: FLOOR_Y, scale: 1, yaw: 0.2, pitch: 0.35 }, (view) => {
    const { v, s } = readState();
    const width = 44 + 3 * values.mass;
    const x = START_X + s * PX_PER_M;
    const middle = x + width / 2;
    const half = BLOCK_H / 2;
    floor(view, -180, 192, 0, 96, COLORS.ground);
    for (let k = 0; k <= TRACK_M; k += 1) {
      const mark = START_X + k * PX_PER_M;
      view.line([[mark, 0, 40], [mark, 0, 48]], '#e2e8f0', 1.2, { bias: BEHIND / 2 });
      if (k % 2 === 0) view.label([mark, -6, 48], 'nw-muted', `${k} m`, { dy: 13 });
    }
    view.box([middle, half, 0], [width, BLOCK_H, DEPTH], COLORS.block);
    // Like a free-body diagram: F starts at the block's center, F′ at the center of the hand.
    if (values.force > 0) {
      const length = values.force * FORCE_PX_PER_N;
      const palm = x - HAND_W / 2;
      view.box([palm, half, 0], [HAND_W, BLOCK_H - 12, DEPTH - 14], '#fde68a');
      view.box([palm - 20, half - 4, 0], [28, 12, 13], '#fbbf24', { bias: -30 });
      forceArrow(view, [middle, half, 0], [1, 0, 0], length, COLORS.applied, 'F', 'nw-strong', 0.5);
      forceArrow(view, [palm, half, 0], [-1, 0, 0], length, '#fde047', 'F′', 'nw-strong', 0.5);
    }
    const weight = Math.min(46, values.mass * STANDARD_GRAVITY * WEIGHT_PX_PER_N);
    forceArrow(view, [middle, half, 0], [0, -1, 0], weight, COLORS.weight, 'W', 'nw-strong', 0.5);
    forceArrow(view, [middle, half, 0], [0, 1, 0], weight, COLORS.normal, 'N', 'nw-strong', 0.5);
    view.label([middle, 92, 0], 'nw-text', `v = ${formatFixed(v, 2)} m/s`);
  }, 'nw-halo', { pitch: [0.1, 1.2] });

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
    picture.redraw();
    timeLabel.textContent = `t = ${formatFixed(readState().time, 2)} s`;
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
      picture.resetView();
      if (calc) draw();
    },
    destroy() {
      root.remove();
    },
  };
}
