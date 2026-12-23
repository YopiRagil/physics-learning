// Menengah level: a standing wave on a string fixed at both ends. y(x, t) = A sin(n pi x / L) cos(omega t) with
// f_n = n v / (2 L) and v = sqrt(F / mu). The string has n + 1 nodes (the ends included) and n antinodes. The motion is slowed by
// a fixed factor and the amplitude is drawn far larger than it really is.
import { stringHarmonic, stringWaveSpeed } from '../../../core/physics/sound';
import type { StringHarmonic } from '../../../core/physics/sound';
import { formatFixed, formatNumber } from '../../../core/format';
import { arc, BEHIND, createPicture3d, floor } from '../../../core/picture3d';
import { svgEl } from '../../../core/svg';
import type { Readout, Scene } from '../../../core/types';
import type { Vec3 } from '../../../core/view3d';
import { COLORS, measure, mountSvg } from './view';

const HALF = 156; // px, half of the drawn length
const BOARD = -64; // px, top of the sound box below the string
const AMP = 50; // px at an antinode
const SLOWDOWN = 500; // screen seconds per real second
const SAMPLES = 160;

export interface StringValues {
  length: number;
  tension: number;
  density: number;
  harmonic: number;
}

export type StringResult = StringHarmonic & { speed: number; fundamental: number; angularScreen: number };

/** Pure physics for this scene: length in m, tension in N, density in g/m, harmonic n. */
export function computeString({ length, tension, density, harmonic }: StringValues): StringResult {
  const speed = stringWaveSpeed(tension, density * 1e-3);
  const mode = stringHarmonic({ length, speed, n: harmonic });
  const fundamental = stringHarmonic({ length, speed, n: 1 }).frequency;
  return { speed, ...mode, fundamental, angularScreen: (2 * Math.PI * mode.frequency) / SLOWDOWN };
}

