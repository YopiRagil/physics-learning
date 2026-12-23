// Dasar level: sound as a longitudinal wave. Thin layers of air move back and forth about their rest positions,
// xi(x, t) = a sin(k x - omega t), so the layers bunch up (compression) and spread out (rarefaction) and the pattern
// travels at v = 331.3 sqrt(1 + t / 273.15) with wavelength v / f. A window of 4 m is shown; the motion is slowed by a
// fixed factor and the displacement is drawn far larger than it really is.
import { speedOfSound, wavelengthOf } from '../../../core/physics/sound';
import { formatFixed, formatNumber } from '../../../core/format';
import { createPicture3d } from '../../../core/picture3d';
import { svgEl } from '../../../core/svg';
import type { Readout, Scene } from '../../../core/types';
import { airLayer, COLORS, measure, mountSvg, tube } from './view';

const WINDOW_M = 4;
const X0 = 20;
const X1 = 380;
const PX_PER_M = (X1 - X0) / WINDOW_M;
const LAYERS = 120;
const MARK_EVERY = 12;
const TUBE = { y: 92, radius: 25 }; // screen height of the axis, px
const GRAPH = { yc: 228, amp: 28 };
const SLOWDOWN = 200; // screen seconds per real second
const MAX_DISPLACEMENT_PX = 25;

export interface LongitudinalValues {
  frequency: number;
  amplitude: number;
  temperature: number;
}

export interface LongitudinalResult {
  speed: number;
  wavelength: number;
  wavelengthPx: number;
  period: number;
  waveNumber: number;
  amplitudeFraction: number;
  displacementPx: number;
  angularScreen: number;
}

/** Pure physics for this scene: frequency in Hz, amplitude in % (relative), temperature in degrees C. */
export function computeLongitudinal({ frequency, amplitude, temperature }: LongitudinalValues): LongitudinalResult {
  const speed = speedOfSound(temperature);
  const wavelength = wavelengthOf(speed, frequency);
  const wavelengthPx = wavelength * PX_PER_M;
  return {
    speed,
    wavelength,
    wavelengthPx,
    period: 1 / frequency,
    waveNumber: (2 * Math.PI) / wavelength,
    // Displacement amplitude in px: drawn far larger than real, and limited so that a * k stays below 1 (layers never cross).
    amplitudeFraction: amplitude / 100,
    displacementPx: (amplitude / 100) * Math.min(MAX_DISPLACEMENT_PX, 0.12 * wavelengthPx),
    angularScreen: (2 * Math.PI * frequency) / SLOWDOWN,
  };
}

