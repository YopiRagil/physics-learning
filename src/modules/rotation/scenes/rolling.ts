// Lanjut level: four bodies (a frictionless slider, a solid sphere, a solid cylinder and a ring) are released together
// from rest at the top of an incline. Rolling without slipping gives a = g sin(theta) / (1 + k) with k = I / (M R^2),
// so only the shape decides the order. The lanes show the distance along the incline (not the incline itself); the
// rolling bodies turn by position / radius. Positions come from core/physics/rotation.ts (closed formulas).
import { formatFixed, formatNumber } from '../../../core/format';
import { INERTIA_FACTOR, rolling } from '../../../core/physics/rotation';
import type { Roller } from '../../../core/physics/rotation';
import { svgEl } from '../../../core/svg';
import type { Readout, Scene } from '../../../core/types';
import { COLORS, createRotor, mountSvg, playbackRate, rateNote } from './view';

/** Shortest real time of a run: faster runs are played in slow motion. */
const MIN_REAL_SECONDS = 5;
/** Real seconds to keep the final picture before the run reports that it is done. */
const END_PAUSE = 0.6;

// Slider limits. Keep in sync with the manifest (drawing radius in m from 0.05 to 0.3).
const RADIUS_MIN = 0.05;
const RADIUS_MAX = 0.3;

