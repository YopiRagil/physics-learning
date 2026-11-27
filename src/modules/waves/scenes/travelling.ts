// Dasar level: a transverse wave travelling to the right on a string. y(x, t) = A sin(2 pi (x / lambda - f t)).
// The bead only moves up and down; the dashed crest lines move at v = lambda f. The clock runs in real time.
import { displacement, waveParameters, waveSpeed, type WaveParameters } from '../../../core/physics/waves';
import { formatFixed, formatNumber } from '../../../core/format';
import { arrowPoints, svgEl } from '../../../core/svg';
import type { Readout, Scene } from '../../../core/types';
import { COLORS, mountSvg } from './view';

const WINDOW_M = 8; // drawn length of the string
const X0 = 40;
const X1 = 380;
const PX_PER_M = (X1 - X0) / WINDOW_M;
const CY = 150;
const AMP_PX_PER_M = 55;
const BEAD_X = 3; // m

/** Slider values of this level (keys are the slider ids in the manifest). */
export interface TravellingValues {
  amplitude: number;
  frequency: number;
  wavelength: number;
}

export interface TravellingCalc extends WaveParameters {
  speed: number;
}

const px = (x: number): number => X0 + x * PX_PER_M;

/** Pure physics for this scene: amplitude m, frequency Hz, wavelength m. */
export function computeTravelling({ amplitude, frequency, wavelength }: TravellingValues): TravellingCalc {
  return { speed: waveSpeed(wavelength, frequency), ...waveParameters(wavelength, frequency) };
}

