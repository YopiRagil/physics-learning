// Lanjut level: resonance of an air column (organ pipe). Displacement of the air is a standing wave xi = a S(s) cos(omega t) along
// the pipe (s = x / L). Open at both ends: S = cos(h pi s), f = h v / (2 L) for h = 1, 2, 3, ... Closed at the left end:
// S = sin(h pi s / 2), f = h v / (4 L) for odd h = 2n - 1. The pressure variation follows -dS/ds, so a displacement node is a pressure
// antinode. The motion is slowed by a fixed factor and the displacement is drawn far larger than it really is.
import { speedOfSound, tubeResonance } from '../../../core/physics/sound';
import type { TubeKind, TubeResonance } from '../../../core/physics/sound';
import { formatFixed, formatNumber } from '../../../core/format';
import { svgEl } from '../../../core/svg';
import type { Readout, Scene } from '../../../core/types';
import { COLORS, mountSvg } from './view';

const X0 = 56;
const X1 = 344;
const TUBE = { y0: 62, y1: 112 };
const LAYERS = 72;
const MARK_EVERY = 6;
const DISPLACEMENT_PX = 7;
const SLOWDOWN = 500;
const PROFILE = { displacement: { yc: 188, amp: 20 }, pressure: { yc: 252, amp: 20 } };
const SAMPLES = 144;

/** Shape of the displacement along the pipe for harmonic h (s in 0..1), by kind. */
const displacementShape = (kind: TubeKind, h: number, s: number): number => (kind === 'terbuka' ? Math.cos(h * Math.PI * s) : Math.sin((h * Math.PI * s) / 2));
/** Shape of the pressure variation (minus the slope of the displacement, normalised). */
const pressureShape = (kind: TubeKind, h: number, s: number): number => (kind === 'terbuka' ? Math.sin(h * Math.PI * s) : Math.cos((h * Math.PI * s) / 2));

/** Positions s in [0, 1] of the displacement nodes and antinodes of harmonic h. */
export function nodePositions(kind: TubeKind, h: number): { nodes: number[]; antinodes: number[] } {
  const nodes: number[] = [];
  const antinodes: number[] = [];
  if (kind === 'terbuka') {
    for (let j = 0; j <= h; j += 1) antinodes.push(j / h);
    for (let j = 0; j < h; j += 1) nodes.push((j + 0.5) / h);
  } else {
    for (let j = 0; j <= (h - 1) / 2; j += 1) {
      nodes.push((2 * j) / h);
      antinodes.push((2 * j + 1) / h);
    }
  }
  return { nodes, antinodes };
}

export interface PipeValues {
  kind: TubeKind;
  length: number;
  mode: number;
  temperature: number;
}

export type PipeResult = TubeResonance & {
  speed: number;
  series: number[];
  nodes: number[];
  antinodes: number[];
  angularScreen: number;
};

/** Pure physics for this scene: kind 'terbuka' or 'tertutup', length in m, mode n (1 to 4), temperature in degrees C. */
export function computePipe({ kind, length, mode, temperature }: PipeValues): PipeResult {
  const speed = speedOfSound(temperature);
  const resonance = tubeResonance({ kind, length, speed, n: mode });
  const series = [1, 2, 3, 4].map((n) => tubeResonance({ kind, length, speed, n }).frequency);
  return { speed, ...resonance, series, ...nodePositions(kind, resonance.harmonic), angularScreen: (2 * Math.PI * resonance.frequency) / SLOWDOWN };
}

