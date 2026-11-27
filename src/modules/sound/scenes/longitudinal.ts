// Dasar level: sound as a longitudinal wave. Thin layers of air move back and forth about their rest positions,
// xi(x, t) = a sin(k x - omega t), so the layers bunch up (compression) and spread out (rarefaction) and the pattern
// travels at v = 331.3 sqrt(1 + t / 273.15) with wavelength v / f. A window of 4 m is shown; the motion is slowed by a
// fixed factor and the displacement is drawn far larger than it really is.
import { speedOfSound, wavelengthOf } from '../../../core/physics/sound';
import { formatFixed, formatNumber } from '../../../core/format';
import { svgEl } from '../../../core/svg';
import type { Readout, Scene } from '../../../core/types';
import { COLORS, mountSvg } from './view';

const WINDOW_M = 4;
const X0 = 20;
const X1 = 380;
const PX_PER_M = (X1 - X0) / WINDOW_M;
const LAYERS = 120;
const MARK_EVERY = 12;
const TUBE = { y0: 62, y1: 112 };
const GRAPH = { yc: 214, amp: 28 };
const SLOWDOWN = 200; // screen seconds per real second
const MAX_DISPLACEMENT_PX = 25;
let clipCounter = 0;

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

  // The layers are clipped to the tube, so a large displacement never draws outside it.
  const clipId = `sd-clip-${(clipCounter += 1)}`;
  const clip = svgEl('clipPath', { id: clipId });
  clip.append(svgEl('rect', { x: X0 - 4, y: TUBE.y0 - 6, width: X1 - X0 + 8, height: TUBE.y1 - TUBE.y0 + 12 }));
  const layers = svgEl('path', { stroke: COLORS.layer, 'stroke-width': 1.2, opacity: 0.6, fill: 'none' });
  const marked = svgEl('path', { stroke: COLORS.marked, 'stroke-width': 2.5, fill: 'none' });
  const layerGroup = svgEl('g', { 'clip-path': `url(#${clipId})` });
  layerGroup.append(clip, layers, marked);
  const curve = svgEl('polyline', { fill: 'none', stroke: COLORS.displacement, 'stroke-width': 2 });
  const labelLayer = svgEl('g');
  const timeLabel = svgEl('text', { class: 'sd-strong', x: 390, y: 18, 'text-anchor': 'end' });
  const slowLabel = svgEl('text', { class: 'sd-muted', x: 390, y: 33, 'text-anchor': 'end' });
  const lambdaLine = svgEl('line', { stroke: 'var(--c-stage-text)', 'stroke-width': 2 });
  const lambdaTickA = svgEl('line', { stroke: 'var(--c-stage-text)', 'stroke-width': 2 });
  const lambdaTickB = svgEl('line', { stroke: 'var(--c-stage-text)', 'stroke-width': 2 });
  const lambdaLabel = svgEl('text', { class: 'sd-strong', 'text-anchor': 'start' });

  svg.append(
    svgEl('text', { class: 'sd-muted', x: 10, y: 18 }, 'Bunyi: lapisan udara bergetar maju-mundur'),
    timeLabel,
    slowLabel,
    svgEl('rect', { x: X0 - 4, y: TUBE.y0 - 6, width: X1 - X0 + 8, height: TUBE.y1 - TUBE.y0 + 12, rx: 4, fill: 'none', stroke: 'var(--c-stage-muted)', 'stroke-width': 1 }),
    layerGroup,
    labelLayer,
    lambdaLine, lambdaTickA, lambdaTickB, lambdaLabel,
    svgEl('text', { class: 'sd-muted', x: 10, y: 174 }, 'Simpangan lapisan udara ξ (ke kanan = naik)'),
    svgEl('line', { class: 'sd-axis', x1: X0, y1: GRAPH.yc, x2: X1, y2: GRAPH.yc }),
    curve,
    svgEl('text', { class: 'sd-muted', x: 200, y: 292, 'text-anchor': 'middle' }, 'Simpangan digambar jauh lebih besar dari aslinya'),
  );

  // Assigned by the first update(), before anything is drawn.
  let values!: LongitudinalValues;
  let calc!: LongitudinalResult;
  let phase = 0; // radians: omega * (screen time), accumulated so changing a slider never makes the wave jump
  let elapsed = 0; // screen seconds

  function staticDraw(): void {
    lambdaLine.setAttribute('x1', String(X0));
    lambdaLine.setAttribute('x2', String(Math.min(X1, X0 + calc.wavelengthPx)));
    lambdaLine.setAttribute('y1', '132');
    lambdaLine.setAttribute('y2', '132');
    const ticks: [SVGLineElement, number][] = [[lambdaTickA, X0], [lambdaTickB, Math.min(X1, X0 + calc.wavelengthPx)]];
    for (const [tick, x] of ticks) {
      tick.setAttribute('x1', String(x));
      tick.setAttribute('x2', String(x));
      tick.setAttribute('y1', '127');
      tick.setAttribute('y2', '137');
    }
    lambdaLabel.setAttribute('x', String(X0));
    lambdaLabel.setAttribute('y', '150');
    lambdaLabel.textContent = `λ = ${formatFixed(calc.wavelength, 2)} m`;
    slowLabel.textContent = `waktu sebenarnya t, gerak diperlambat ${SLOWDOWN} kali`;
  }

  function draw(): void {
    const kPx = (2 * Math.PI) / calc.wavelengthPx;
    const spacing = (X1 - X0) / LAYERS;
    let normalPath = '';
    let markedPath = '';
    for (let i = 0; i < LAYERS; i += 1) {
      const rest = X0 + (i + 0.5) * spacing; // rest position, px
      const x = rest + calc.displacementPx * Math.sin(kPx * (rest - X0) - phase);
      const segment = `M${x.toFixed(1)} ${TUBE.y0}V${TUBE.y1}`;
      if (i % MARK_EVERY === 6) markedPath += segment;
      else normalPath += segment;
    }
    layers.setAttribute('d', normalPath);
    marked.setAttribute('d', markedPath);

    const points: string[] = [];
    for (let px = X0; px <= X1 + 1e-9; px += 3) {
      points.push(`${px.toFixed(1)},${(GRAPH.yc - calc.amplitudeFraction * GRAPH.amp * Math.sin(kPx * (px - X0) - phase)).toFixed(1)}`);
    }
    curve.setAttribute('points', points.join(' '));

    // Label compressions (C) and rarefactions (R) while they are far enough apart to read: the density is highest
    // where k x - omega t = pi (mod 2 pi) and lowest where it is 0 (mod 2 pi).
    labelLayer.replaceChildren();
    if (calc.wavelengthPx >= 56) {
      const kinds: [string, number][] = [['C', Math.PI], ['R', 0]];
      for (const [kind, offset] of kinds) {
        const first = ((((offset + phase) / kPx) % calc.wavelengthPx) + calc.wavelengthPx) % calc.wavelengthPx;
        for (let x = X0 + first; x <= X1 - 4; x += calc.wavelengthPx) {
          const label = svgEl('text', { class: 'sd-strong sd-halo', x: x.toFixed(1), y: TUBE.y0 - 12, 'text-anchor': 'middle' }, kind);
          label.style.fill = kind === 'C' ? COLORS.compression : COLORS.layer; // inline style: the class would override a fill attribute
          labelLayer.append(label);
        }
      }
    }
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
      staticDraw();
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
      if (calc) draw();
    },
    destroy() {
      root.remove();
    },
  };
}
