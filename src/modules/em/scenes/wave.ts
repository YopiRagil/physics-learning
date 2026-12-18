// Menengah level: a travelling electromagnetic wave. E is drawn vertically (blue) and B perpendicular to both E and the travel
// direction (orange, an oblique projection: it points out of the screen, toward the viewer, when E points up); both follow the same sine, so they are in phase.
// The picture is schematic: it always shows 2.5 wavelengths and a fixed height, whatever the source or E0 is. Real periods
// (femtoseconds to nanoseconds) cannot be watched, so one oscillation is drawn in ANIMATION_PERIOD seconds; the printed numbers are
// the real ones (core/physics/em.ts). Perpetual loop: the scene never reports done.
import { formatNumber, formatSci } from '../../../core/format';
import { bandAt, intensityFromField, magneticAmplitude, speedFromConstants, visibleColor, wavelength } from '../../../core/physics/em';
import { arrowPoints, svgEl } from '../../../core/svg';
import type { Readout, Scene } from '../../../core/types';
import { COLORS, formatFrequency, formatLength, formatSig, formatTime, joined, mountSvg } from './view';

const ANIMATION_PERIOD = 3; // s of animation per oscillation
const WAVE = { x: 80, length: 305, cycles: 2.5, y: 120, amplitude: 50 };
const LAMBDA_PX = WAVE.length / WAVE.cycles;
const B_DIRECTION = { dx: -18, dy: 24 }; // screen displacement of B for a unit sine (out of the screen)
const STEMS = 29;
const CURVE_STEP = 3; // px between curve samples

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

  const polygon = (points: string, color: string): SVGPolygonElement => svgEl('polygon', { points, fill: color });
  const yTop = WAVE.y - WAVE.amplitude - 12;
  const stems = svgEl('g');
  const eStems: SVGLineElement[] = [];
  const bStems: SVGLineElement[] = [];
  for (let i = 0; i < STEMS; i += 1) {
    eStems.push(svgEl('line', { stroke: COLORS.blue, 'stroke-width': 1, 'stroke-opacity': 0.45 }));
    bStems.push(svgEl('line', { stroke: COLORS.orange, 'stroke-width': 1, 'stroke-opacity': 0.45 }));
  }
  stems.append(...eStems, ...bStems);
  const eCurve = svgEl('polyline', { fill: 'none', stroke: COLORS.blue, 'stroke-width': 2.5, 'stroke-linejoin': 'round' });
  const bCurve = svgEl('polyline', { fill: 'none', stroke: COLORS.orange, 'stroke-width': 2.5, 'stroke-linejoin': 'round' });

  const title = svgEl('text', { class: 'em-strong', x: 20, y: 16 });
  const subtitle = svgEl('text', { class: 'em-muted', x: 20, y: 32 });
  const lambdaLabel = svgEl('text', { class: 'em-text', x: WAVE.x + LAMBDA_PX / 2, y: 206, 'text-anchor': 'middle' });
  const slowLabel = svgEl('text', { class: 'em-muted', x: 20, y: 284 });

  const bracketY = 190;
  svg.append(
    title,
    subtitle,
    polygon(arrowPoints(48, WAVE.y, 392, WAVE.y, 2), COLORS.grey),
    svgEl('text', { class: 'em-muted', x: 392, y: 188, 'text-anchor': 'end' }, 'arah jalar (laju c)'),
    polygon(arrowPoints(48, WAVE.y, 48, yTop, 2), COLORS.blue),
    svgEl('text', { class: 'em-strong', x: 54, y: yTop + 4 }, 'E'),
    polygon(arrowPoints(48, WAVE.y, 48 + B_DIRECTION.dx * 1.2, WAVE.y + B_DIRECTION.dy * 1.2, 2), COLORS.orange),
    svgEl('text', { class: 'em-strong', x: 14, y: WAVE.y + 40 }, 'B'),
    stems,
    eCurve,
    bCurve,
    svgEl('line', { class: 'em-axis', x1: WAVE.x, y1: bracketY, x2: WAVE.x + LAMBDA_PX, y2: bracketY }),
    svgEl('line', { class: 'em-axis', x1: WAVE.x, y1: bracketY - 5, x2: WAVE.x, y2: bracketY + 5 }),
    svgEl('line', { class: 'em-axis', x1: WAVE.x + LAMBDA_PX, y1: bracketY - 5, x2: WAVE.x + LAMBDA_PX, y2: bracketY + 5 }),
    lambdaLabel,
    svgEl('rect', { x: 20, y: 217, width: 9, height: 9, fill: COLORS.blue }),
    svgEl('text', { class: 'em-text', x: 36, y: 226 }, 'E: medan listrik (tegak)'),
    svgEl('rect', { x: 20, y: 231, width: 9, height: 9, fill: COLORS.orange }),
    svgEl('text', { class: 'em-text', x: 36, y: 240 }, 'B: medan magnet, tegak lurus E dan arah jalar'),
    svgEl('text', { class: 'em-text', x: 20, y: 256 }, 'E dan B sefase; B keluar layar (digambar miring ke kiri bawah).'),
    svgEl('text', { class: 'em-muted', x: 20, y: 270 }, 'Skema: selalu 2,5 panjang gelombang, tinggi gambar tidak berskala.'),
    slowLabel,
  );

  let values!: WaveValues;
  let calc!: WaveCalc;
  let t = 0;

  function draw(): void {
    const phaseOf = (px: number): number => (2 * Math.PI * (px - WAVE.x)) / LAMBDA_PX - (2 * Math.PI * t) / ANIMATION_PERIOD;
    const ePoints: string[] = [];
    const bPoints: string[] = [];
    for (let px = 0; px <= WAVE.length + 0.001; px += CURVE_STEP) {
      const s = Math.sin(phaseOf(WAVE.x + px));
      ePoints.push(`${(WAVE.x + px).toFixed(1)},${(WAVE.y - WAVE.amplitude * s).toFixed(1)}`);
      bPoints.push(`${(WAVE.x + px + B_DIRECTION.dx * s).toFixed(1)},${(WAVE.y + B_DIRECTION.dy * s).toFixed(1)}`);
    }
    eCurve.setAttribute('points', ePoints.join(' '));
    bCurve.setAttribute('points', bPoints.join(' '));
    for (let i = 0; i < STEMS; i += 1) {
      const x = WAVE.x + (i * WAVE.length) / (STEMS - 1);
      const s = Math.sin(phaseOf(x));
      eStems[i].setAttribute('x1', x.toFixed(1));
      eStems[i].setAttribute('x2', x.toFixed(1));
      eStems[i].setAttribute('y1', String(WAVE.y));
      eStems[i].setAttribute('y2', (WAVE.y - WAVE.amplitude * s).toFixed(1));
      bStems[i].setAttribute('x1', x.toFixed(1));
      bStems[i].setAttribute('y1', String(WAVE.y));
      bStems[i].setAttribute('x2', (x + B_DIRECTION.dx * s).toFixed(1));
      bStems[i].setAttribute('y2', (WAVE.y + B_DIRECTION.dy * s).toFixed(1));
    }
  }

  function describe(): void {
    const f = formatFrequency(calc.source.frequency);
    title.textContent = `Gelombang elektromagnetik: ${calc.source.name}`;
    subtitle.textContent = `f = ${joined(f)}, ${calc.bandName.toLowerCase()}${calc.color ? ` (${calc.color})` : ''}, T = ${joined(formatTime(calc.period))}`;
    lambdaLabel.textContent = `satu panjang gelombang: λ = ${joined(formatLength(calc.lambda))}`;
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
      draw();
      return readout();
    },
    tick(dt: number): Readout {
      t = (t + dt) % ANIMATION_PERIOD;
      draw();
      return readout();
    },
    reset(): void {
      t = 0;
      if (values) draw();
    },
    destroy(): void {
      root.remove();
    },
  };
}
