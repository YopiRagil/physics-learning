// Lanjut level: a block on a spring with damping, pushed by the force F = F0 cos(w t) from rest. The motion is the steady
// oscillation at the drive frequency plus a transient that dies out like exp(-gamma t) (closed formula in
// core/physics/pendulum.ts, not integration). The resonance curve shows the steady amplitude against w / w0; its peak lies at
// w_r = sqrt(w0^2 - 2 gamma^2), a little below w0. The drawing scale (px per m) is chosen from the largest displacement of the
// run so that the block never leaves the stage; it changes between settings.
import { formatFixed, formatNumber } from '../../../core/format';
import { driven, steadyAmplitude } from '../../../core/physics/pendulum';
import { arrowPoints, svgEl } from '../../../core/svg';
import type { Scene } from '../../../core/types';
import { COLORS, MAX_TRAVEL, REAL_SECONDS, createGraph, createSpringRig, mountSvg, niceFloor, niceRange, rateNote } from './view';

const FORCE = 1; // N, amplitude of the drive force
const LANE_Y = 56;
const ARROW_Y = 32;
const ARROW_LENGTH = 30; // px for the full force F0
const SCALE_BAR = { x: 310, y: 85, maxLength: 70 };
const RATIO_MIN = 0.2;
const RATIO_MAX = 2;
const RAD_TO_DEG = 180 / Math.PI;

interface ResonanceValues {
  mass: number;
  k: number;
  zeta: number;
  ratio: number;
}

/** Pure physics for this scene: the driven oscillator, how long to run it, and the displacement samples of the run. */
function computeResonance({ mass, k, zeta, ratio }: ResonanceValues) {
  const omega0 = Math.sqrt(k / mass);
  const damping = 2 * zeta * Math.sqrt(mass * k); // b, N s/m
  const omega = ratio * omega0;
  const model = driven(mass, k, damping, FORCE, omega);
  const drivePeriod = (2 * Math.PI) / omega;
  const settle = 5 / model.gamma; // the transient has dropped to exp(-5), under 1%
  const duration = Math.min(30 * drivePeriod, Math.max(4 * drivePeriod, settle));
  const count = Math.min(900, Math.max(200, Math.round(((duration * Math.max(omega, omega0)) / (2 * Math.PI)) * 14)));
  const trace: [number, number][] = [];
  let maxAbs = model.amplitude;
  for (let i = 0; i <= count; i += 1) {
    const time = (duration * i) / count;
    const x = model.at(time);
    trace.push([time, x]);
    maxAbs = Math.max(maxAbs, Math.abs(x));
  }
  return { omega0, damping, omega, model, duration, truncated: settle > duration, trace, maxAbs, scale: MAX_TRAVEL / maxAbs };
}

