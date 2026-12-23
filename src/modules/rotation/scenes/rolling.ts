// Lanjut level: four bodies (a frictionless slider, a solid sphere, a solid cylinder and a ring) are released together
// from rest at the top of an incline. Rolling without slipping gives a = g sin(theta) / (1 + k) with k = I / (M R^2),
// so only the shape decides the order. The incline is drawn in 3D at its real angle with four lanes side by side; the
// rolling bodies turn by drawn distance / drawn radius. Positions come from core/physics/rotation.ts (closed formulas).
import { formatFixed, formatNumber } from '../../../core/format';
import { rolling } from '../../../core/physics/rotation';
import type { Roller } from '../../../core/physics/rotation';
import { arc, BEHIND, createPicture3d } from '../../../core/picture3d';
import { svgEl } from '../../../core/svg';
import type { Readout, Scene } from '../../../core/types';
import type { Vec3 } from '../../../core/view3d';
import { COLORS, drawBody, mountSvg, playbackRate, rateNote } from './view';

/** Shortest real time of a run: faster runs are played in slow motion. */
const MIN_REAL_SECONDS = 5;
/** Real seconds to keep the final picture before the run reports that it is done. */
const END_PAUSE = 0.6;

// Slider limits. Keep in sync with the manifest (drawing radius in m from 0.05 to 0.3).
const RADIUS_MIN = 0.05;
const RADIUS_MAX = 0.3;

// Drawing geometry (viewBox 0 0 400 300).
const SLOPE = 200; // px, drawn length of the incline
const LANE_WIDTH = 40;
const DEPTH = LANE_WIDTH * 4;
const BODY_WIDTH = 14; // px, along the axle
const PX_MIN = 8;
const PX_MAX = 16;

interface Lane {
  roller: Roller;
  name: string;
  k: string;
}

export const LANES: Lane[] = [
  { roller: 'meluncur', name: 'Meluncur', k: 'k = 0' },
  { roller: 'bola', name: 'Bola', k: 'k = 2/5' },
  { roller: 'silinder', name: 'Silinder', k: 'k = 1/2' },
  { roller: 'cincin', name: 'Cincin', k: 'k = 1' },
];

export interface RollingValues {
  angle: number;
  length: number;
  radius: number;
}

/** Pure physics for this scene: angle in degrees, length in m. The factor k is 0 for the slider. */
export function computeRolling({ angle, length }: RollingValues) {
  const racers = LANES.map((lane) => ({ lane, motion: rolling(lane.roller, angle, length) }));
  const slowest = Math.max(...racers.map((r) => r.motion.time));
  const order = [...racers].sort((a, b) => a.motion.time - b.motion.time);
  return { racers, slowest, order };
}