// Drawing geometry (viewBox 0 0 400 300).
const START_X = 72;
const FINISH_X = 332;
const LANE_HEIGHT = 34;
const LANE_CENTERS = [112, 148, 184, 220];
const PX_MIN = 8;
const PX_MAX = 16;
const INSET = { x: 14, base: 78, hypotenuse: 74 };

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
  const incline = svgEl('polygon', { fill: 'var(--c-ground)', stroke: 'var(--c-stage-muted)', 'stroke-width': 1 });
  const inclineArc = svgEl('path', { fill: 'none', stroke: 'var(--c-stage-muted)', 'stroke-width': 1 });
  const inclineLabel = svgEl('text', { class: 'ro-muted' });
  const info = [
    svgEl('text', { class: 'ro-text', x: 150, y: 36 }),
    svgEl('text', { class: 'ro-text', x: 150, y: 51 }),
    svgEl('text', { class: 'ro-text', x: 150, y: 66 }),
    svgEl('text', { class: 'ro-muted', x: 150, y: 80 }, '(r hanya ukuran gambar)'),
  ];
  const orderLabel = svgEl('text', { class: 'ro-strong', x: 200, y: 262, 'text-anchor': 'middle' });
  svg.append(
    svgEl('text', { class: 'ro-muted', x: 10, y: 18 }, 'Lomba menuruni bidang miring'),
    timeLabel,
    incline,
    inclineArc,
    inclineLabel,
    ...info,
    svgEl('text', { class: 'ro-muted', x: START_X, y: 92, 'text-anchor': 'middle' }, 'Start'),
    svgEl('text', { class: 'ro-muted', x: FINISH_X, y: 92, 'text-anchor': 'middle' }, 'Finis'),
    orderLabel,
    svgEl('text', { class: 'ro-muted', x: 200, y: 282, 'text-anchor': 'middle' }, 'Massa dan jari-jari tidak memengaruhi urutan: hanya bentuk (k).'),
  );

  const lanes = LANES.map((lane, i) => {
    const y = LANE_CENTERS[i];
    const color = COLORS[lane.roller];
    svg.append(
      svgEl('rect', { x: START_X, y: y - LANE_HEIGHT / 2, width: FINISH_X - START_X, height: LANE_HEIGHT, fill: 'none', stroke: 'var(--c-border)', 'stroke-opacity': 0.5 }),
      svgEl('text', { class: 'ro-strong', x: 8, y: y - 1, style: `fill:${color}` }, lane.name),
      svgEl('text', { class: 'ro-muted', x: 8, y: y + 12 }, lane.k),
    );
    const rotor = lane.roller === 'meluncur' ? null : createRotor(svg, 1);
    const block = lane.roller === 'meluncur' ? svgEl('rect', { class: 'ro-outline', fill: color, rx: 2 }) : null;
    if (block) svg.append(block);
    const timeText = svgEl('text', { class: 'ro-strong', x: FINISH_X + 6, y: y - 1 });
    const rankText = svgEl('text', { class: 'ro-muted', x: FINISH_X + 6, y: y + 12 });
    svg.append(timeText, rankText);
    return { lane, rotor, block, timeText, rankText, y };
  });
  svg.append(svgEl('line', { class: 'ro-guide', x1: START_X, y1: 95, x2: START_X, y2: 237 }), svgEl('line', { class: 'ro-guide', x1: FINISH_X, y1: 95, x2: FINISH_X, y2: 237 }));

  let values: RollingValues;
  let calc: ReturnType<typeof computeRolling>;
  let rate = 1;
  let t = 0;
  let done = false;
  let pxRadius = PX_MIN;

  function drawIncline() {
    const theta = (values.angle * Math.PI) / 180;
    const dx = INSET.hypotenuse * Math.cos(theta);
    const dy = INSET.hypotenuse * Math.sin(theta);
    const bottom = { x: INSET.x + dx, y: INSET.base };
    incline.setAttribute('points', `${INSET.x},${(INSET.base - dy).toFixed(1)} ${bottom.x.toFixed(1)},${INSET.base} ${INSET.x},${INSET.base}`);
    const arcRadius = 22;
    // arc at the bottom vertex between the base (pointing left) and the slope (pointing up-left)
    const start = { x: bottom.x - arcRadius, y: INSET.base };
    const end = { x: bottom.x - arcRadius * Math.cos(theta), y: INSET.base - arcRadius * Math.sin(theta) };
    inclineArc.setAttribute('d', `M ${start.x.toFixed(1)} ${start.y.toFixed(1)} A ${arcRadius} ${arcRadius} 0 0 1 ${end.x.toFixed(1)} ${end.y.toFixed(1)}`);
    inclineLabel.setAttribute('x', (bottom.x + 4).toFixed(1));
    inclineLabel.setAttribute('y', String(INSET.base - 2));
    inclineLabel.textContent = `${formatNumber(values.angle, 0)}°`;
  }

  function draw() {
    const time = Math.min(t, calc.slowest);
    const trackStart = START_X + pxRadius + 2;
    const trackEnd = FINISH_X - pxRadius - 2;
    calc.racers.forEach((racer, i) => {
      const view = lanes[i];
      const position = racer.motion.position(time);
      const x = trackStart + ((trackEnd - trackStart) * position) / values.length;
      const arrived = time >= racer.motion.time;
      if (view.rotor) {
        const speed = arrived ? 0 : racer.motion.acceleration * time; // m/s along the incline
        const pxPerMetre = (trackEnd - trackStart) / values.length;
        // rolling without slipping in drawing scale: angle = drawn distance / drawn radius, so the picture never skids
        const trail = Math.min(1, 0.05 * ((speed * pxPerMetre) / pxRadius) * rate);
        view.rotor.setPosition(x, view.y);
        view.rotor.setAngle((x - trackStart) / pxRadius, trail);
      }
      if (view.block) {
        view.block.setAttribute('x', (x - pxRadius).toFixed(1));
        view.block.setAttribute('y', (view.y - pxRadius).toFixed(1));
        view.block.setAttribute('width', (2 * pxRadius).toFixed(1));
        view.block.setAttribute('height', (2 * pxRadius).toFixed(1));
      }
      if (arrived) {
        const rank = calc.order.findIndex((o) => o === racer) + 1;
        view.timeText.textContent = `${formatFixed(racer.motion.time, 2)} s`;
        view.rankText.textContent = `ke-${rank}`;
      } else {
        view.timeText.textContent = '';
        view.rankText.textContent = '';
      }
    });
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
    lanes.forEach((view) => {
      if (view.rotor) view.rotor.configure(view.lane.roller as 'cincin' | 'silinder' | 'bola', pxRadius, COLORS[view.lane.roller]);
    });
    drawIncline();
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
      if (values) draw();
    },
    destroy() {
      root.remove();
    },
  };
}