export function createScene(host: HTMLElement): Scene<StringValues> {
  const { root, svg } = mountSvg(host, 'Gelombang berdiri pada dawai yang kedua ujungnya terikat, dengan simpul dan perut');

  const timeLabel = svgEl('text', { class: 'sd-strong', x: 390, y: 18, 'text-anchor': 'end' });
  const slowLabel = svgEl('text', { class: 'sd-muted', x: 390, y: 33, 'text-anchor': 'end' }, `waktu sebenarnya t, gerak diperlambat ${SLOWDOWN} kali`);

  svg.append(
    svgEl('text', { class: 'sd-muted', x: 10, y: 18 }, 'Dawai terikat di kedua ujung'),
    timeLabel,
    slowLabel,
    svgEl('circle', { cx: 16, cy: 276, r: 4.5, fill: COLORS.node }),
    svgEl('text', { class: 'sd-muted', x: 26, y: 280 }, 'simpul (tidak bergerak)'),
    svgEl('circle', { cx: 160, cy: 276, r: 4.5, fill: 'none', stroke: COLORS.antinode, 'stroke-width': 2 }),
    svgEl('text', { class: 'sd-muted', x: 170, y: 280 }, 'perut (simpangan terbesar)'),
    svgEl('text', { class: 'sd-muted', x: 390, y: 294, 'text-anchor': 'end' }, 'simpangan digambar jauh lebih besar dari aslinya'),
  );

  const picture = createPicture3d(svg, { cx: 200, cy: 113, scale: 1, yaw: 0.14, pitch: 0.26 }, (view) => {
    const n = values.harmonic;
    const shape = (s: number): number => AMP * Math.sin(n * Math.PI * s);
    const string = (scale: number): Vec3[] => Array.from({ length: SAMPLES + 1 }, (_, i): Vec3 => [xOf(i / SAMPLES), scale * shape(i / SAMPLES), 0]);
    floor(view, -HALF - 14, HALF + 14, BOARD, 64, '#92400e', 0, 16);
    for (const side of [-1, 1]) view.box([side * (HALF + 5), (12 + BOARD) / 2, 0], [10, 12 - BOARD, 30], '#64748b', { bias: -60 });
    view.line([[-HALF, 0, 0], [HALF, 0, 0]], '#64748b', 1, { bias: -50 });
    for (const side of [-1, 1]) view.line(string(side), '#94a3b8', 1, { dash: '3 3', bias: -40 });
    view.line([[-HALF, BOARD, 0], [HALF, BOARD, 0]], '#451a03', 3, { bias: BEHIND / 2 }); // shadow
    const now = string(Math.cos(phase));
    view.line(now, '#0c4a6e', 4.5);
    view.line(now, COLORS.string, 3, { bias: 0.1 });
    view.line(now.map(([x, y, z]): Vec3 => [x, y + 0.8, z]), '#ffffff', 0.8, { bias: 0.2, opacity: 0.7 });
    for (let j = 0; j <= n; j += 1) view.ball([xOf(j / n), 0, 0], 4.5, COLORS.node, { bias: 40 });
    for (let j = 0; j < n; j += 1) view.line(arc([xOf((j + 0.5) / n), j % 2 === 0 ? AMP : -AMP, 0], 4.5), COLORS.antinode, 2, { bias: 40 });
    const front = 36;
    measure(view, -HALF, HALF, BOARD - 24, front, '#94a3b8', '3 3');
    view.label([0, BOARD - 24, front], 'sd-strong', `L = ${formatFixed(values.length, 2)} m`, { dy: 4 });
    measure(view, -HALF, xOf(1 / n), BOARD - 42, front);
    view.label([-HALF, BOARD - 42, front], 'sd-strong', `λ/2 = ${formatFixed(calc.wavelength / 2, 3)} m`, { dy: 19, anchor: 'start' });
  }, 'sd-halo', { yaw: 0.22, pitch: [0.1, 0.36] });

  // Assigned by the first update(), before anything is drawn.
  let values!: StringValues;
  let calc!: StringResult;
  let phase = 0;
  let elapsed = 0;

  /** World x of the part s (0..1) of the string. */
  const xOf = (s: number): number => HALF * (2 * s - 1);

  function draw(): void {
    picture.redraw();
    timeLabel.textContent = `t = ${formatFixed((elapsed / SLOWDOWN) * 1000, 2)} ms`;
  }

  function readout(): Readout {
    const f = (v: number, d = 2): string => formatFixed(v, d);
    const series = [1, 2, 3, 4, 5, 6].map((k) => formatNumber(calc.fundamental * k, 0)).join('; ');
    return {
      formulaHtml:
        'v = √(F / μ),   f<sub>n</sub> = n v / (2 L)<br>' +
        `v = √(${formatNumber(values.tension, 0)} / ${f(values.density * 1e-3, 4)}) = <b>${f(calc.speed, 1)}</b> m/s,   f<sub>${values.harmonic}</sub> = ${values.harmonic} · ${f(calc.speed, 1)} / (2 · ${f(values.length, 2)}) = <b>${f(calc.frequency, 1)}</b> Hz`,
      items: [
        { label: 'Panjang dawai (L)', value: f(values.length), unit: 'm' },
        { label: 'Tegangan (F)', value: formatNumber(values.tension, 0), unit: 'N' },
        { label: 'Massa per panjang (μ)', value: f(values.density, 1), unit: 'g/m' },
        { label: 'Cepat rambat gelombang (v = √(F / μ))', value: f(calc.speed, 1), unit: 'm/s' },
        { label: 'Harmonik ke-n', value: formatNumber(values.harmonic, 0), unit: '' },
        { label: 'Frekuensi harmonik (fₙ = n v / 2L)', value: f(calc.frequency, 1), unit: 'Hz' },
        { label: 'Panjang gelombang (λ = 2L / n)', value: f(calc.wavelength, 3), unit: 'm' },
        { label: 'Nada dasar (f₁ = v / 2L)', value: f(calc.fundamental, 1), unit: 'Hz' },
        { label: 'Simpul / perut', value: `${calc.nodes} / ${calc.antinodes}`, unit: '' },
        { label: 'Enam harmonik pertama', value: series, unit: 'Hz' },
      ],
      note: 'Dawai yang terikat di kedua ujungnya hanya bisa bergetar dengan pola yang menaruh simpul di kedua ujung, jadi panjang dawai harus berisi bilangan bulat setengah panjang gelombang (L = n λ / 2). Karena itu hanya frekuensi tertentu, yaitu harmonik, yang menghasilkan gelombang berdiri. Simpul adalah titik yang selalu diam (dua gelombang berlawanan arah saling meniadakan) dan perut adalah titik yang bergetar paling besar (keduanya saling menguatkan).',
    };
  }

  return {
    update(next: StringValues) {
      values = next;
      calc = computeString(values);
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
