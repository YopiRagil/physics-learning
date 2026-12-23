// Dasar level: a transverse wave travelling to the right on a string. y(x, t) = A sin(2 pi (x / lambda - f t)).
// In 3D a slider on a rod moves the left end of the rope up and down. The bead only moves up and down; the dashed crest lines move at v = lambda f. The clock runs in real time.
import { displacement, waveParameters, waveSpeed, type WaveParameters } from '../../../core/physics/waves';
import { formatFixed, formatNumber } from '../../../core/format';
import { BEHIND, createPicture3d, floor } from '../../../core/picture3d';
import { svgEl } from '../../../core/svg';
import type { Readout, Scene } from '../../../core/types';
import type { Vec3 } from '../../../core/view3d';
import { COLORS, guide, mountSvg, rope } from './view';

const WINDOW_M = 8; // drawn length of the string
const PX_PER_M = 41;
const FLOOR = -82; // px below the rope at rest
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

/** World x of a place on the rope; the middle of the window is x = 0. */
const px = (x: number): number => (x - WINDOW_M / 2) * PX_PER_M;

/** Pure physics for this scene: amplitude m, frequency Hz, wavelength m. */
export function computeTravelling({ amplitude, frequency, wavelength }: TravellingValues): TravellingCalc {
  return { speed: waveSpeed(wavelength, frequency), ...waveParameters(wavelength, frequency) };
}

export function createScene(host: HTMLElement): Scene<TravellingValues> {
  const { root, svg } = mountSvg(host, 'Gelombang berjalan pada tali dengan butiran yang naik turun dan puncak yang bergerak ke kanan');

  const timeLabel = svgEl('text', { class: 'wv-strong', x: 390, y: 18, 'text-anchor': 'end' });
  svg.append(
    svgEl('text', { class: 'wv-muted', x: 10, y: 18 }, 'Gelombang transversal pada tali'),
    timeLabel,
    svgEl('text', { class: 'wv-muted', x: 200, y: 296, 'text-anchor': 'middle' }, 'Titik kuning hanya naik turun. Puncak (garis putus) berjalan.'),
  );

  const picture = createPicture3d(svg, { cx: 206, cy: 142, scale: 1, yaw: 0.16, pitch: 0.3 }, (view) => {
    const [x0, x1] = [px(0), px(WINDOW_M)];
    const top = values.amplitude * AMP_PX_PER_M;
    floor(view, x0 - 8, x1 + 8, FLOOR, 64, COLORS.ground);
    for (let m = 0; m <= WINDOW_M; m += 1) {
      view.line([[px(m), FLOOR, 24], [px(m), FLOOR, 32]], '#e2e8f0', 1.2, { bias: BEHIND / 2 });
      if (m % 2 === 0) view.label([px(m), FLOOR - 6, 32], 'wv-muted', `${m} m`, { dy: 12 });
    }
    const path: Vec3[] = [];
    for (let i = 0; i <= WINDOW_M * 20; i += 1) path.push([px(i / 20), y(i / 20), 0]);
    view.line([[x0, FLOOR, 0], [x1, FLOOR, 0]], '#1e293b', 5, { bias: BEHIND / 2 }); // shadow
    guide(view, [x0, 0, 0], [x1, 0, 0], { bias: -40 });

    // the slider that moves the left end of the rope
    view.cylinder([x0, FLOOR, -9], 3, 150, '#64748b', { bias: -60 });
    view.box([x0, y(0), -4], [14, 12, 14], '#94a3b8', { bias: -20 });
    rope(view, path, COLORS.wave1, 7);

    const beadX = px(BEAD_X);
    guide(view, [beadX, -top, 0], [beadX, top, 0], { bias: -30 });
    view.ball([beadX, y(BEAD_X), 0], 7.5, COLORS.marker, { bias: 40 });

    // Crest positions: sin(k x - omega t) = 1 at x = lambda (1/4 + f t + n). Use the first two inside the window.
    const first = ((((0.25 + values.frequency * t) % 1) + 1) % 1) * values.wavelength;
    const second = first + values.wavelength;
    for (const x of [first, second]) {
      if (x > WINDOW_M) continue;
      guide(view, [px(x), top + 6, 0], [px(x), FLOOR, 0], { bias: -30 });
      view.ball([px(x), top, 0], 4, COLORS.wave1, { bias: 30 });
    }
    if (second <= WINDOW_M) {
      const [xa, xb, level] = [px(first), px(second), FLOOR + 14];
      for (const tip of [xa, xb]) view.arrow([(xa + xb) / 2, level, 0], [tip, level, 0], '#cbd5e1', 2, { bias: 20 });
      view.label([(xa + xb) / 2, level, 0], 'wv-strong', 'λ', { dy: -5 });
    }

    view.line([[x0 - 14, 0, 0], [x0 - 14, top, 0]], COLORS.marker, 2.5);
    view.label([x0 - 14, top / 2, 0], 'wv-strong', 'A', { dx: -9, dy: 4 });
    const arrowLength = Math.min(70, calc.speed * 10);
    view.arrow([px(first), 86, 0], [px(first) + arrowLength, 86, 0], COLORS.marker, 5, { bias: 40 });
    view.label([px(first) + arrowLength, 86, 0], 'wv-strong', 'v', { dx: 10, dy: 4 });
  }, 'wv-halo', { yaw: 0.6, pitch: [0.1, 1] });

  // Both are set by the first update() call, before any draw or readout runs.
  let values!: TravellingValues;
  let calc!: TravellingCalc;
  // t is the "phase time": the wave is A sin(2 pi (x / lambda - f t)). When f changes while running, t is rescaled so the
  // phase 2 pi f t stays the same and the wave does not jump. `elapsed` is the real time shown on screen.
  let t = 0;
  let elapsed = 0;

  /** World height of the rope at x m. */
  const y = (x: number): number => displacement(values, x, t) * AMP_PX_PER_M;

  function draw(): void {
    picture.redraw();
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
      picture.resetView();
      if (calc) draw();
    },
    destroy(): void {
      root.remove();
    },
  };
}