export function createScene(host: HTMLElement): Scene<ResonanceValues> {
  const { root, svg } = mountSvg(host, 'Balok pada pegas yang didorong gaya berkala, grafik posisinya terhadap waktu, dan kurva resonansi amplitudo terhadap perbandingan frekuensi');
  const rig = createSpringRig(svg, LANE_Y);
  const arrow = svgEl('polygon', { class: 'pn-arrow' });
  const barLine = svgEl('line', { class: 'pn-ceiling', y1: SCALE_BAR.y, y2: SCALE_BAR.y, x1: SCALE_BAR.x });
  const barLabel = svgEl('text', { class: 'pn-muted', y: SCALE_BAR.y + 12, 'text-anchor': 'middle' });
  const timeLabel = svgEl('text', { class: 'pn-strong', x: 390, y: 18, 'text-anchor': 'end' });
  svg.append(
    svgEl('text', { class: 'pn-muted', x: 10, y: 18 }, 'Balok pada pegas, didorong gaya F (panah hijau)'),
    timeLabel,
    arrow,
    barLine,
    svgEl('text', { class: 'pn-muted', x: SCALE_BAR.x - 4, y: SCALE_BAR.y + 3.5, 'text-anchor': 'end' }, 'skala'),
    barLabel,
  );
  const motion = createGraph(svg, { x: 52, y: 119, width: 326, height: 66, title: 'x (m) dari titik seimbang, terhadap t (s)' });
  const envelopeUp = motion.addCurve(COLORS.marker, { dot: false });
  const envelopeDown = motion.addCurve(COLORS.marker, { dot: false });
  const curve = motion.addCurve(COLORS.motion);
  const plot = createGraph(svg, { x: 52, y: 221, width: 326, height: 54, title: 'Amplitudo tunak A (m) terhadap ω / ω₀' });
  const response = plot.addCurve(COLORS.motion, { dot: false });
  const here = plot.addCurve(COLORS.model);
  const peakGuide = svgEl('polyline', { class: 'pn-guide' });
  const peakLabel = svgEl('text', { class: 'pn-strong pn-halo', x: 372, 'text-anchor': 'end' });
  plot.append(peakGuide);
  plot.append(peakLabel);
  plot.setXAxis(RATIO_MIN, RATIO_MAX, [0.2, 0.5, 1, 1.5, 2], 1);

  let values: ResonanceValues;
  let calc: ReturnType<typeof computeResonance>;
  let rate = 1;
  let t = 0;
  let done = false;

  function draw() {
    const time = Math.min(t, calc.duration);
    const x = calc.model.at(time);
    const center = rig.place(x * calc.scale);
    const length = ARROW_LENGTH * Math.cos(calc.omega * time);
    const points = arrowPoints(center, ARROW_Y, center + length, ARROW_Y);
    arrow.setAttribute('points', points);
    arrow.setAttribute('visibility', points === '' ? 'hidden' : 'visible');
    const samples = Math.floor((time / calc.duration) * (calc.trace.length - 1));
    curve.setSolid([...calc.trace.slice(0, samples + 1), [time, x]]);
    curve.setDot(time, x);
    timeLabel.textContent = `t = ${formatFixed(time, 2)} s`;
  }

  function readout() {
    const { model, omega0, damping, omega } = calc;
    const time = Math.min(t, calc.duration);
    done = t >= calc.duration;
    const { mass, k, zeta } = values;
    const staticDeflection = FORCE / k;
    const gain = model.amplitude / staticDeflection;
    let note =
      'Gaya pendorong F = F₀ cos(ωt) dengan F₀ = 1 N mendorong balok yang mula-mula diam. Gerak awal adalah campuran getaran alami yang meluruh (transien) dan getaran pada frekuensi pendorong; setelah transien habis tinggal getaran tunak dengan amplitudo A, tertinggal dari gaya sebesar δ. Garis putus-putus ungu pada grafik menandai ±A.';
    if (gain > 5) note = `${note} Simpangan sebesar ini hanya mungkin dalam model: pegas nyata akan menyimpang dari hukum Hooke atau rusak.`;
    if (calc.truncated) note = `${note} Redamannya kecil sehingga transien sangat lama; simulasi berhenti sebelum transien benar-benar habis.`;
    const rateText = rateNote(rate);
    if (rateText) note = `${note} ${rateText}`;
    if (time === 0) note = `Tekan Mulai untuk mulai mendorong balok dari keadaan diam. ${note}`;
    else if (done) note = `Selesai. ${note}`;
    return {
      formulaHtml:
        'm x″ + b x′ + k x = F₀ cos(ωt), A = (F₀ / m) / √((ω₀² − ω²)² + (2γω)²)<br>' +
        `A = <b>${formatFixed(model.amplitude, 4)}</b> m, δ = <b>${formatFixed(model.lag * RAD_TO_DEG, 1)}</b>°, ω<sub>r</sub> = √(ω₀² − 2γ²) = <b>${formatFixed(model.resonance, 3)}</b> rad/s, Q = <b>${formatFixed(model.q, 1)}</b>`,
      items: [
        { label: 'Massa (m)', value: formatFixed(mass, 1), unit: 'kg' },
        { label: 'Konstanta pegas (k)', value: formatFixed(k, 0), unit: 'N/m' },
        { label: 'Rasio redaman (ζ)', value: formatFixed(zeta, 2) },
        { label: 'Koefisien redaman (b)', value: formatFixed(damping, 3), unit: 'N·s/m' },
        { label: 'Frekuensi sudut alami (ω₀)', value: formatFixed(omega0, 3), unit: 'rad/s' },
        { label: 'Frekuensi alami (f₀)', value: formatFixed(omega0 / (2 * Math.PI), 3), unit: 'Hz' },
        { label: 'Frekuensi sudut pendorong (ω)', value: formatFixed(omega, 3), unit: 'rad/s' },
        { label: 'Amplitudo tunak (A)', value: formatFixed(model.amplitude, 4), unit: 'm' },
        { label: 'Simpangan statis (F₀ / k)', value: formatFixed(staticDeflection, 4), unit: 'm' },
        { label: 'Perbandingan A / (F₀ / k)', value: formatFixed(gain, 2) },
        { label: 'Beda fase (δ, simpangan tertinggal dari gaya)', value: formatFixed(model.lag * RAD_TO_DEG, 1), unit: '°' },
        { label: 'Frekuensi sudut puncak (ω_r)', value: formatFixed(model.resonance, 3), unit: 'rad/s' },
        { label: 'Perbandingan ω_r / ω₀', value: formatFixed(model.resonance / omega0, 4) },
        { label: 'Amplitudo puncak', value: formatFixed(model.peakAmplitude, 4), unit: 'm' },
        { label: 'Faktor kualitas (Q = 1 / 2ζ)', value: formatFixed(model.q, 1) },
        { label: 'Waktu (t)', value: formatFixed(time, 2), unit: 's' },
        { label: 'Posisi (x)', value: formatFixed(model.at(time), 4), unit: 'm' },
        { label: 'Transien yang tersisa (e^(−γt))', value: formatFixed(100 * Math.exp(-model.gamma * time), 1), unit: '%' },
      ],
      note,
      done,
    };
  }

  function layout() {
    calc = computeResonance(values);
    const { model, omega0, damping, duration, trace, maxAbs, scale } = calc;
    rate = duration / REAL_SECONDS;
    // time graph
    motion.setXAxis(0, duration, [0, duration / 2, duration], 1);
    const range = niceRange([-maxAbs, maxAbs], 0.002);
    motion.setYRange(range.lo, range.hi, range.step);
    curve.setGhost(trace);
    envelopeUp.setGhost([[0, model.amplitude], [duration, model.amplitude]]);
    envelopeDown.setGhost([[0, -model.amplitude], [duration, -model.amplitude]]);
    // drawing scale bar: the largest 1, 2 or 5 times a power of ten that fits in the maximum bar length
    const barValue = niceFloor(SCALE_BAR.maxLength / scale);
    const barLength = barValue * scale;
    barLine.setAttribute('x2', (SCALE_BAR.x + barLength).toFixed(1));
    barLabel.setAttribute('x', (SCALE_BAR.x + barLength / 2).toFixed(1));
    barLabel.textContent = `${formatNumber(barValue, 4)} m`;
    // resonance curve
    const curvePoints: [number, number][] = [];
    for (let i = 0; i <= 90; i += 1) {
      const r = RATIO_MIN + ((RATIO_MAX - RATIO_MIN) * i) / 90;
      curvePoints.push([r, steadyAmplitude(values.mass, values.k, damping, FORCE, r * omega0)]);
    }
    const plotRange = niceRange([0, model.peakAmplitude], 0.002);
    plot.setYRange(plotRange.lo, plotRange.hi, plotRange.step);
    response.setSolid(curvePoints);
    here.setDot(values.ratio, model.amplitude);
    const peakRatio = model.resonance / omega0;
    const peakY = plot.py(model.peakAmplitude);
    peakGuide.setAttribute(
      'points',
      `${plot.px(peakRatio).toFixed(1)},${plot.py(0).toFixed(1)} ${plot.px(peakRatio).toFixed(1)},${peakY.toFixed(1)} ${plot.px(RATIO_MAX).toFixed(1)},${peakY.toFixed(1)}`,
    );
    peakLabel.setAttribute('y', (peakY + 12).toFixed(1));
    peakLabel.textContent = `puncak A = ${formatFixed(model.peakAmplitude, 3)} m`;
  }

  return {
    update(next: ResonanceValues) {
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
