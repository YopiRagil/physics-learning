// Dasar level: a block on a spring is pulled to x = A and released. It swings back and forth with a period that
// depends only on the mass and the spring constant, T = 2 pi sqrt(m / k), not on the amplitude. The position comes from
// x = A cos(w t) (core/physics/oscillation.ts), not from integration.
import { formatFixed } from '../../../core/format';
import { angularFrequency, springMotion, springPeriod } from '../../../core/physics/oscillation';
import { svgEl } from '../../../core/svg';
import type { Scene } from '../../../core/types';
import { COLORS, REAL_SECONDS, createGraph, createRig, mountSvg, niceRange, rateNote, sample } from './view';

export const CYCLES = 4;
const FLOOR_Y = 90; // screen height of the floor

export interface SpringValues {
  mass: number;
  k: number;
  amplitude: number;
}

/** Pure physics for this scene: period, frequency and the length of the run. */
export function computeSpring({ mass, k }: SpringValues) {
  const period = springPeriod(mass, k);
  return { period, frequency: 1 / period, omega: angularFrequency(mass, k), duration: CYCLES * period };
}

export function createScene(host: HTMLElement): Scene<SpringValues> {
  const { root, svg } = mountSvg(host, 'Balok pada pegas bergetar bolak-balik dan grafik posisinya terhadap waktu');
  const rig = createRig(svg, FLOOR_Y, () => ({ x: stateAt(Math.min(t, calc.duration)).x, mass: values.mass, amplitude: values.amplitude, symmetric: true }));
  const graph = createGraph(svg, { x: 52, y: 150, width: 326, height: 100, yLabel: 'x (m): posisi dari titik seimbang' });
  const curve = graph.addCurve(COLORS.position);
  const periodLine = svgEl('line', { stroke: '#f8fafc', 'stroke-width': 1.5 });
  const periodLabel = svgEl('text', { class: 'vb-strong vb-halo' });
  const timeLabel = svgEl('text', { class: 'vb-strong', x: 390, y: 18, 'text-anchor': 'end' });
  graph.append(periodLine);
  graph.append(periodLabel);
  svg.append(svgEl('text', { class: 'vb-muted', x: 10, y: 18 }, 'Pegas dan balok, tanpa gesekan'), timeLabel);

  let values: SpringValues;
  let calc: ReturnType<typeof computeSpring>;
  let rate = 1;
  let t = 0;
  let done = false;

  const stateAt = (time: number) => springMotion(values.mass, values.k, values.amplitude, time);

  function draw() {
    const time = Math.min(t, calc.duration);
    const { x } = stateAt(time);
    rig.redraw();
    curve.setSolid(sample((s) => stateAt(s).x, time, Math.max(1, Math.round(time * 40))));
    curve.setDot(time, x);
    timeLabel.textContent = `t = ${formatFixed(time, 2)} s`;
  }

  function readout() {
    const time = Math.min(t, calc.duration);
    const { x, v, a } = stateAt(time);
    done = t >= calc.duration;
    const { mass, k, amplitude } = values;
    let note =
      'Periode adalah waktu untuk satu getaran penuh, dan frekuensi adalah banyaknya getaran tiap detik. Coba ubah amplitudo: periodenya tidak berubah. Massa lebih besar membuat getaran lebih lambat; pegas lebih kaku membuat getaran lebih cepat.';
    const rateText = rateNote(rate);
    if (rateText) note = `${note} ${rateText}`;
    if (time === 0) note = `Tekan Mulai untuk melepas balok dari posisi tarikan terjauh. ${note}`;
    else if (done) note = `Selesai setelah ${CYCLES} getaran. ${note}`;
    return {
      formulaHtml:
        'T = 2π √(m / k), f = 1 / T<br>' +
        `T = 2π √(${formatFixed(mass, 1)} / ${formatFixed(k, 0)}) = <b>${formatFixed(calc.period, 3)}</b> s, f = <b>${formatFixed(calc.frequency, 3)}</b> Hz`,
      items: [
        { label: 'Massa (m)', value: formatFixed(mass, 1), unit: 'kg' },
        { label: 'Konstanta pegas (k)', value: formatFixed(k, 0), unit: 'N/m' },
        { label: 'Amplitudo (A)', value: formatFixed(amplitude, 2), unit: 'm' },
        { label: 'Periode (T)', value: formatFixed(calc.period, 3), unit: 's' },
        { label: 'Frekuensi (f)', value: formatFixed(calc.frequency, 3), unit: 'Hz' },
        { label: 'Waktu (t)', value: formatFixed(time, 2), unit: 's' },
        { label: 'Posisi (x)', value: formatFixed(x, 3), unit: 'm' },
        { label: 'Kecepatan (v)', value: formatFixed(v, 3), unit: 'm/s' },
        { label: 'Percepatan (a)', value: formatFixed(a, 2), unit: 'm/s²' },
      ],
      note,
      done,
    };
  }

  function layout() {
    calc = computeSpring(values);
    rate = calc.duration / REAL_SECONDS;
    graph.setXMax(calc.duration);
    const range = niceRange([-values.amplitude, values.amplitude * 1.4], 0.04); // headroom for the period bar
    graph.setYRange(range.lo, range.hi, range.step);
    curve.setGhost(sample((s) => stateAt(s).x, calc.duration, 160));
    const y = graph.py(range.hi) + 9;
    periodLine.setAttribute('x1', graph.px(0).toFixed(1));
    periodLine.setAttribute('x2', graph.px(calc.period).toFixed(1));
    periodLine.setAttribute('y1', y.toFixed(1));
    periodLine.setAttribute('y2', y.toFixed(1));
    // Beside the end of the bracket: above it, the label would touch the graph title.
    periodLabel.setAttribute('x', Math.min(316, graph.px(calc.period) + 6).toFixed(1));
    periodLabel.setAttribute('y', (y + 4).toFixed(1));
    periodLabel.textContent = `T = ${formatFixed(calc.period, 2)} s`;
  }

  return {
    update(next: SpringValues) {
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
      rig.resetView();
      if (values) draw();
    },
    destroy() {
      root.remove();
    },
  };
}