export function createScene(host: HTMLElement): Scene<LongitudinalValues> {
  const { root, svg } = mountSvg(host, 'Gelombang bunyi: lapisan udara bergetar maju mundur sehingga terbentuk rapatan dan renggangan yang merambat');

  const curve = svgEl('polyline', { fill: 'none', stroke: COLORS.displacement, 'stroke-width': 2 });
  const timeLabel = svgEl('text', { class: 'sd-strong', x: 390, y: 18, 'text-anchor': 'end' });
  const slowLabel = svgEl('text', { class: 'sd-muted', x: 390, y: 33, 'text-anchor': 'end' }, `waktu sebenarnya t, gerak diperlambat ${SLOWDOWN} kali`);

  svg.append(
    svgEl('text', { class: 'sd-muted', x: 10, y: 18 }, 'Bunyi: lapisan udara bergetar maju-mundur'),
    timeLabel,
    slowLabel,
    svgEl('text', { class: 'sd-muted', x: 10, y: 190 }, 'Simpangan lapisan udara ξ (ke kanan = naik)'),
    svgEl('line', { class: 'sd-axis', x1: X0, y1: GRAPH.yc, x2: X1, y2: GRAPH.yc }),
    curve,
    svgEl('text', { class: 'sd-muted', x: 200, y: 292, 'text-anchor': 'middle' }, 'Simpangan digambar jauh lebih besar dari aslinya'),
  );

  const picture = createPicture3d(svg, { cx: (X0 + X1) / 2, cy: TUBE.y, scale: 1, yaw: 0.14, pitch: 0.2 }, (view) => {
    const { radius } = TUBE;
    const [left, right] = [(X0 - X1) / 2, (X1 - X0) / 2];
    const kPx = (2 * Math.PI) / calc.wavelengthPx;
    const spacing = (X1 - X0) / LAYERS;
    tube(view, left - 4, right + 4, radius + 3);
    for (let i = 0; i < LAYERS; i += 1) {
      const rest = (i + 0.5) * spacing; // rest position from the left end, px
      const x = left + rest + calc.displacementPx * Math.sin(kPx * rest - phase);
      if (Math.abs(x) <= right + 4) airLayer(view, x, radius, i % MARK_EVERY === 6);
    }
    // Label compressions (C) and rarefactions (R) while they are far enough apart to read: the density is highest
    // where k x - omega t = pi (mod 2 pi) and lowest where it is 0 (mod 2 pi).
    if (calc.wavelengthPx >= 56) {
      const kinds: [string, number, string][] = [['C', Math.PI, COLORS.compression], ['R', 0, COLORS.layer]];
      for (const [kind, offset, color] of kinds) {
        const first = ((((offset + phase) / kPx) % calc.wavelengthPx) + calc.wavelengthPx) % calc.wavelengthPx;
        for (let x = left + first; x <= right - 4; x += calc.wavelengthPx) view.label([x, radius + 3, 0], 'sd-strong', kind, { dy: -8, fill: color });
      }
    }
    measure(view, left, Math.min(right, left + calc.wavelengthPx), -radius - 16, 0);
    view.label([left, -radius - 16, 0], 'sd-strong', `λ = ${formatFixed(calc.wavelength, 2)} m`, { dy: 18, anchor: 'start' });
  }, 'sd-halo', { yaw: 0.18, pitch: [0.1, 0.26] });

  // Assigned by the first update(), before anything is drawn.
  let values!: LongitudinalValues;
  let calc!: LongitudinalResult;
  let phase = 0; // radians: omega * (screen time), accumulated so changing a slider never makes the wave jump
  let elapsed = 0; // screen seconds

  function draw(): void {
    const kPx = (2 * Math.PI) / calc.wavelengthPx;
    picture.redraw();
    const points: string[] = [];
    for (let px = X0; px <= X1 + 1e-9; px += 3) {
      points.push(`${px.toFixed(1)},${(GRAPH.yc - calc.amplitudeFraction * GRAPH.amp * Math.sin(kPx * (px - X0) - phase)).toFixed(1)}`);
    }
    curve.setAttribute('points', points.join(' '));
    timeLabel.textContent = `t = ${formatFixed((elapsed / SLOWDOWN) * 1000, 1)} ms`;
  }

  function readout(): Readout {
    const f = (n: number, d = 2): string => formatFixed(n, d);
    return {
      formulaHtml:
        'v = 331,3 · √(1 + t / 273,15),   λ = v / f   (t dalam °C)<br>' +
        `v = 331,3 · √(1 + ${formatNumber(values.temperature, 0)} / 273,15) = <b>${f(calc.speed, 1)}</b> m/s,   λ = ${f(calc.speed, 1)} / ${formatNumber(values.frequency, 0)} = <b>${f(calc.wavelength, 3)}</b> m`,
      items: [
        { label: 'Frekuensi (f)', value: formatNumber(values.frequency, 0), unit: 'Hz' },
        { label: 'Periode (T = 1 / f)', value: f((1 / values.frequency) * 1000, 2), unit: 'ms' },
        { label: 'Suhu udara', value: formatNumber(values.temperature, 0), unit: '°C' },
        { label: 'Cepat rambat bunyi (v)', value: f(calc.speed, 1), unit: 'm/s' },
        { label: 'Panjang gelombang (λ = v / f)', value: f(calc.wavelength, 3), unit: 'm' },
        { label: 'Bilangan gelombang (k = 2π / λ)', value: f(calc.waveNumber), unit: 'rad/m' },
        { label: 'Amplitudo relatif (hanya gambar)', value: formatNumber(values.amplitude, 0), unit: '%' },
      ],
      note: 'Bunyi adalah gelombang longitudinal: lapisan udara bergetar searah dengan rambatan gelombang. Lapisan bertanda kuning hanya bergerak maju mundur di sekitar tempatnya, yang merambat adalah pola rapatan (C, lapisan berdesakan) dan renggangan (R, lapisan merenggang). Frekuensi menentukan tinggi nada, amplitudo menentukan keras bunyi, dan cepat rambat hanya bergantung pada suhu udara (untuk udara kering), bukan pada frekuensi.',
    };
  }

  return {
    update(next: LongitudinalValues) {
      values = next;
      calc = computeLongitudinal(values);
      draw();
      return readout();
    },
    tick(dt: number) {
      phase += calc.angularScreen * dt;
      elapsed += dt;
      draw();
      return readout();
    },
    reset() {
      phase = 0;
      elapsed = 0;
      picture.resetView();
      if (calc) draw();
    },
    destroy() {
      root.remove();
    },
  };
}
