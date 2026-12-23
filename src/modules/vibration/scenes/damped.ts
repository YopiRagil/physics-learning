// Lanjut level: a damped oscillator, m x'' + b x' + k x = 0, released from rest at x0 = 0.10 m. Depending on the damping
// coefficient b the motion is underdamped (oscillates while the amplitude shrinks like exp(-gamma t)), critically damped
// (returns to equilibrium fastest without overshooting) or overdamped (returns slowly without overshooting).
// Positions come from closed formulas (core/physics/oscillation.ts), not from integration.
import { formatFixed } from '../../../core/format';
import { damped } from '../../../core/physics/oscillation';
import { svgEl } from '../../../core/svg';
import type { Scene } from '../../../core/types';
import { COLORS, REAL_SECONDS, createGraph, createRig, mountSvg, niceRange, rateNote, sample } from './view';

export const X0 = 0.1; // m
const FLOOR_Y = 90; // screen height of the floor

export interface DampedValues {
  mass: number;
  k: number;
  b: number;
}

const KIND_LABEL = { under: 'kurang teredam (berosilasi)', critical: 'teredam kritis', over: 'lewat teredam' } as const;

/** Pure physics for this scene: the damped oscillator and how long to run it (until it has nearly settled, or a few cycles when b = 0). */
export function computeDamped({ mass, k, b }: DampedValues) {
  const model = damped({ m: mass, k, b, x0: X0 });
  let duration: number;
  if (model.kind === 'under' && model.omegaD !== null) {
    const period = (2 * Math.PI) / model.omegaD;
    duration = model.gamma === 0 ? 8 * period : Math.min(Math.max(5 / model.gamma, 3 * period), 12 * period);
  } else if (model.kind === 'critical') {
    duration = Math.min(40, 6 / model.gamma);
  } else {
    duration = Math.min(40, 6 / (model.gamma - (model.beta ?? 0)));
  }
  return { model, duration };
}

function note(kind: keyof typeof KIND_LABEL, b: number): string {
  if (kind === 'under') {
    if (b === 0) return 'Tanpa redaman (b = 0) getaran tidak pernah berhenti dan amplitudonya tetap, sama seperti pada tingkat sebelumnya.';
    return 'Kurang teredam: balok terus berosilasi tetapi amplitudonya menyusut seperti e^(−γt) (garis putus-putus ungu melewati setiap titik balik). Frekuensinya lebih kecil daripada tanpa redaman, makin jauh bila b mendekati bₖ. Energi yang hilang berubah menjadi panas oleh gaya redaman.';
  }
  if (kind === 'critical') return 'Teredam kritis: balok kembali ke titik seimbang paling cepat tanpa melewatinya. Nilai ini menjadi acuan perancangan peredam, misalnya pintu yang menutup perlahan atau jarum alat ukur.';
  return 'Lewat teredam: redaman begitu besar sehingga balok merayap kembali ke titik seimbang tanpa berosilasi, dan lebih lambat daripada teredam kritis.';
}

