// Menengah level: a travelling electromagnetic wave in 3D. E lies along y (blue), B along z (orange: toward the viewer when E points
// up) and the wave travels along x, so E, B and the travel direction form a right-handed set; both fields follow the same sine, in phase.
// The picture is schematic: it always shows 2.5 wavelengths and a fixed height, whatever the source or E0 is. Real periods
// (femtoseconds to nanoseconds) cannot be watched, so one oscillation is drawn in ANIMATION_PERIOD seconds; the printed numbers are
// the real ones (core/physics/em.ts). Perpetual loop: the scene never reports done.
import { formatNumber, formatSci } from '../../../core/format';
import { bandAt, intensityFromField, magneticAmplitude, speedFromConstants, visibleColor, wavelength } from '../../../core/physics/em';
import { createPicture3d } from '../../../core/picture3d';
import { svgEl } from '../../../core/svg';
import type { Readout, Scene } from '../../../core/types';
import type { Vec3, View3d } from '../../../core/view3d';
import { COLORS, formatFrequency, formatLength, formatSig, formatTime, joined, mountSvg } from './view';

const ANIMATION_PERIOD = 3; // s of animation per oscillation
const WAVE = { x: -130, length: 300, cycles: 2.5, amplitude: 44 }; // px, x from the middle of the picture
const LAMBDA_PX = WAVE.length / WAVE.cycles;
const AXES_X = -166; // where the E and B arrows start
const STEMS = 26;
const HALF_SAMPLES = 10; // curve samples per half wave

interface Source {
  name: string;
  frequency: number;
}

const SOURCES: Record<string, Source> = {
  fm: { name: 'Radio FM', frequency: 1e8 },
  mikro: { name: 'Oven mikro dan Wi-Fi', frequency: 2.45e9 },
  hijau: { name: 'Cahaya hijau', frequency: 5.6e14 },
};

interface WaveValues {
  source: string;
  e0: number;
}

interface WaveCalc {
  source: Source;
  lambda: number;
  period: number;
  bandName: string;
  color: string | null;
  b0: number;
  intensity: number;
}

function compute({ source, e0 }: WaveValues): WaveCalc {
  const chosen = SOURCES[source];
  const lambda = wavelength(chosen.frequency);
  const band = bandAt(chosen.frequency);
  return {
    source: chosen,
    lambda,
    period: 1 / chosen.frequency,
    bandName: band.name,
    color: band.id === 'visible' ? visibleColor(lambda) : null,
    b0: magneticAmplitude(e0),
    intensity: intensityFromField(e0),
  };
}

