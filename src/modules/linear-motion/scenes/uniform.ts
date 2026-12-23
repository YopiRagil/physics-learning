// Dasar level: uniform motion (GLB). A car drives along a ruler with constant velocity while the position-time graph
// is drawn: a straight line whose slope is the velocity. The position comes from x = x0 + v t, not from integration.
import { formatFixed } from '../../../core/format';
import { uniformMotion } from '../../../core/physics/kinematics';
import { svgEl } from '../../../core/svg';
import type { Scene } from '../../../core/types';
import { COLORS, createGraph, createRoad, mountSvg, niceRange, sample } from './view';

export const DURATION = 10; // s
const ROAD_Y = 76;

export interface UniformValues {
  velocity: number;
  x0: number;
}

/** Pure physics for this scene: positions at the start and at the end of the run, in m. */
export function computeUniform({ velocity, x0 }: UniformValues) {
  const end = uniformMotion(x0, velocity, DURATION).x;
  return { end, range: niceRange([x0, end], 20) };
}

function signed(value: number, digits = 1): string {
  return value > 0 ? `+${formatFixed(value, digits)}` : formatFixed(value, digits);
}

function direction(velocity: number): string {
  if (velocity > 0) return 'ke kanan (arah +x)';
  if (velocity < 0) return 'ke kiri (arah −x)';
  return 'diam';
}

export function createScene(host: HTMLElement): Scene<UniformValues> {
  const { root, svg } = mountSvg(host, 'Mobil bergerak lurus dengan kecepatan tetap dan grafik posisi terhadap waktu');
  const road = createRoad(svg, 1, ROAD_Y);
  const car = road.addCar(COLORS.a, 'mobil', 0);
  const graph = createGraph(svg, { x: 50, y: 142, width: 320, height: 118, xMax: DURATION, xLabel: 't (s)', yLabel: 'x (m): grafik posisi', color: COLORS.a });
  const timeLabel = svgEl('text', { class: 'lm-strong', x: 390, y: 18, 'text-anchor': 'end' });
  svg.append(
    svgEl('text', { class: 'lm-muted', x: 10, y: 18 }, 'GLB: kecepatan tetap'),
    timeLabel,
  );

  let values: UniformValues;
  let t = 0;
  let done = false;

  function draw() {
    const time = Math.min(t, DURATION);
    const { x } = uniformMotion(values.x0, values.velocity, time);
    road.moveCar(car, x);
    const seconds = Array.from({ length: Math.floor(time) + 1 }, (_, second) => second);
    road.setMarks([{ x: values.x0, color: '#94a3b8', label: 'x₀' }]);
    road.setTrail(seconds.map((second) => uniformMotion(values.x0, values.velocity, second).x), COLORS.a);
    road.redraw();
    graph.setSolid(sample((s) => uniformMotion(values.x0, values.velocity, s).x, time, Math.max(1, Math.round(time * 6))));
    graph.setDot(time, x);
    timeLabel.textContent = `t = ${formatFixed(time, 2)} s`;
  }

  function readout() {
    const time = Math.min(t, DURATION);
    const { x } = uniformMotion(values.x0, values.velocity, time);
    done = t >= DURATION;
    const shift = x - values.x0;
    let note =
      'Pada GLB kecepatan tetap, jadi tiap detik mobil menempuh jarak yang sama (titik di jalan berjarak sama). Grafik posisi berupa garis lurus, dan kemiringannya adalah kecepatan. Grafik ini bukan lintasan: mobil tetap bergerak lurus di jalannya.';
    if (time === 0) note = `Tekan Mulai untuk menjalankan mobil. ${note}`;
    else if (done) note = `Selesai setelah ${DURATION} s. ${note}`;
    return {
      formulaHtml:
        'x = x<sub>0</sub> + v · t<br>' +
        `x = ${formatFixed(values.x0, 1)} + (${formatFixed(values.velocity, 1)}) × ${formatFixed(time, 2)} = <b>${formatFixed(x, 2)}</b> m`,
      items: [
        { label: 'Kecepatan (v)', value: formatFixed(values.velocity, 1), unit: 'm/s' },
        { label: 'Arah gerak', value: direction(values.velocity) },
        { label: 'Posisi awal (x₀)', value: formatFixed(values.x0, 1), unit: 'm' },
        { label: 'Waktu (t)', value: formatFixed(time, 2), unit: 's' },
        { label: 'Posisi sekarang (x)', value: formatFixed(x, 2), unit: 'm' },
        { label: 'Perpindahan (Δx = x − x₀)', value: signed(shift, 2), unit: 'm' },
        { label: 'Jarak tempuh (|v| · t)', value: formatFixed(Math.abs(values.velocity) * time, 2), unit: 'm' },
      ],
      note,
      done,
    };
  }

  function layout() {
    const { range } = computeUniform(values);
    road.setRange(range.lo, range.hi, range.step);
    graph.setYRange(range.lo, range.hi, range.step);
    graph.setGhost(sample((s) => uniformMotion(values.x0, values.velocity, s).x, DURATION, 20));
  }

  return {
    update(next: UniformValues) {
      values = next;
      t = 0;
      done = false;
      layout();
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
      road.resetView();
      if (values) draw();
    },
    destroy() {
      root.remove();
    },
  };
}
