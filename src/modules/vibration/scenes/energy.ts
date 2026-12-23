// Menengah level: the same block on a spring, now with velocity, acceleration and energy. The bar shows the elastic
// potential energy Ep = k x^2 / 2 (blue) and the kinetic energy Ek = m v^2 / 2 (orange) always adding up to
// k A^2 / 2; the graph shows both against time. Values come from core/physics/oscillation.ts.
import { formatFixed } from '../../../core/format';
import { angularFrequency, springMotion, springPeriod } from '../../../core/physics/oscillation';
import { svgEl } from '../../../core/svg';
import type { Scene } from '../../../core/types';
import { COLORS, REAL_SECONDS, createGraph, createRig, mountSvg, niceRange, rateNote, sample } from './view';

export const CYCLES = 4;
const FLOOR_Y = 126; // screen height of the floor
const BAR = { x: 40, y: 40, width: 320, height: 14 };

export interface EnergyValues {
  mass: number;
  k: number;
  amplitude: number;
}

/** Pure physics for this scene: period, the maxima of v and a, the total energy, and the length of the run. */
export function computeEnergy({ mass, k, amplitude }: EnergyValues) {
  const period = springPeriod(mass, k);
  const omega = angularFrequency(mass, k);
  return { period, omega, duration: CYCLES * period, total: 0.5 * k * amplitude * amplitude, maxSpeed: amplitude * omega, maxAcceleration: omega * omega * amplitude };
}