export function createScene(host: HTMLElement): Scene<WaveValues> {
  const { root, svg } = mountSvg(host, 'Gelombang elektromagnetik menjalar ke kanan: medan listrik tegak dan medan magnet tegak lurus padanya, keduanya sefase');

  const title = svgEl('text', { class: 'em-strong', x: 20, y: 16 });
  const subtitle = svgEl('text', { class: 'em-muted', x: 20, y: 32 });
  const slowLabel = svgEl('text', { class: 'em-muted', x: 20, y: 284 });

  svg.append(
    title,
    subtitle,
    svgEl('rect', { x: 20, y: 217, width: 9, height: 9, fill: COLORS.blue }),
    svgEl('text', { class: 'em-text', x: 36, y: 226 }, 'E: medan listrik (tegak)'),
    svgEl('rect', { x: 20, y: 231, width: 9, height: 9, fill: COLORS.orange }),
    svgEl('text', { class: 'em-text', x: 36, y: 240 }, 'B: medan magnet, tegak lurus E dan arah jalar'),
    svgEl('text', { class: 'em-text', x: 20, y: 256 }, 'E dan B sefase: saat E ke atas, B mengarah ke depan.'),
    svgEl('text', { class: 'em-muted', x: 20, y: 270 }, 'Skema: selalu 2,5 panjang gelombang, tinggi gambar tidak berskala.'),
    slowLabel,
  );
  const picture = createPicture3d(svg, { cx: 212, cy: 122, scale: 1, yaw: -0.3, pitch: 0.38 }, (view) => drawWave(view), 'em-halo', { yaw: 0.18, pitch: [0.1, 0.5] });

  let values!: WaveValues;
  let calc!: WaveCalc;
  let t = 0;

  function drawWave(view: View3d): void {
    const { x: start, length, amplitude } = WAVE;
    const end = start + length;
    const sine = (x: number) => Math.sin((2 * Math.PI * (x - start)) / LAMBDA_PX - (2 * Math.PI * t) / ANIMATION_PERIOD);
    const electric = (x: number): Vec3 => [x, amplitude * sine(x), 0];
    const magnetic = (x: number): Vec3 => [x, 0, amplitude * sine(x)];

    view.arrow([AXES_X, 0, 0], [end + 12, 0, 0], COLORS.grey, 2);
    view.label([end + 12, -amplitude, 0], 'em-muted', 'arah jalar (laju c)', { dy: 15, anchor: 'end' });
    view.arrow([AXES_X, 0, 0], [AXES_X, amplitude + 10, 0], COLORS.blue, 3);
    view.label([AXES_X, amplitude + 10, 0], 'em-strong', 'E', { dx: 11, dy: 4 });
    view.arrow([AXES_X, 0, 0], [AXES_X, 0, amplitude + 10], COLORS.orange, 3);
    view.label([AXES_X, 0, amplitude + 10], 'em-strong', 'B', { dx: 2, dy: 14 });

    // one sheet between the axis and the curve per half wave, cut where the sine is zero
    const half = LAMBDA_PX / 2;
    const first = start + (((t / ANIMATION_PERIOD) * LAMBDA_PX) % half);
    const cuts = [start, ...Array.from({ length: 6 }, (_, i) => first + i * half).filter((x) => x > start && x < end), end];
    for (let i = 1; i < cuts.length; i += 1) {
      const xs = Array.from({ length: HALF_SAMPLES + 1 }, (_, k) => cuts[i - 1] + ((cuts[i] - cuts[i - 1]) * k) / HALF_SAMPLES);
      for (const [field, color] of [[electric, COLORS.blue], [magnetic, COLORS.orange]] as const) {
        view.face([[cuts[i - 1], 0, 0], ...xs.map(field), [cuts[i], 0, 0]], color, { opacity: 0.2 });
        view.line(xs.map(field), color, 2.5, { bias: 1 });
      }
    }
    for (let i = 0; i < STEMS; i += 1) {
      const x = start + (i * length) / (STEMS - 1);
      view.line([[x, 0, 0], electric(x)], COLORS.blue, 1, { opacity: 0.55 });
      view.line([[x, 0, 0], magnetic(x)], COLORS.orange, 1, { opacity: 0.55 });
    }

    const [y0, y1] = [-amplitude - 14, -amplitude - 22];
    view.line([[start, y0, 0], [start, y1, 0], [start + LAMBDA_PX, y1, 0], [start + LAMBDA_PX, y0, 0]], COLORS.grey, 1);
    view.label([start + LAMBDA_PX, y1, 0], 'em-text', `satu panjang gelombang: λ = ${joined(formatLength(calc.lambda))}`, { dx: 24, dy: 14, anchor: 'end' });
  }

  function describe(): void {
    const f = formatFrequency(calc.source.frequency);
    title.textContent = `Gelombang elektromagnetik: ${calc.source.name}`;
    subtitle.textContent = `f = ${joined(f)}, ${calc.bandName.toLowerCase()}${calc.color ? ` (${calc.color})` : ''}, T = ${joined(formatTime(calc.period))}`;
    slowLabel.textContent = `Waktu diperlambat ${formatSci(ANIMATION_PERIOD * calc.source.frequency, 2)} kali: satu osilasi digambar ${ANIMATION_PERIOD} s.`;
  }

  function readout(): Readout {
    const f = formatFrequency(calc.source.frequency);
    const lambda = formatLength(calc.lambda);
    const period = formatTime(calc.period);
    return {
      formulaHtml:
        'c = λ f = 1 / √(μ<sub>0</sub>ε<sub>0</sub>), B<sub>0</sub> = E<sub>0</sub> / c, I = ½ ε<sub>0</sub> c E<sub>0</sub>²<br>' +
        `λ = <b>${joined(lambda)}</b>, B<sub>0</sub> = <b>${formatSci(calc.b0, 3)}</b> T, I = <b>${formatSig(calc.intensity)}</b> W/m²`,
      items: [
        { label: 'Sumber', value: calc.source.name },
        { label: 'Frekuensi (f)', value: f.value, unit: f.unit },
        { label: 'Panjang gelombang (λ = c / f)', value: lambda.value, unit: lambda.unit },
        { label: 'Periode (T = 1 / f)', value: period.value, unit: period.unit },
        { label: 'Amplitudo medan listrik (E₀)', value: formatNumber(values.e0, 0), unit: 'V/m' },
        { label: 'Amplitudo medan magnet (B₀ = E₀ / c)', value: formatSci(calc.b0, 3), unit: 'T' },
        { label: 'Intensitas rata-rata (I = ½ ε₀ c E₀²)', value: formatSig(calc.intensity), unit: 'W/m²' },
        { label: 'Laju gelombang (c = λ f)', value: formatNumber(calc.lambda * calc.source.frequency, 0), unit: 'm/s' },
        { label: 'Laju dari tetapan (1 / √(μ₀ ε₀))', value: formatNumber(speedFromConstants(), 0), unit: 'm/s' },
      ],
      note:
        'E dan B berosilasi bersama (sefase): keduanya mencapai puncak dan nol di tempat dan saat yang sama, bukan bergantian. Gelombang ini tidak memerlukan medium; ia menjalar di ruang hampa dengan laju c, dan c dapat dihitung dari tetapan listrik dan magnet. Periode sebenarnya terlalu singkat untuk dilihat, jadi gambar diperlambat; semua angka di bawah adalah angka sebenarnya. Gambar skematis: tinggi E dan B tidak mengikuti E₀ dan B₀, dan selalu tampak 2,5 panjang gelombang.',
    };
  }

  return {
    update(next: WaveValues): Readout {
      values = next;
      calc = compute(values);
      t = 0;
      describe();
      picture.redraw();
      return readout();
    },
    tick(dt: number): Readout {
      t = (t + dt) % ANIMATION_PERIOD;
      picture.redraw();
      return readout();
    },
    reset(): void {
      t = 0;
      picture.resetView();
      if (values) picture.redraw();
    },
    destroy(): void {
      root.remove();
    },
  };
}
