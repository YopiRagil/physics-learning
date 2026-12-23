// Menengah level: a block is pulled over a rough floor by a force at an angle. Work by the force, work by
// friction and the work-energy theorem (W_net = delta Ek). Position follows s = a t^2 / 2 exactly and the works
// are computed from s, so the bars always add up.
import { pullWithFriction } from '../../../core/physics/energy';
import { formatFixed, formatNumber } from '../../../core/format';
import { BEHIND, createPicture3d, floor, forceArrow } from '../../../core/picture3d';
import { svgEl } from '../../../core/svg';
import type { Scene } from '../../../core/types';
import { COLORS, mountSvg } from './view';

const FLOOR_Y = 165; // screen height of the floor
const START_X = -165; // left edge of the block at s = 0, px from the middle
const PX_PER_M = 32;
const BLOCK_H = 40;
const FORCE_PX_PER_N = 0.8;
const ROWS: { key: 'force' | 'friction' | 'kinetic'; label: string; y: number; color: string }[] = [
  { key: 'force', label: 'W oleh F', y: 226, color: COLORS.force },
  { key: 'friction', label: 'W gesekan', y: 248, color: COLORS.friction },
  { key: 'kinetic', label: 'ΔEk', y: 270, color: COLORS.kinetic },
];
const CENTER_X = 230;
const BAR_SCALE_PX = 95;

/** Pure physics for this scene. mass kg, force N, angle degrees, mu no unit, distance m. */
export function computeWork(values: { mass: number; force: number; angle: number; mu: number; distance: number }) {
  return pullWithFriction({ mass: values.mass, force: values.force, angleDeg: values.angle, mu: values.mu, distance: values.distance });
}

export interface WorkValues {
  mass: number;
  force: number;
  angle: number;
  mu: number;
  distance: number;
}

