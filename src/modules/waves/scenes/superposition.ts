// Menengah level: two waves of the same wavelength (2 m) and frequency (1 Hz) with amplitudes A1 and A2 and a phase
// difference, travelling to the right, and their sum. The sum has amplitude sqrt(A1^2 + A2^2 + 2 A1 A2 cos(phase)).
// y(x, t) is computed for every point from the formulas; the clock runs in real time.
import { displacement, interferenceKind, superposedAmplitude, waveParameters, type WaveParameters, type WaveParams } from '../../../core/physics/waves';
import { formatFixed, formatNumber } from '../../../core/format';
import { svgEl } from '../../../core/svg';
import type { Readout, Scene } from '../../../core/types';
import { COLORS, mountSvg } from './view';

export const WAVELENGTH = 2; // m, fixed
export const FREQUENCY = 1; // Hz, fixed
const WINDOW_M = 8;
const X0 = 40;
const X1 = 380;
const PX_PER_M = (X1 - X0) / WINDOW_M;
const TOP_CY = 80;
const SUM_CY = 205;
const AMP_PX_PER_M = 36;
type InterferenceKind = ReturnType<typeof interferenceKind>;

/** Slider values of this level (keys are the slider ids in the manifest). */
export interface SuperpositionValues {
  a1: number;
  a2: number;
  phase: number;
}

export interface SuperpositionCalc extends WaveParameters {
  radians: number;
  amplitude: number;
  maximum: number;
  minimum: number;
  kind: InterferenceKind;
}

const KIND_TEXT: Record<InterferenceKind, string> = { konstruktif: 'Interferensi konstruktif', destruktif: 'Interferensi destruktif', sebagian: 'Interferensi sebagian' };

const px = (x: number): number => X0 + x * PX_PER_M;

/** Pure physics for this scene: amplitudes in m, phase in degrees. */
export function computeSuperposition({ a1, a2, phase }: SuperpositionValues): SuperpositionCalc {
  const radians = (phase * Math.PI) / 180;
  const amplitude = superposedAmplitude(a1, a2, radians);
  return { radians, amplitude, maximum: a1 + a2, minimum: Math.abs(a1 - a2), kind: interferenceKind(radians), ...waveParameters(WAVELENGTH, FREQUENCY) };
}