export function createScene(host: HTMLElement): Scene<RollingValues> {
  const { root, svg } = mountSvg(host, 'Perlombaan menuruni bidang miring: benda yang meluncur, bola, silinder, dan cincin dilepas bersamaan');
  const timeLabel = svgEl('text', { class: 'ro-strong', x: 390, y: 18, 'text-anchor': 'end' });
  const info = [36, 51, 66].map((y) => svgEl('text', { class: 'ro-text', x: 390, y, 'text-anchor': 'end' }));
  const orderLabel = svgEl('text', { class: 'ro-strong', x: 200, y: 268, 'text-anchor': 'middle' });
  svg.append(
    svgEl('text', { class: 'ro-muted', x: 10, y: 18 }, 'Lomba menuruni bidang miring'),
    timeLabel,
    ...info,
    svgEl('text', { class: 'ro-muted', x: 390, y: 80, 'text-anchor': 'end' }, '(r hanya ukuran gambar)'),
    orderLabel,
    svgEl('text', { class: 'ro-muted', x: 200, y: 286, 'text-anchor': 'middle' }, 'Massa dan jari-jari tidak memengaruhi urutan: hanya bentuk (k).'),
  );

  const picture = createPicture3d(svg, { cx: 204, cy: 207, scale: 1, yaw: 0.14, pitch: 0.56 }, (view) => {
    const time = Math.min(t, calc.slowest);
    const theta = (values.angle * Math.PI) / 180;
    const [c, s] = [Math.cos(theta), Math.sin(theta)];
    const [run, height] = [SLOPE * c, SLOPE * s];
    /** Point at `along` px down the slope and `up` px off its surface, in the lane depth z. */
    const on = (along: number, up: number, z: number): Vec3 => [along * c + up * s - run / 2, height - along * s + up * c, z];
    view.prism([[-run / 2, 0], [run / 2, 0], [-run / 2, height]], 0, DEPTH, '#475569', { bias: BEHIND });
    const across = (along: number, color: string, width: number, dash?: string) =>
      view.line([on(along, 0.5, -DEPTH / 2), on(along, 0.5, DEPTH / 2)], color, width, { bias: BEHIND / 2, dash });
    across(2, '#e2e8f0', 1.5, '3 3');
    across(SLOPE - 2, '#e2e8f0', 1.5, '3 3');
    for (let i = 1; i < 4; i += 1) view.line([on(0, 0.5, i * LANE_WIDTH - DEPTH / 2), on(SLOPE, 0.5, i * LANE_WIDTH - DEPTH / 2)], '#94a3b8', 0.8, { bias: BEHIND / 2 });
    view.label(on(0, 0, -DEPTH / 2), 'ro-muted', 'Start', { dx: -6, dy: -7, anchor: 'end' });
    view.label(on(SLOPE, 0, -DEPTH / 2), 'ro-muted', 'Finis', { dx: 6, dy: -7, anchor: 'start' });
    const foot: Vec3 = [run / 2, 0, DEPTH / 2];
    view.line(arc(foot, 34, Math.PI - theta, Math.PI), '#e2e8f0', 1.2);
    view.label(foot, 'ro-text', `θ = ${formatNumber(values.angle, 0)}°`, { dx: -30, dy: 13 });

    const trackStart = pxRadius + 2;
    const trackLength = SLOPE - 2 * trackStart;
    calc.racers.forEach(({ lane, motion }, i) => {
      const z = (i - 1.5) * LANE_WIDTH;
      const moved = (trackLength * motion.position(time)) / values.length; // px along the slope
      const middle = on(trackStart + moved, pxRadius, z);
      const color = COLORS[lane.roller];
      const arrived = time >= motion.time;
      if (lane.roller === 'meluncur') {
        view.box(middle, [2 * pxRadius, 2 * pxRadius, BODY_WIDTH], color, { turn: -theta });
      } else {
        const speed = arrived ? 0 : motion.acceleration * time; // m/s along the incline
        // rolling without slipping in drawing scale: angle = drawn distance / drawn radius, so the picture never skids
        const trail = Math.min(1, 0.05 * ((speed * trackLength) / values.length / pxRadius) * rate);
        drawBody(view, lane.roller, middle, pxRadius, BODY_WIDTH, -theta - moved / pxRadius, -trail, color);
      }
      view.label(on(0, 0, z), 'ro-strong', `${lane.name}, ${lane.k}`, { dx: -8, dy: 4, anchor: 'end', fill: color });
      if (arrived) view.label(on(SLOPE, 0, z), 'ro-strong', `${formatFixed(motion.time, 2)} s, ke-${calc.order.findIndex((o) => o.lane === lane) + 1}`, { dx: 18, dy: 4, anchor: 'start' });
    });
  }, 'ro-halo', { yaw: 0.7, pitch: [0.25, 0.8] });

  let values: RollingValues;
  let calc: ReturnType<typeof computeRolling>;
  let rate = 1;
  let t = 0;
  let done = false;
  let pxRadius = PX_MIN;

  function draw() {
    const time = Math.min(t, calc.slowest);
    picture.redraw();
    timeLabel.textContent = `t = ${formatFixed(time, 2)} s`;
    orderLabel.textContent = time >= calc.slowest ? `Urutan tiba: ${calc.order.map((o) => o.lane.name).join(' → ')}` : '';
  }

  function readout(): Readout {
    const time = Math.min(t, calc.slowest);
    done = t >= calc.slowest + END_PAUSE * rate;
    const frictionOf = (name: string) => calc.racers.find((r) => r.lane.roller === name)!.motion.minFriction;
    let note =
      'Semua benda dilepas bersamaan dari diam dan hasilnya tidak bergantung pada massa maupun jari-jari: M dan R saling meniadakan, hanya bentuk (faktor k = I / (M R²)) yang menentukan. Benda yang meluncur tanpa gesekan paling cepat karena seluruh energinya menjadi gerak lurus; benda yang menggelinding membagi sebagian energinya menjadi energi putar. Gesekan statis pada benda yang menggelinding tanpa selip tidak melakukan kerja dan tidak membuang energi. Syaratnya gesekan cukup besar (μ minimum di bawah); bila kurang, benda selip dan rumus ini tidak berlaku.';
    const rateText = rateNote(rate);
    if (rateText) note = `${note} ${rateText}`;
    if (time === 0) note = `Tekan Mulai untuk melepas keempat benda. ${note}`;
    const items: Readout['items'] = [
      { label: 'Sudut bidang (θ)', value: formatFixed(values.angle, 0), unit: '°' },
      { label: 'Panjang bidang (L)', value: formatFixed(values.length, 1), unit: 'm' },
      { label: 'Waktu (t)', value: formatFixed(time, 2), unit: 's' },
      ...calc.racers.map((racer) => ({
        label: `${racer.lane.name} (${racer.lane.k}): a / t / v di dasar`,
        value: `${formatFixed(racer.motion.acceleration, 2)} m/s² / ${formatFixed(racer.motion.time, 2)} s / ${formatFixed(racer.motion.speed, 2)} m/s`,
      })),
      { label: 'Gesekan statis minimum, bola (μ)', value: formatFixed(frictionOf('bola'), 3) },
      { label: 'Gesekan statis minimum, silinder (μ)', value: formatFixed(frictionOf('silinder'), 3) },
      { label: 'Gesekan statis minimum, cincin (μ)', value: formatFixed(frictionOf('cincin'), 3) },
    ];
    return {
      formulaHtml:
        'a = g sin θ / (1 + k), k = I / (M R²), t = √(2 L / a), v = a t<br>' +
        `g sin θ = 9,80665 × sin ${formatNumber(values.angle, 0)}° = <b>${formatFixed(calc.racers[0].motion.acceleration, 3)}</b> m/s² (meluncur, k = 0)<br>` +
        `μ<sub>min</sub> = tan θ · k / (1 + k): bola <b>${formatFixed(frictionOf('bola'), 3)}</b>, silinder <b>${formatFixed(frictionOf('silinder'), 3)}</b>, cincin <b>${formatFixed(frictionOf('cincin'), 3)}</b>`,
      items,
      note,
      done,
    };
  }

  function layout() {
    calc = computeRolling(values);
    rate = playbackRate(calc.slowest, MIN_REAL_SECONDS);
    pxRadius = PX_MIN + ((values.radius - RADIUS_MIN) / (RADIUS_MAX - RADIUS_MIN)) * (PX_MAX - PX_MIN);
    info[0].textContent = `Sudut bidang θ = ${formatNumber(values.angle, 0)}°`;
    info[1].textContent = `Panjang bidang L = ${formatFixed(values.length, 1)} m`;
    info[2].textContent = `Jari-jari r = ${formatFixed(values.radius, 2)} m`;
  }

  return {
    update(next: RollingValues) {
      values = next;
      t = 0;
      done = false;
      layout();
      draw();
      return readout();
    },
    tick(dt: number) {
      if (!done) {
        t += dt * rate;
        draw();
      }
      return readout();
    },
    reset() {
      t = 0;
      done = false;
      picture.resetView();
      if (values) draw();
    },
    destroy() {
      root.remove();
    },
  };
}
