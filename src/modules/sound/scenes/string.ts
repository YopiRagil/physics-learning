// Menengah level: a standing wave on a string fixed at both ends. y(x, t) = A sin(n pi x / L) cos(omega t) with
// f_n = n v / (2 L) and v = sqrt(F / mu). The string has n + 1 nodes (the ends included) and n antinodes. The motion is slowed by
// a fixed factor and the amplitude is drawn far larger than it really is.
import { stringHarmonic, stringWaveSpeed } from '../../../core/physics/sound';
import type { StringHarmonic } from '../../../core/physics/sound';
import { formatFixed, formatNumber } from '../../../core/format';
import { svgEl } from '../../../core/svg';
import type { Readout, Scene } from '../../../core/types';
import { COLORS, mountSvg } from './view';

const X0 = 44;
const X1 = 356;
const CY = 140;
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

  const string = svgEl('polyline', { fill: 'none', stroke: COLORS.string, 'stroke-width': 3, 'stroke-linejoin': 'round' });
  const envelopeTop = svgEl('polyline', { class: 'sd-dim' });
  const envelopeBottom = svgEl('polyline', { class: 'sd-dim' });
  const marks = svgEl('g');
  const timeLabel = svgEl('text', { class: 'sd-strong', x: 390, y: 18, 'text-anchor': 'end' });
  const slowLabel = svgEl('text', { class: 'sd-muted', x: 390, y: 33, 'text-anchor': 'end' });
  const lengthLabel = svgEl('text', { class: 'sd-strong', x: (X0 + X1) / 2, y: 214, 'text-anchor': 'middle' });
  const halfLabel = svgEl('text', { class: 'sd-strong sd-halo', 'text-anchor': 'middle', y: 240 });
  const halfLine = svgEl('line', { stroke: 'var(--c-stage-text)', 'stroke-width': 2, y1: 230, y2: 230 });
  const halfTickA = svgEl('line', { stroke: 'var(--c-stage-text)', 'stroke-width': 2, y1: 225, y2: 235 });
  const halfTickB = svgEl('line', { stroke: 'var(--c-stage-text)', 'stroke-width': 2, y1: 225, y2: 235 });

  svg.append(
    svgEl('text', { class: 'sd-muted', x: 10, y: 18 }, 'Dawai terikat di kedua ujung'),
    timeLabel,
    slowLabel,
    svgEl('rect', { x: X0 - 8, y: CY - 24, width: 8, height: 48, fill: '#475569' }),
    svgEl('rect', { x: X1, y: CY - 24, width: 8, height: 48, fill: '#475569' }),
    svgEl('line', { class: 'sd-axis', x1: X0, y1: CY, x2: X1, y2: CY }),
    envelopeTop, envelopeBottom,
    string,
    marks,
    svgEl('line', { class: 'sd-dim', x1: X0, y1: 196, x2: X1, y2: 196 }),
    svgEl('line', { stroke: 'var(--c-stage-text)', 'stroke-width': 2, x1: X0, y1: 191, x2: X0, y2: 201 }),
    svgEl('line', { stroke: 'var(--c-stage-text)', 'stroke-width': 2, x1: X1, y1: 191, x2: X1, y2: 201 }),
    lengthLabel,
    halfLine, halfTickA, halfTickB, halfLabel,
    svgEl('circle', { cx: 16, cy: 276, r: 4.5, fill: COLORS.node }),
    svgEl('text', { class: 'sd-muted', x: 26, y: 280 }, 'simpul (tidak bergerak)'),
    svgEl('circle', { cx: 160, cy: 276, r: 4.5, fill: 'none', stroke: COLORS.antinode, 'stroke-width': 2 }),
    svgEl('text', { class: 'sd-muted', x: 170, y: 280 }, 'perut (simpangan terbesar)'),
    svgEl('text', { class: 'sd-muted', x: 390, y: 294, 'text-anchor': 'end' }, 'simpangan digambar jauh lebih besar dari aslinya'),
  );

  // Assigned by the first update(), before anything is drawn.
  let values!: StringValues;
  let calc!: StringResult;
  let phase = 0;
  let elapsed = 0;

  const xOf = (s: number): number => X0 + s * (X1 - X0);

  function drawStatic(): void {
    const n = values.harmonic;
    const top: string[] = [];
    const bottom: string[] = [];
    for (let i = 0; i <= SAMPLES; i += 1) {
      const s = i / SAMPLES;
      const amp = AMP * Math.sin(n * Math.PI * s);
      top.push(`${xOf(s).toFixed(1)},${(CY - amp).toFixed(1)}`);
      bottom.push(`${xOf(s).toFixed(1)},${(CY + amp).toFixed(1)}`);
    }
    envelopeTop.setAttribute('points', top.join(' '));
    envelopeBottom.setAttribute('points', bottom.join(' '));
    marks.replaceChildren();
    for (let j = 0; j <= n; j += 1) marks.append(svgEl('circle', { cx: xOf(j / n).toFixed(1), cy: CY, r: 4.5, fill: COLORS.node, stroke: '#0b1220', 'stroke-width': 1 }));
    for (let j = 0; j < n; j += 1) marks.append(svgEl('circle', { cx: xOf((j + 0.5) / n).toFixed(1), cy: (CY - AMP).toFixed(1) , r: 4.5, fill: 'none', stroke: COLORS.antinode, 'stroke-width': 2, transform: j % 2 === 0 ? '' : `translate(0 ${2 * AMP})` }));
    lengthLabel.textContent = `L = ${formatFixed(values.length, 2)} m`;
    const half = (X1 - X0) / n;
    halfLine.setAttribute('x1', String(X0));
    halfLine.setAttribute('x2', String(X0 + half));
    halfTickA.setAttribute('x1', String(X0));
    halfTickA.setAttribute('x2', String(X0));
    halfTickB.setAttribute('x1', String(X0 + half));
    halfTickB.setAttribute('x2', String(X0 + half));
    halfLabel.setAttribute('x', String(X0 + half / 2));
    halfLabel.textContent = `λ/2 = ${formatFixed(calc.wavelength / 2, 3)} m`;
    slowLabel.textContent = `waktu sebenarnya t, gerak diperlambat ${SLOWDOWN} kali`;
  }

  function draw(): void {
    const n = values.harmonic;
    const points: string[] = [];
    const c = Math.cos(phase);
    for (let i = 0; i <= SAMPLES; i += 1) {
      const s = i / SAMPLES;
      points.push(`${xOf(s).toFixed(1)},${(CY - AMP * Math.sin(n * Math.PI * s) * c).toFixed(1)}`);
    }
    string.setAttribute('points', points.join(' '));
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
      drawStatic();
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