export function createScene(host: HTMLElement): Scene<SuperpositionValues> {
  const { root, svg } = mountSvg(host, 'Dua gelombang berjalan dan jumlahnya, dengan amplitudo hasil bergantung pada beda fase');

  const line = (stroke: string, width: number): SVGPolylineElement => svgEl('polyline', { fill: 'none', stroke, 'stroke-width': width, 'stroke-linejoin': 'round' });
  const wave1 = line(COLORS.wave1, 2);
  const wave2 = line(COLORS.wave2, 2);
  const sum = line(COLORS.sum, 3);
  const envelopeUp = svgEl('line', { class: 'wv-dim', x1: X0, x2: X1 });
  const envelopeDown = svgEl('line', { class: 'wv-dim', x1: X0, x2: X1 });
  const kindLabel = svgEl('text', { class: 'wv-strong', x: 390, y: 18, 'text-anchor': 'end' });
  const amplitudeLabel = svgEl('text', { class: 'wv-muted', x: X1 - 4, 'text-anchor': 'end' });

  svg.append(
    kindLabel,
    svgEl('line', { class: 'wv-axis', x1: X0, y1: TOP_CY, x2: X1, y2: TOP_CY }),
    svgEl('line', { class: 'wv-axis', x1: X0, y1: SUM_CY, x2: X1, y2: SUM_CY }),
    envelopeUp,
    envelopeDown,
    wave1,
    wave2,
    sum,
    amplitudeLabel,
    svgEl('rect', { x: 10, y: 10, width: 9, height: 9, fill: COLORS.wave1 }),
    svgEl('text', { class: 'wv-muted', x: 23, y: 18 }, 'Gelombang 1'),
    svgEl('rect', { x: 92, y: 10, width: 9, height: 9, fill: COLORS.wave2 }),
    svgEl('text', { class: 'wv-muted', x: 105, y: 18 }, 'Gelombang 2'),
    svgEl('text', { class: 'wv-strong', x: 10, y: 128 }, 'Jumlah kedua gelombang'),
    svgEl('text', { class: 'wv-muted', x: 200, y: 297, 'text-anchor': 'middle' }, 'Panjang gelombang 2 m dan frekuensi 1 Hz untuk keduanya.'),
  );

  // Both are set by the first update() call, before any draw or readout runs.
  let values!: SuperpositionValues;
  let calc!: SuperpositionCalc;
  let t = 0;

  function draw(): void {
    const waveOne: WaveParams = { amplitude: values.a1, wavelength: WAVELENGTH, frequency: FREQUENCY, phase: 0 };
    const waveTwo: WaveParams = { amplitude: values.a2, wavelength: WAVELENGTH, frequency: FREQUENCY, phase: calc.radians };
    const p1: string[] = [];
    const p2: string[] = [];
    const ps: string[] = [];
    for (let x = 0; x <= WINDOW_M + 1e-9; x += 0.05) {
      const y1 = displacement(waveOne, x, t);
      const y2 = displacement(waveTwo, x, t);
      p1.push(`${px(x).toFixed(1)},${(TOP_CY - y1 * AMP_PX_PER_M).toFixed(1)}`);
      p2.push(`${px(x).toFixed(1)},${(TOP_CY - y2 * AMP_PX_PER_M).toFixed(1)}`);
      ps.push(`${px(x).toFixed(1)},${(SUM_CY - (y1 + y2) * AMP_PX_PER_M).toFixed(1)}`);
    }
    wave1.setAttribute('points', p1.join(' '));
    wave2.setAttribute('points', p2.join(' '));
    sum.setAttribute('points', ps.join(' '));
    const top = SUM_CY - calc.amplitude * AMP_PX_PER_M;
    const bottom = SUM_CY + calc.amplitude * AMP_PX_PER_M;
    envelopeUp.setAttribute('y1', String(top));
    envelopeUp.setAttribute('y2', String(top));
    envelopeDown.setAttribute('y1', String(bottom));
    envelopeDown.setAttribute('y2', String(bottom));
    amplitudeLabel.setAttribute('y', String(top - 5));
    amplitudeLabel.textContent = `A = ${formatFixed(calc.amplitude, 2)} m`;
    kindLabel.textContent = KIND_TEXT[calc.kind];
  }

  function readout(): Readout {
    const f = (n: number): string => formatFixed(n, 2);
    const caution = calc.kind === 'destruktif' && values.a1 === values.a2 ? 'Amplitudo sama dan beda fase 180°: kedua gelombang saling meniadakan, jumlahnya nol di mana-mana.' : '';
    return {
      formulaHtml:
        'A = √(A<sub>1</sub>² + A<sub>2</sub>² + 2 A<sub>1</sub> A<sub>2</sub> cos φ)<br>' +
        `A = √(${f(values.a1)}² + ${f(values.a2)}² + 2 · ${f(values.a1)} · ${f(values.a2)} · cos ${formatNumber(values.phase, 0)}°) = <b>${f(calc.amplitude)}</b> m`,
      items: [
        { label: 'Amplitudo gelombang 1 (A₁)', value: f(values.a1), unit: 'm' },
        { label: 'Amplitudo gelombang 2 (A₂)', value: f(values.a2), unit: 'm' },
        { label: 'Beda fase (φ)', value: formatNumber(values.phase, 0), unit: '°' },
        { label: 'Amplitudo jumlah (A)', value: f(calc.amplitude), unit: 'm' },
        { label: 'Amplitudo terbesar yang mungkin (A₁ + A₂)', value: f(calc.maximum), unit: 'm' },
        { label: 'Amplitudo terkecil yang mungkin (|A₁ − A₂|)', value: f(calc.minimum), unit: 'm' },
        { label: 'Intensitas relatif (A² dibanding A₁² + A₂²)', value: f((calc.amplitude ** 2) / (values.a1 ** 2 + values.a2 ** 2)), unit: '×' },
      ],
      note: [
        `${KIND_TEXT[calc.kind]}.`,
        caution,
        'Simpangan jumlah adalah penjumlahan simpangan kedua gelombang di tiap titik (prinsip superposisi). Dua gelombang searah yang saling menumpuk dijumlahkan terus di setiap titik; gelombang yang berpapasan akan melanjutkan perjalanan seperti semula setelah bertemu. Tekan Mulai untuk menjalankan.',
      ].filter(Boolean).join(' '),
    };
  }

  return {
    update(next: SuperpositionValues): Readout {
      values = next;
      calc = computeSuperposition(values);
      draw();
      return readout();
    },
    tick(dt: number): Readout {
      t += dt;
      draw();
      return readout();
    },
    reset(): void {
      t = 0;
      if (calc) draw();
    },
    destroy(): void {
      root.remove();
    },
  };
}
