// Menengah level: a block is pulled over a rough floor by a force at an angle. Work by the force, work by
// friction and the work-energy theorem (W_net = delta Ek). Position follows s = a t^2 / 2 exactly and the works
// are computed from s, so the bars always add up.
import { pullWithFriction } from '../../../core/physics/energy';
import { formatFixed, formatNumber } from '../../../core/format';
import { arrowPoints, svgEl } from '../../../core/svg';
import type { Scene } from '../../../core/types';
import { COLORS, mountSvg } from './view';

const FLOOR_Y = 170;
const START_X = 30; // left edge of the block at s = 0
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

  const block = svgEl('rect', { class: 'en-block', y: FLOOR_Y - BLOCK_H, height: BLOCK_H, rx: 3 });
  const forceArrow = svgEl('polygon', { class: 'en-arrow-force' });
  const forceLabel = svgEl('text', { class: 'en-strong' }, 'F');
  const frictionArrow = svgEl('polygon', { class: 'en-arrow-friction' });
  const frictionLabel = svgEl('text', { class: 'en-strong', 'text-anchor': 'end' }, 'f');
  const finishLine = svgEl('line', { class: 'en-dim', y1: FLOOR_Y - 60, y2: FLOOR_Y + 6 });
  const finishLabel = svgEl('text', { class: 'en-muted', 'text-anchor': 'middle', y: FLOOR_Y - 64 });
  const info = svgEl('text', { class: 'en-muted', x: 10, y: 18 });
  const timeLabel = svgEl('text', { class: 'en-strong', x: 390, y: 18, 'text-anchor': 'end' });
  const warning = svgEl('text', { class: 'en-warn', x: 200, y: 70, 'text-anchor': 'middle' });

  const ruler = svgEl('g');
  for (let k = 0; k <= 8; k += 1) {
    const x = START_X + k * PX_PER_M;
    ruler.append(svgEl('line', { class: 'en-tick', x1: x, y1: FLOOR_Y + 3, x2: x, y2: FLOOR_Y + 9 }));
    if (k % 2 === 0) ruler.append(svgEl('text', { class: 'en-muted', x, y: FLOOR_Y + 21, 'text-anchor': 'middle' }, `${k} m`));
  }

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
    svgEl('line', { class: 'en-floor', x1: 20, y1: FLOOR_Y, x2: 392, y2: FLOOR_Y }),
    ruler,
    finishLine,
    finishLabel,
    block,
    forceArrow,
    forceLabel,
    frictionArrow,
    frictionLabel,
    svgEl('line', { class: 'en-axis', x1: CENTER_X, y1: 214, x2: CENTER_X, y2: 282 }),
  );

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
    const width = 40 + 1.5 * values.mass;
    const x = START_X + s * PX_PER_M;
    block.setAttribute('x', String(x));
    block.setAttribute('width', String(width));
    const cx = x + width / 2;
    const cy = FLOOR_Y - BLOCK_H / 2;
    const theta = (values.angle * Math.PI) / 180;
    const lenF = values.force * FORCE_PX_PER_N;
    forceArrow.setAttribute('points', lenF >= 4 && !calc.liftsOff ? arrowPoints(cx, cy, cx + Math.cos(theta) * lenF, cy - Math.sin(theta) * lenF, 5) : '');
    forceLabel.style.display = lenF >= 4 && !calc.liftsOff ? '' : 'none';
    forceLabel.setAttribute('x', String(cx + Math.cos(theta) * lenF + 6));
    forceLabel.setAttribute('y', String(cy - Math.sin(theta) * lenF - 2));
    const lenFriction = calc.friction * FORCE_PX_PER_N;
    frictionArrow.setAttribute('points', lenFriction >= 4 ? arrowPoints(cx, FLOOR_Y - 3, cx - lenFriction, FLOOR_Y - 3, 4) : '');
    frictionLabel.style.display = lenFriction >= 4 ? '' : 'none';
    frictionLabel.setAttribute('x', String(cx - lenFriction - 4));
    frictionLabel.setAttribute('y', String(FLOOR_Y - 8));
    finishLine.setAttribute('x1', String(START_X + values.distance * PX_PER_M));
    finishLine.setAttribute('x2', String(START_X + values.distance * PX_PER_M));
    finishLabel.setAttribute('x', String(START_X + values.distance * PX_PER_M));
    finishLabel.textContent = `s = ${formatNumber(values.distance, 1)} m`;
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
      if (calc) draw();
    },
    destroy() {
      root.remove();
    },
  };
}