export function createScene(host: HTMLElement): Scene<DampedValues> {
  const { root, svg } = mountSvg(host, 'Balok pada pegas dengan redaman dan grafik posisinya terhadap waktu');
  const rig = createRig(svg, FLOOR_Y, () => ({ x: calc.model.stateAt(Math.min(t, calc.duration)).x, mass: values.mass, amplitude: X0, symmetric: false }));
  const graph = createGraph(svg, { x: 52, y: 150, width: 326, height: 100, yLabel: 'x (m): posisi dari titik seimbang' });
  const envelopeUp = graph.addCurve(COLORS.envelope, { dot: false });
  const envelopeDown = graph.addCurve(COLORS.envelope, { dot: false });
  const curve = graph.addCurve(COLORS.position);
  const timeLabel = svgEl('text', { class: 'vb-strong', x: 390, y: 18, 'text-anchor': 'end' });
  const kindLabel = svgEl('text', { class: 'vb-muted', x: 10, y: 18 });
  svg.append(kindLabel, timeLabel);

  let values: DampedValues;
  let calc: ReturnType<typeof computeDamped>;
  let rate = 1;
  let t = 0;
  let done = false;

  function draw() {
    const time = Math.min(t, calc.duration);
    const { x } = calc.model.stateAt(time);
    rig.redraw();
    curve.setSolid(sample((s) => calc.model.stateAt(s).x, time, Math.max(1, Math.round(time * 30))));
    curve.setDot(time, x);
    timeLabel.textContent = `t = ${formatFixed(time, 2)} s`;
  }

  function readout() {
    const { model, duration } = calc;
    const time = Math.min(t, duration);
    const s = model.stateAt(time);
    done = t >= duration;
    const initialEnergy = 0.5 * values.k * X0 * X0;
    let text = note(model.kind, values.b);
    const rateText = rateNote(rate);
    if (rateText) text = `${text} ${rateText}`;
    if (time === 0) text = `Tekan Mulai untuk melepas balok. ${text}`;
    const items = [
      { label: 'Massa (m)', value: formatFixed(values.mass, 1), unit: 'kg' },
      { label: 'Konstanta pegas (k)', value: formatFixed(values.k, 0), unit: 'N/m' },
      { label: 'Koefisien redaman (b)', value: formatFixed(values.b, 1), unit: 'N·s/m' },
      { label: 'Redaman kritis (bₖ = 2√(m k))', value: formatFixed(model.criticalB, 2), unit: 'N·s/m' },
      { label: 'Jenis gerak', value: KIND_LABEL[model.kind] },
      { label: 'Laju peluruhan (γ = b / 2m)', value: formatFixed(model.gamma, 2), unit: '1/s' },
      { label: 'Frekuensi sudut tanpa redaman (ω₀)', value: formatFixed(model.omega0, 2), unit: 'rad/s' },
    ];
    if (model.omegaD !== null) items.push({ label: 'Periode getaran teredam', value: formatFixed((2 * Math.PI) / model.omegaD, 3), unit: 's' });
    items.push(
      { label: 'Waktu (t)', value: formatFixed(time, 2), unit: 's' },
      { label: 'Posisi (x)', value: formatFixed(s.x, 4), unit: 'm' },
      { label: 'Kecepatan (v)', value: formatFixed(s.v, 3), unit: 'm/s' },
      { label: 'Energi tersisa', value: formatFixed((100 * s.energy) / initialEnergy, 1), unit: '%' },
    );
    return {
      formulaHtml:
        'm x″ + b x′ + k x = 0, b<sub>k</sub> = 2 √(m k)<br>' +
        `b = ${formatFixed(values.b, 1)} ${values.b < model.criticalB ? '&lt;' : values.b > model.criticalB ? '&gt;' : '='} b<sub>k</sub> = ${formatFixed(model.criticalB, 2)} N·s/m → <b>${KIND_LABEL[model.kind]}</b>`,
      items,
      note: done ? `Selesai. ${text}` : text,
      done,
    };
  }

  function layout() {
    calc = computeDamped(values);
    const { model, duration } = calc;
    rate = duration / REAL_SECONDS;
    graph.setXMax(duration);
    const range = niceRange([-X0, X0], 0.04);
    graph.setYRange(range.lo, range.hi, range.step);
    curve.setGhost(sample((s) => model.stateAt(s).x, duration, 200));
    const showEnvelope = model.kind === 'under' && model.gamma > 0;
    envelopeUp.setGhost(showEnvelope ? sample((s) => X0 * Math.exp(-model.gamma * s), duration, 60) : []);
    envelopeDown.setGhost(showEnvelope ? sample((s) => -X0 * Math.exp(-model.gamma * s), duration, 60) : []);
    kindLabel.textContent = `Pegas dengan redaman: ${KIND_LABEL[model.kind]}`;
  }

  return {
    update(next: DampedValues) {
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