export function createScene(host: HTMLElement): Scene<WorkValues> {
  const { root, svg } = mountSvg(host, 'Balok ditarik di lantai kasar dengan batang kerja oleh gaya, kerja gesekan, dan energi kinetik');

  const info = svgEl('text', { class: 'en-muted', x: 10, y: 18 });
  const timeLabel = svgEl('text', { class: 'en-strong', x: 390, y: 18, 'text-anchor': 'end' });
  const warning = svgEl('text', { class: 'en-warn', x: 200, y: 70, 'text-anchor': 'middle' });

  const rows = ROWS.map((row) => {
    const bar = svgEl('rect', { y: row.y - 8, height: 12, fill: row.color });
    const value = svgEl('text', { class: 'en-strong', x: 392, y: row.y + 2, 'text-anchor': 'end' });
    svg.append(svgEl('text', { class: 'en-muted', x: 10, y: row.y + 2 }, row.label), bar, value);
    return { ...row, bar, value };
  });

  svg.append(
    info,
    timeLabel,
    warning,
    svgEl('line', { class: 'en-axis', x1: CENTER_X, y1: 214, x2: CENTER_X, y2: 282 }),
  );

  const picture = createPicture3d(svg, { cx: 200, cy: FLOOR_Y, scale: 1, yaw: 0.1, pitch: 0.35 }, (view) => {
    const width = 40 + 1.5 * values.mass;
    const x = START_X + stateAt().s * PX_PER_M;
    const middle = x + width / 2;
    const half = BLOCK_H / 2;
    floor(view, -182, 188, 0, 64, COLORS.ground);
    for (let k = 0; k <= 8; k += 1) {
      const mark = START_X + k * PX_PER_M;
      view.line([[mark, 0, 25], [mark, 0, 32]], '#e2e8f0', 1.2, { bias: BEHIND / 2 });
      if (k % 2 === 0) view.label([mark, -6, 32], 'en-muted', `${k} m`, { dy: 12 });
    }
    // Finish: a frame across the track.
    const finish = START_X + values.distance * PX_PER_M;
    view.line([[finish, 0, -30], [finish, 58, -30], [finish, 58, 30], [finish, 0, 30]], '#cbd5e1', 1.2, { dash: '3 3' });
    view.label([finish, 58, -30], 'en-muted', `s = ${formatNumber(values.distance, 1)} m`, { dy: -5 });
    view.box([middle, half, 0], [width, BLOCK_H, 34], COLORS.body);
    const theta = (values.angle * Math.PI) / 180;
    if (!calc.liftsOff) forceArrow(view, [middle, half, 0], [Math.cos(theta), Math.sin(theta), 0], values.force * FORCE_PX_PER_N, COLORS.force, 'F', 'en-strong');
    forceArrow(view, [x, 3, 0], [-1, 0, 0], calc.friction * FORCE_PX_PER_N, COLORS.friction, 'f', 'en-strong');
  }, 'en-halo', { yaw: 0.12, pitch: [0.15, 0.5] });

  let values: WorkValues;
  let calc: ReturnType<typeof computeWork>;
  let t = 0;
  let done = false;

  function stateAt() {
    if (!calc.moves) return { time: 0, s: 0, speed: 0, reached: false };
    const reached = t >= calc.duration;
    const time = reached ? calc.duration : t;
    return { time, s: reached ? values.distance : 0.5 * calc.acceleration * time * time, speed: reached ? calc.finalSpeed : calc.acceleration * time, reached };
  }

  function works(s: number) {
    const workForce = calc.drive * s;
    const workFriction = -calc.friction * s;
    return { force: workForce, friction: workFriction, kinetic: workForce + workFriction };
  }

  function draw() {
    const { time, s } = stateAt();
    picture.redraw();
    info.textContent = `m = ${formatNumber(values.mass, 0)} kg · θ = ${formatNumber(values.angle, 0)}° · μ = ${formatFixed(values.mu, 2)}`;
    timeLabel.textContent = `t = ${formatFixed(time, 2)} s`;
    warning.textContent = calc.liftsOff ? 'F sin θ ≥ m g: balok terangkat, model tidak berlaku' : '';

    const w = works(s);
    const final = Math.max(calc.drive * values.distance, 1e-9);
    for (const row of rows) {
      const px = (w[row.key] / final) * BAR_SCALE_PX;
      row.bar.setAttribute('x', String(px >= 0 ? CENTER_X : CENTER_X + px));
      row.bar.setAttribute('width', String(Math.abs(px)));
      row.value.textContent = `${formatFixed(w[row.key], 2)} J`;
    }
  }

  function readout() {
    const { time, s, speed, reached } = stateAt();
    done = reached || !calc.moves; // nothing to animate when friction holds or the block lifts off
    const w = works(s);
    const f = (n: number) => formatFixed(n, 2);
    let note: string;
    if (calc.liftsOff) {
      note = 'Komponen vertikal gaya tarik F sin θ sudah melebihi berat balok, jadi balok terangkat dari lantai. Model gesekan di lantai tidak berlaku. Kecilkan gaya atau sudut.';
    } else if (!calc.moves) {
      note = `Komponen mendatar F cos θ = ${f(calc.drive)} N tidak melebihi gesekan statis maksimum μ N = ${f(calc.maxFriction)} N, jadi balok diam (gesekan statis hanya ${f(calc.friction)} N, sama dengan F cos θ): tidak ada perpindahan, jadi tidak ada kerja, dan energi kinetik tetap nol.`;
    } else {
      note = 'Kerja total sama dengan perubahan energi kinetik (teorema kerja-energi). Gaya tarik melakukan kerja positif, gesekan melakukan kerja negatif karena arahnya berlawanan dengan perpindahan. Gaya berat dan gaya normal tegak lurus perpindahan, jadi tidak melakukan kerja.';
      if (reached) note = `Balok menempuh ${formatNumber(values.distance, 1)} m. ${note}`;
      else if (time === 0) note = `Tekan Mulai untuk menarik balok. ${note}`;
    }
    return {
      formulaHtml:
        'W<sub>total</sub> = W<sub>F</sub> + W<sub>f</sub> = ΔE<sub>k</sub><br>' +
        `${f(w.force)} J + (${f(w.friction)} J) = <b>${f(w.kinetic)}</b> J`,
      items: [
        { label: 'Gaya normal (N = m g − F sin θ)', value: calc.liftsOff ? '0 (balok terangkat)' : f(calc.normal), unit: calc.liftsOff ? '' : 'N' },
        { label: calc.moves ? 'Gesekan kinetis (f = μ N)' : 'Gesekan statis (f)', value: f(calc.friction), unit: 'N' },
        { label: 'Gesekan maksimum (μ N)', value: f(calc.maxFriction), unit: 'N' },
        { label: 'Perpindahan sekarang (s)', value: f(s), unit: 'm' },
        { label: 'Kerja oleh F (F s cos θ)', value: f(w.force), unit: 'J' },
        { label: 'Kerja oleh gesekan (−f s)', value: f(w.friction), unit: 'J' },
        { label: 'Kerja total = ΔEk', value: f(w.kinetic), unit: 'J' },
        { label: 'Kecepatan (v = √(2 W / m))', value: f(speed), unit: 'm/s' },
      ],
      note,
      done,
    };
  }

  return {
    update(next: WorkValues) {
      values = next;
      calc = computeWork(values);
      t = 0;
      done = false;
      draw();
      return readout();
    },
    tick(dt: number) {
      if (!done && calc.moves) {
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