export function createScene(host: HTMLElement): Scene<TravellingValues> {
  const { root, svg } = mountSvg(host, 'Gelombang berjalan pada tali dengan butiran yang naik turun dan puncak yang bergerak ke kanan');

  const wave = svgEl('polyline', { fill: 'none', stroke: COLORS.wave1, 'stroke-width': 2.5, 'stroke-linejoin': 'round' });
  const bead = svgEl('circle', { r: 6, fill: COLORS.marker, stroke: '#78350f', 'stroke-width': 1.5 });
  const crests = [0, 1].map(() => svgEl('line', { class: 'wv-dim' }));
  const crestDots = [0, 1].map(() => svgEl('circle', { r: 3.5, fill: COLORS.wave1 }));
  const lambdaArrow = svgEl('polygon', { fill: 'var(--c-stage-muted)' });
  const lambdaArrowBack = svgEl('polygon', { fill: 'var(--c-stage-muted)' });
  const lambdaLabel = svgEl('text', { class: 'wv-strong', 'text-anchor': 'middle' }, 'λ');
  const amplitudeBracket = svgEl('line', { stroke: COLORS.marker, 'stroke-width': 2 });
  const amplitudeLabel = svgEl('text', { class: 'wv-strong', x: 20, 'text-anchor': 'middle' }, 'A');
  const speedArrow = svgEl('polygon', { fill: COLORS.marker });
  const speedLabel = svgEl('text', { class: 'wv-strong' }, 'v');
  const timeLabel = svgEl('text', { class: 'wv-strong', x: 390, y: 18, 'text-anchor': 'end' });

  svg.append(
    svgEl('text', { class: 'wv-muted', x: 10, y: 18 }, 'Gelombang transversal pada tali'),
    timeLabel,
    svgEl('line', { class: 'wv-axis', x1: X0, y1: CY, x2: X1, y2: CY }),
    ...[0, 2, 4, 6, 8].flatMap((m) => [
      svgEl('line', { class: 'wv-tick', x1: px(m), y1: CY + 84, x2: px(m), y2: CY + 90 }),
      svgEl('text', { class: 'wv-muted', x: px(m), y: CY + 103, 'text-anchor': 'middle' }, `${m} m`),
    ]),
    svgEl('line', { class: 'wv-axis', x1: X0, y1: CY + 84, x2: X1, y2: CY + 84 }),
    amplitudeBracket,
    amplitudeLabel,
    ...crests,
    wave,
    ...crestDots,
    lambdaArrow,
    lambdaArrowBack,
    lambdaLabel,
    speedArrow,
    speedLabel,
    bead,
    svgEl('text', { class: 'wv-muted', x: 200, y: 296, 'text-anchor': 'middle' }, 'Titik kuning hanya naik turun. Puncak (garis putus) berjalan.'),
  );

  // Both are set by the first update() call, before any draw or readout runs.
  let values!: TravellingValues;
  let calc!: TravellingCalc;
  // t is the "phase time": the wave is A sin(2 pi (x / lambda - f t)). When f changes while running, t is rescaled so the
  // phase 2 pi f t stays the same and the wave does not jump. `elapsed` is the real time shown on screen.
  let t = 0;
  let elapsed = 0;

  const y = (x: number): number => CY - displacement(values, x, t) * AMP_PX_PER_M;

  function draw(): void {
    const points: string[] = [];
    for (let x = 0; x <= WINDOW_M + 1e-9; x += 0.05) points.push(`${px(x).toFixed(1)},${y(x).toFixed(1)}`);
    wave.setAttribute('points', points.join(' '));
    bead.setAttribute('cx', String(px(BEAD_X)));
    bead.setAttribute('cy', y(BEAD_X).toFixed(1));

    // Crest positions: sin(k x - omega t) = 1 at x = lambda (1/4 + f t + n). Use the first two inside the window.
    const first = (((0.25 + values.frequency * t) % 1) + 1) % 1 * values.wavelength;
    const top = CY - values.amplitude * AMP_PX_PER_M;
    crests.forEach((line, i) => {
      const x = first + i * values.wavelength;
      const inside = x <= WINDOW_M;
      line.style.display = inside ? '' : 'none';
      crestDots[i].style.display = inside ? '' : 'none';
      line.setAttribute('x1', String(px(x)));
      line.setAttribute('x2', String(px(x)));
      line.setAttribute('y1', String(top - 6));
      line.setAttribute('y2', String(CY + 84));
      crestDots[i].setAttribute('cx', String(px(x)));
      crestDots[i].setAttribute('cy', String(top));
    });
    const secondInside = first + values.wavelength <= WINDOW_M;
    const arrowY = CY + 66;
    const xa = px(first);
    const xb = px(first + values.wavelength);
    lambdaArrow.setAttribute('points', secondInside ? arrowPoints(xa + 2, arrowY, xb, arrowY, 2) : '');
    lambdaArrowBack.setAttribute('points', secondInside ? arrowPoints(xb - 2, arrowY, xa, arrowY, 2) : '');
    lambdaLabel.style.display = secondInside ? '' : 'none';
    lambdaLabel.setAttribute('x', String((xa + xb) / 2));
    lambdaLabel.setAttribute('y', String(arrowY + 14));

    amplitudeBracket.setAttribute('x1', '28');
    amplitudeBracket.setAttribute('x2', '28');
    amplitudeBracket.setAttribute('y1', String(CY));
    amplitudeBracket.setAttribute('y2', String(top));
    amplitudeLabel.setAttribute('x', '16');
    amplitudeLabel.setAttribute('y', String((CY + top) / 2 + 4));

    const arrowLength = Math.min(70, calc.speed * 10);
    speedArrow.setAttribute('points', arrowPoints(px(first), 44, px(first) + arrowLength, 44, 5));
    speedLabel.setAttribute('x', String(px(first) + arrowLength + 8));
    speedLabel.setAttribute('y', '48');
    timeLabel.textContent = `t = ${formatFixed(elapsed, 2)} s`;
  }

  function readout(): Readout {
    const f = (n: number, d = 2): string => formatFixed(n, d);
    return {
      formulaHtml:
        'v = λ · f<br>' +
        `${formatNumber(values.wavelength, 1)} m · ${formatNumber(values.frequency, 1)} Hz = <b>${f(calc.speed)}</b> m/s`,
      items: [
        { label: 'Amplitudo (A)', value: formatNumber(values.amplitude, 1), unit: 'm' },
        { label: 'Panjang gelombang (λ)', value: formatNumber(values.wavelength, 1), unit: 'm' },
        { label: 'Frekuensi (f)', value: formatNumber(values.frequency, 1), unit: 'Hz' },
        { label: 'Periode (T = 1 / f)', value: f(calc.period), unit: 's' },
        { label: 'Cepat rambat (v = λ f)', value: f(calc.speed), unit: 'm/s' },
        { label: 'Bilangan gelombang (k = 2π / λ)', value: f(calc.waveNumber), unit: 'rad/m' },
        { label: 'Frekuensi sudut (ω = 2π f)', value: f(calc.angularFrequency), unit: 'rad/s' },
      ],
      note: elapsed === 0
        ? 'Tekan Mulai untuk menjalankan gelombang. Perhatikan butiran kuning: ia hanya bergerak naik turun di tempatnya, sedangkan puncak gelombang berjalan ke kanan. Gelombang memindahkan energi, bukan materi.'
        : 'Dalam satu periode, puncak berjalan sejauh satu panjang gelombang, jadi v = λ / T = λ f. Garis putus mengikuti puncak, dan panah kuning menunjukkan kecepatannya.',
    };
  }

  return {
    update(next: TravellingValues): Readout {
      if (values && next.frequency !== values.frequency) t = (t * values.frequency) / next.frequency;
      values = next;
      calc = computeTravelling(values);
      draw();
      return readout();
    },
    tick(dt: number): Readout {
      t += dt;
      elapsed += dt;
      draw();
      return readout();
    },
    reset(): void {
      t = 0;
      elapsed = 0;
      if (calc) draw();
    },
    destroy(): void {
      root.remove();
    },
  };
}