export function createScene(host: HTMLElement): Scene<EnergyValues> {
  const { root, svg } = mountSvg(host, 'Balok pada pegas dengan batang energi potensial dan kinetik dan grafik energi terhadap waktu');
  const rig = createRig(svg, FLOOR_Y, () => ({ x: stateAt(Math.min(t, calc.duration)).x, mass: values.mass, amplitude: values.amplitude, symmetric: true }));
  const barPotential = svgEl('rect', { x: BAR.x, y: BAR.y, height: BAR.height, fill: COLORS.potential });
  const barKinetic = svgEl('rect', { y: BAR.y, height: BAR.height, fill: COLORS.kinetic });
  const potentialLabel = svgEl('text', { class: 'vb-strong', x: BAR.x, y: BAR.y + BAR.height + 14 });
  const kineticLabel = svgEl('text', { class: 'vb-strong', x: BAR.x + BAR.width, y: BAR.y + BAR.height + 14, 'text-anchor': 'end' });
  const totalLabel = svgEl('text', { class: 'vb-text', x: BAR.x, y: BAR.y - 7 });
  const graph = createGraph(svg, { x: 52, y: 176, width: 326, height: 86, yLabel: 'Energi (J): Ep biru, Ek oranye, total abu-abu' });
  const total = graph.addCurve(COLORS.total, { dot: false });
  const potential = graph.addCurve(COLORS.potential);
  const kinetic = graph.addCurve(COLORS.kinetic);
  const timeLabel = svgEl('text', { class: 'vb-strong', x: 390, y: 18, 'text-anchor': 'end' });
  svg.append(
    svgEl('text', { class: 'vb-muted', x: 10, y: 18 }, 'Energi pada getaran pegas'),
    timeLabel,
    totalLabel,
    svgEl('rect', { x: BAR.x, y: BAR.y, width: BAR.width, height: BAR.height, fill: 'none', stroke: 'var(--c-stage-muted)' }),
    barPotential,
    barKinetic,
    potentialLabel,
    kineticLabel,
  );

  let values: EnergyValues;
  let calc: ReturnType<typeof computeEnergy>;
  let rate = 1;
  let t = 0;
  let done = false;

  const stateAt = (time: number) => springMotion(values.mass, values.k, values.amplitude, time);

  function draw() {
    const time = Math.min(t, calc.duration);
    const s = stateAt(time);
    rig.redraw();
    const widthPotential = BAR.width * (s.potential / s.total);
    barPotential.setAttribute('width', String(Math.max(0, widthPotential)));
    barKinetic.setAttribute('x', String(BAR.x + Math.max(0, widthPotential)));
    barKinetic.setAttribute('width', String(Math.max(0, BAR.width - widthPotential)));
    potentialLabel.textContent = `Ep = ${formatFixed(s.potential, 4)} J`;
    kineticLabel.textContent = `Ek = ${formatFixed(s.kinetic, 4)} J`;
    totalLabel.textContent = `Energi total = ½ k A² = ${formatFixed(s.total, 4)} J (tetap)`;
    const count = Math.max(1, Math.round(time * 40));
    potential.setSolid(sample((u) => stateAt(u).potential, time, count));
    potential.setDot(time, s.potential);
    kinetic.setSolid(sample((u) => stateAt(u).kinetic, time, count));
    kinetic.setDot(time, s.kinetic);
    timeLabel.textContent = `t = ${formatFixed(time, 2)} s`;
  }

  function readout() {
    const time = Math.min(t, calc.duration);
    const s = stateAt(time);
    done = t >= calc.duration;
    const { mass, k, amplitude } = values;
    let note =
      'Di ujung getaran (x = ±A) balok berhenti sesaat: energinya semua potensial dan percepatannya terbesar. Di titik seimbang (x = 0) kecepatannya terbesar: energinya semua kinetik dan percepatannya nol. Energi total tetap; Ep dan Ek masing-masing naik turun dua kali dalam satu periode.';
    const rateText = rateNote(rate);
    if (rateText) note = `${note} ${rateText}`;
    if (time === 0) note = `Tekan Mulai untuk melepas balok. ${note}`;
    else if (done) note = `Selesai setelah ${CYCLES} getaran. ${note}`;
    return {
      formulaHtml:
        'E = ½ k A² = ½ m v² + ½ k x²<br>' +
        `${formatFixed(s.potential, 4)} J + ${formatFixed(s.kinetic, 4)} J = <b>${formatFixed(s.total, 4)}</b> J<br>` +
        `v<sub>maks</sub> = A ω = <b>${formatFixed(calc.maxSpeed, 3)}</b> m/s, a<sub>maks</sub> = ω² A = <b>${formatFixed(calc.maxAcceleration, 2)}</b> m/s²`,
      items: [
        { label: 'Massa (m)', value: formatFixed(mass, 1), unit: 'kg' },
        { label: 'Konstanta pegas (k)', value: formatFixed(k, 0), unit: 'N/m' },
        { label: 'Amplitudo (A)', value: formatFixed(amplitude, 2), unit: 'm' },
        { label: 'Frekuensi sudut (ω = √(k/m))', value: formatFixed(calc.omega, 2), unit: 'rad/s' },
        { label: 'Periode (T)', value: formatFixed(calc.period, 3), unit: 's' },
        { label: 'Waktu (t)', value: formatFixed(time, 2), unit: 's' },
        { label: 'Posisi (x)', value: formatFixed(s.x, 3), unit: 'm' },
        { label: 'Kecepatan (v)', value: formatFixed(s.v, 3), unit: 'm/s' },
        { label: 'Percepatan (a = −ω² x)', value: formatFixed(s.a, 2), unit: 'm/s²' },
        { label: 'Energi potensial (Ep)', value: formatFixed(s.potential, 4), unit: 'J' },
        { label: 'Energi kinetik (Ek)', value: formatFixed(s.kinetic, 4), unit: 'J' },
      ],
      note,
      done,
    };
  }

  function layout() {
    calc = computeEnergy(values);
    rate = calc.duration / REAL_SECONDS;
    graph.setXMax(calc.duration);
    const range = niceRange([0, calc.total], calc.total * 0.5);
    graph.setYRange(range.lo, range.hi, range.step);
    total.setSolid([
      [0, calc.total],
      [calc.duration, calc.total],
    ]);
    potential.setGhost(sample((u) => stateAt(u).potential, calc.duration, 160));
    kinetic.setGhost(sample((u) => stateAt(u).kinetic, calc.duration, 160));
  }

  return {
    update(next: EnergyValues) {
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