export function createScene(host: HTMLElement): Scene<PipeValues> {
  const { root, svg } = mountSvg(host, 'Resonansi kolom udara dalam pipa dengan simpul dan perut simpangan serta tekanan');

  const layers = svgEl('path', { stroke: COLORS.layer, 'stroke-width': 1.2, opacity: 0.6, fill: 'none' });
  const marked = svgEl('path', { stroke: COLORS.marked, 'stroke-width': 2.5, fill: 'none' });
  const marks = svgEl('g');
  const wallLeft = svgEl('rect', { x: X0 - 7, y: TUBE.y0 - 6, width: 7, height: TUBE.y1 - TUBE.y0 + 12, fill: '#475569' });
  const leftEnd = svgEl('text', { class: 'sd-muted', x: X0 - 4, y: TUBE.y1 + 26 });
  const rightEnd = svgEl('text', { class: 'sd-muted', x: X1 + 4, y: TUBE.y1 + 26, 'text-anchor': 'end' }, 'ujung terbuka');
  const dispTop = svgEl('polyline', { fill: 'none', stroke: COLORS.displacement, 'stroke-width': 2 });
  const dispBottom = svgEl('polyline', { fill: 'none', stroke: COLORS.displacement, 'stroke-width': 2 });
  const presTop = svgEl('polyline', { fill: 'none', stroke: COLORS.pressure, 'stroke-width': 2 });
  const presBottom = svgEl('polyline', { fill: 'none', stroke: COLORS.pressure, 'stroke-width': 2 });
  const timeLabel = svgEl('text', { class: 'sd-strong', x: 390, y: 18, 'text-anchor': 'end' });
  const slowLabel = svgEl('text', { class: 'sd-muted', x: 390, y: 33, 'text-anchor': 'end' });

  svg.append(
    svgEl('text', { class: 'sd-muted', x: 10, y: 18 }, 'Kolom udara dalam pipa'),
    timeLabel,
    slowLabel,
    svgEl('line', { stroke: 'var(--c-stage-muted)', 'stroke-width': 2, x1: X0, y1: TUBE.y0 - 6, x2: X1, y2: TUBE.y0 - 6 }),
    svgEl('line', { stroke: 'var(--c-stage-muted)', 'stroke-width': 2, x1: X0, y1: TUBE.y1 + 6, x2: X1, y2: TUBE.y1 + 6 }),
    wallLeft,
    layers, marked, marks,
    leftEnd, rightEnd,
    svgEl('text', { class: 'sd-muted', x: X0, y: 154 }, 'Amplitudo simpangan udara (biru)'),
    svgEl('line', { class: 'sd-axis', x1: X0, y1: PROFILE.displacement.yc, x2: X1, y2: PROFILE.displacement.yc }),
    dispTop, dispBottom,
    svgEl('text', { class: 'sd-muted', x: X0, y: 218 }, 'Amplitudo perubahan tekanan (oranye)'),
    svgEl('line', { class: 'sd-axis', x1: X0, y1: PROFILE.pressure.yc, x2: X1, y2: PROFILE.pressure.yc }),
    presTop, presBottom,
    svgEl('line', { class: 'sd-dim', x1: X0, y1: 160, x2: X0, y2: 274 }),
    svgEl('line', { class: 'sd-dim', x1: X1, y1: 160, x2: X1, y2: 274 }),
    svgEl('text', { class: 'sd-muted', x: 10, y: 296 }, 'N = simpul, P = perut (simpangan udara)'),
  );

  // Assigned by the first update(), before anything is drawn.
  let values!: PipeValues;
  let calc!: PipeResult;
  let phase = 0;
  let elapsed = 0;

  const xOf = (s: number): number => X0 + s * (X1 - X0);

  function drawStatic(): void {
    const kind = values.kind;
    const h = calc.harmonic;
    wallLeft.style.display = kind === 'tertutup' ? '' : 'none';
    leftEnd.textContent = kind === 'tertutup' ? 'ujung tertutup' : 'ujung terbuka';
    leftEnd.setAttribute('x', String(X0 - 4));
    const curves = (
      shape: (kind: TubeKind, h: number, s: number) => number,
      amp: number,
      top: SVGPolylineElement,
      bottom: SVGPolylineElement,
      yc: number,
    ): void => {
      const a: string[] = [];
      const b: string[] = [];
      for (let i = 0; i <= SAMPLES; i += 1) {
        const s = i / SAMPLES;
        const v = Math.abs(shape(kind, h, s)) * amp;
        a.push(`${xOf(s).toFixed(1)},${(yc - v).toFixed(1)}`);
        b.push(`${xOf(s).toFixed(1)},${(yc + v).toFixed(1)}`);
      }
      top.setAttribute('points', a.join(' '));
      bottom.setAttribute('points', b.join(' '));
    };
    curves(displacementShape, PROFILE.displacement.amp, dispTop, dispBottom, PROFILE.displacement.yc);
    curves(pressureShape, PROFILE.pressure.amp, presTop, presBottom, PROFILE.pressure.yc);

    marks.replaceChildren();
    const mark = (s: number, letter: string, color: string): void => {
      const text = svgEl('text', { class: 'sd-strong sd-halo', x: xOf(s).toFixed(1), y: TUBE.y0 - 14, 'text-anchor': 'middle' }, letter);
      text.style.fill = color; // inline style: the class would override a fill attribute
      marks.append(text);
    };
    for (const s of calc.nodes) mark(s, 'N', COLORS.node);
    for (const s of calc.antinodes) mark(s, 'P', COLORS.antinode);
    slowLabel.textContent = `waktu sebenarnya t, gerak diperlambat ${SLOWDOWN} kali`;
  }

  function draw(): void {
    const kind = values.kind;
    const h = calc.harmonic;
    const c = Math.cos(phase);
    let normalPath = '';
    let markedPath = '';
    for (let i = 0; i < LAYERS; i += 1) {
      const s = (i + 0.5) / LAYERS;
      const x = xOf(s) + DISPLACEMENT_PX * displacementShape(kind, h, s) * c;
      const segment = `M${x.toFixed(1)} ${TUBE.y0}V${TUBE.y1}`;
      if (i % MARK_EVERY === 3) markedPath += segment;
      else normalPath += segment;
    }
    layers.setAttribute('d', normalPath);
    marked.setAttribute('d', markedPath);
    timeLabel.textContent = `t = ${formatFixed((elapsed / SLOWDOWN) * 1000, 2)} ms`;
  }

  function readout(): Readout {
    const f = (n: number, d = 2): string => formatFixed(n, d);
    const open = values.kind === 'terbuka';
    const lawHtml = open ? 'f<sub>n</sub> = n v / (2 L)' : 'f<sub>n</sub> = (2n − 1) v / (4 L)';
    const factor = open ? `${calc.harmonic} / (2 · ${f(values.length, 2)})` : `${calc.harmonic} / (4 · ${f(values.length, 2)})`;
    return {
      formulaHtml:
        `v = 331,3 √(1 + t / 273,15),   ${lawHtml}   (t dalam °C)<br>` +
        `v = <b>${f(calc.speed, 1)}</b> m/s,   f = ${f(calc.speed, 1)} · ${factor} = <b>${f(calc.frequency, 1)}</b> Hz`,
      items: [
        { label: 'Jenis pipa', value: open ? 'terbuka di kedua ujung' : 'tertutup di satu ujung', unit: '' },
        { label: 'Panjang pipa (L)', value: f(values.length), unit: 'm' },
        { label: 'Suhu udara', value: formatNumber(values.temperature, 0), unit: '°C' },
        { label: 'Cepat rambat bunyi (v)', value: f(calc.speed, 1), unit: 'm/s' },
        { label: 'Mode ke-n', value: formatNumber(values.mode, 0), unit: `(harmonik ke-${calc.harmonic})` },
        { label: 'Frekuensi resonansi', value: f(calc.frequency, 1), unit: 'Hz' },
        { label: 'Panjang gelombang (λ = v / f)', value: f(calc.wavelength, 3), unit: 'm' },
        { label: 'Nada dasar', value: f(calc.fundamental, 1), unit: 'Hz' },
        { label: 'Simpul / perut simpangan', value: `${calc.nodes.length} / ${calc.antinodes.length}`, unit: '' },
        { label: 'Empat resonansi pertama', value: calc.series.map((v) => formatNumber(v, 0)).join('; '), unit: 'Hz' },
      ],
      note: `${open ? 'Pipa terbuka di kedua ujung memiliki perut simpangan di kedua ujung, sehingga semua harmonik (n = 1, 2, 3, ...) bisa beresonansi.' : 'Pipa tertutup di satu ujung memiliki simpul simpangan di ujung tertutup (udara tidak bisa bergerak di dinding) dan perut di ujung terbuka, sehingga hanya harmonik ganjil (1, 3, 5, ...) yang bisa beresonansi, dan nada dasarnya setengah dari pipa terbuka yang sama panjang (satu oktaf lebih rendah).'} Tempat simpangan udara nol (simpul, N) adalah tempat perubahan tekanan terbesar, dan sebaliknya (perut, P). Simpangan digambar jauh lebih besar dari aslinya. Koreksi ujung pipa diabaikan.`,
    };
  }

  return {
    update(next: PipeValues) {
      values = next;
      calc = computePipe(values);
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
