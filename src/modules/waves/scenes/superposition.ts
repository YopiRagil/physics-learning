// Menengah level: two waves of the same wavelength (2 m) and frequency (1 Hz) with amplitudes A1 and A2 and a phase
// difference, travelling to the right, and their sum. The sum has amplitude sqrt(A1^2 + A2^2 + 2 A1 A2 cos(phase)).
// In 3D the two waves are ribbons one behind the other and the sum is a wider ribbon below them.
// y(x, t) is computed for every point from the formulas; the clock runs in real time.
import { displacement, interferenceKind, superposedAmplitude, waveParameters, type WaveParameters, type WaveParams } from '../../../core/physics/waves';
import { formatFixed, formatNumber } from '../../../core/format';
import { createPicture3d } from '../../../core/picture3d';
import { svgEl } from '../../../core/svg';
import type { Readout, Scene } from '../../../core/types';
import { COLORS, guide, mountSvg, ribbon } from './view';

export const WAVELENGTH = 2; // m, fixed
export const FREQUENCY = 1; // Hz, fixed
const WINDOW_M = 8;
const PX_PER_M = 41;
const STEP_M = 0.2; // length of one ribbon piece
/** World heights of the two rest lines; the middle of the stage is y = 0. */
const TOP_Y = 66;
const SUM_Y = -58;
const LANE = 17; // px, distance of waves 1 and 2 from the middle plane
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

const px = (x: number): number => (x - WINDOW_M / 2) * PX_PER_M;

/** Pure physics for this scene: amplitudes in m, phase in degrees. */
export function computeSuperposition({ a1, a2, phase }: SuperpositionValues): SuperpositionCalc {
  const radians = (phase * Math.PI) / 180;
  const amplitude = superposedAmplitude(a1, a2, radians);
  return { radians, amplitude, maximum: a1 + a2, minimum: Math.abs(a1 - a2), kind: interferenceKind(radians), ...waveParameters(WAVELENGTH, FREQUENCY) };
}

export function createScene(host: HTMLElement): Scene<SuperpositionValues> {
  const { root, svg } = mountSvg(host, 'Dua gelombang berjalan dan jumlahnya, dengan amplitudo hasil bergantung pada beda fase');

  const kindLabel = svgEl('text', { class: 'wv-strong', x: 390, y: 18, 'text-anchor': 'end' });
  svg.append(
    kindLabel,
    svgEl('rect', { x: 10, y: 10, width: 9, height: 9, fill: COLORS.wave1 }),
    svgEl('text', { class: 'wv-muted', x: 23, y: 18 }, 'Gelombang 1'),
    svgEl('rect', { x: 92, y: 10, width: 9, height: 9, fill: COLORS.wave2 }),
    svgEl('text', { class: 'wv-muted', x: 105, y: 18 }, 'Gelombang 2'),
    svgEl('rect', { x: 174, y: 10, width: 9, height: 9, fill: COLORS.sum }),
    svgEl('text', { class: 'wv-muted', x: 187, y: 18 }, 'Jumlahnya'),
    svgEl('text', { class: 'wv-muted', x: 200, y: 297, 'text-anchor': 'middle' }, 'Panjang gelombang 2 m dan frekuensi 1 Hz untuk keduanya.'),
  );

  const picture = createPicture3d(svg, { cx: 200, cy: 146, scale: 1, yaw: 0.12, pitch: 0.3 }, (view) => {
    const waveOne: WaveParams = { amplitude: values.a1, wavelength: WAVELENGTH, frequency: FREQUENCY, phase: 0 };
    const waveTwo: WaveParams = { amplitude: values.a2, wavelength: WAVELENGTH, frequency: FREQUENCY, phase: calc.radians };
    const [one, two, sum]: [number, number][][] = [[], [], []];
    for (let i = 0; i <= WINDOW_M / STEP_M; i += 1) {
      const x = i * STEP_M;
      const y1 = displacement(waveOne, x, t);
      const y2 = displacement(waveTwo, x, t);
      one.push([px(x), TOP_Y + y1 * AMP_PX_PER_M]);
      two.push([px(x), TOP_Y + y2 * AMP_PX_PER_M]);
      sum.push([px(x), SUM_Y + (y1 + y2) * AMP_PX_PER_M]);
    }
    const [x0, x1] = [px(0), px(WINDOW_M)];
    ribbon(view, one, -LANE, 16, COLORS.wave1, -40);
    ribbon(view, two, LANE, 16, COLORS.wave2);
    ribbon(view, sum, 0, 44, COLORS.sum);
    for (const z of [-LANE, LANE]) view.line([[x0, TOP_Y, z], [x1, TOP_Y, z]], '#64748b', 1, { bias: -60 });
    view.line([[x0, SUM_Y, 22], [x1, SUM_Y, 22]], '#64748b', 1);
    const reach = calc.amplitude * AMP_PX_PER_M;
    for (const side of [-1, 1]) guide(view, [x0, SUM_Y + side * reach, 22], [x1, SUM_Y + side * reach, 22], { bias: 60 });
    view.label([x1, SUM_Y + reach, 22], 'wv-strong', `A = ${formatFixed(calc.amplitude, 2)} m`, { dy: -7, anchor: 'end' });
  }, 'wv-halo', { yaw: 0.45, pitch: [0.1, 0.6] });

  // Both are set by the first update() call, before any draw or readout runs.
  let values!: SuperpositionValues;
  let calc!: SuperpositionCalc;
  let t = 0;

  function draw(): void {
    picture.redraw();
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
      picture.resetView();
      if (calc) draw();
    },
    destroy(): void {
      root.remove();
    },
  };
}
