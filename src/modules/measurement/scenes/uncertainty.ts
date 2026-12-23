// Menengah level: n repeated readings of a length with a ruler, a vernier caliper or a micrometer. Each reading is the true
// length plus a fixed random scatter (0.3 mm), rounded to the instrument's smallest division. The scatter is drawn from a
// seed fixed by the true length only, so the same settings always give the same readings, raising n adds readings to the
// ones already shown, and switching instrument reads the same attempts on a different scale. Static 3D scene: the object in
// the instrument (length to scale) above a board where every reading is a ball standing at its value.
// Combined uncertainty: u = sqrt((s / sqrt(n))^2 + (half a division)^2), the standard error and the scale uncertainty in
// quadrature.
import { formatFixed, formatNumber } from '../../../core/format';
import { INSTRUMENTS, mean, sampleStd, simulateReadings, standardError, sumUncertainty } from '../../../core/physics/measurement';
import { BEHIND, createPicture3d } from '../../../core/picture3d';
import { svgEl } from '../../../core/svg';
import type { Readout, Scene } from '../../../core/types';
import type { View3d } from '../../../core/view3d';
import { COLORS, decimalsOf, mountSvg, roundResult, sig3 } from './view';

/** Random scatter of a single reading, mm (the same for every instrument). */
export const SPREAD = 0.3;
const HALF_WINDOW = 1.6; // mm shown on each side of the true length
const HALF_WIDTH = 160; // px, half of the board: HALF_WINDOW mm
const PX_PER_MM = HALF_WIDTH / HALF_WINDOW;
const BOARD_HEIGHT = 70;
const BALL = 2.8;
const BALL_STEP = 5.5; // px between stacked balls; less when a stack would leave the board
// the object in the instrument
const TOOL_Y = 99; // px above the foot of the board
const TOOL_X = -104; // left end of the object
const TOOL_PX_PER_MM = 3.8;
const TOOL_RANGE = 50; // mm, the longest object
const STEEL = '#94a3b8';

export interface UncertaintyValues {
  /** id of an instrument in INSTRUMENTS */
  instrument: string;
  /** true length, mm */
  length: number;
  /** number of readings as a string from the choice slider: '1', '3', '5', '10' or '20' */
  count: string;
}

/** Seed of the random scatter: fixed by the true length so every instrument and every n reuses the same attempts. */
export function seedFor(length: number): number {
  return 20261218 + Math.round(length * 10) * 7919;
}

/** Pure physics for this scene: all lengths in mm. */
export function computeUncertainty({ instrument, length, count }: UncertaintyValues) {
  const tool = INSTRUMENTS.find((t) => t.id === instrument);
  if (!tool) throw new RangeError(`unknown instrument ${instrument}`);
  const n = Number(count);
  const readings = simulateReadings(length, SPREAD, tool.resolution, n, seedFor(length));
  const average = mean(readings);
  const s = sampleStd(readings);
  const se = standardError(readings);
  const scale = tool.resolution / 2;
  const u = sumUncertainty(se, scale).quadrature;
  return { tool, n, readings, average, s, se, scale, u, error: average - length, inside: Math.abs(average - length) <= u };
}

/** The object (blue, its length to scale) held by a ruler, a vernier caliper or a micrometer. */
function drawInstrument(view: View3d, id: string, length: number): void {
  const end = TOOL_X + length * TOOL_PX_PER_MM;
  const far = TOOL_X + TOOL_RANGE * TOOL_PX_PER_MM;
  /** Box from x0 to x1 and y0 to y1 (measured from the middle of the object), `depth` thick around z. */
  const block = (x0: number, x1: number, y0: number, y1: number, depth: number, color: string, bias = 0, z = 0) =>
    view.box([(x0 + x1) / 2, TOOL_Y + (y0 + y1) / 2, z], [x1 - x0, y1 - y0, depth], color, { bias });
  block(TOOL_X, end, -6, 6, 14, COLORS.a);
  if (id === 'ruler') {
    block(TOOL_X, far + 12, -17, -6, 14, '#fcd34d', 20);
    for (let mm = 0; mm <= TOOL_RANGE; mm += 1) {
      const x = TOOL_X + mm * TOOL_PX_PER_MM;
      view.line([[x, TOOL_Y - 6.5, 7], [x, TOOL_Y - (mm % 5 === 0 ? 13 : 10), 7]], '#1e293b', 0.8, { bias: 40 });
    }
  } else if (id === 'caliper') {
    block(TOOL_X - 10, far + 36, 10, 18, 6, STEEL, -20);
    block(TOOL_X - 10, TOOL_X, -14, 18, 10, STEEL, 10);
    block(end, end + 10, -14, 12, 10, '#cbd5e1', 10);
    block(end, end + 34, 7, 21, 12, '#cbd5e1', 15);
  } else {
    // a U-shaped frame with the fixed anvil on the left and the spindle on the right
    block(TOOL_X - 16, far + 16, -20, -12, 10, '#64748b', -20);
    block(TOOL_X - 16, TOOL_X - 6, -12, 7, 10, '#64748b', -10);
    block(TOOL_X - 6, TOOL_X, -4, 4, 8, STEEL);
    block(end, far + 6, -4, 4, 8, '#cbd5e1');
    block(far + 6, far + 16, -12, 7, 10, '#64748b', 10);
    block(far + 16, far + 50, -8, 8, 16, STEEL, 15);
    block(far + 50, far + 60, -5, 5, 10, '#64748b', 20);
  }
}

export function createScene(host: HTMLElement): Scene<UncertaintyValues> {
  const { root, svg } = mountSvg(host, 'Benda di dalam alat ukur dan bola pembacaan panjang pada garis bilangan, dengan nilai sebenarnya, rata-rata, dan rentang ketidakpastian');
  const picture = createPicture3d(svg, { cx: 200, cy: 231, scale: 1, yaw: 0.14, pitch: 0.16 }, (view) => {
    const { length, instrument } = values;
    const r = computeUncertainty(values);
    const px = (mm: number) => (mm - length) * PX_PER_MM;
    drawInstrument(view, instrument, length);

    // board with a ledge that carries the scale and the balls
    view.box([0, BOARD_HEIGHT / 2, -11], [2 * HALF_WIDTH + 8, BOARD_HEIGHT, 6], '#1e293b', { bias: BEHIND });
    view.box([0, -4, 0], [2 * HALF_WIDTH + 8, 8, 24], '#475569', { bias: BEHIND / 2 });
    const lo = length - HALF_WINDOW;
    const edge = 12.2; // front side of the ledge
    for (let k = Math.ceil(lo * 10 - 1e-9); k <= Math.floor((length + HALF_WINDOW) * 10 + 1e-9); k += 1) {
      const x = px(k / 10);
      const major = k % 5 === 0;
      view.line([[x, 0, edge], [x, major ? -7 : -3.5, edge]], '#e2e8f0', 1, { bias: BEHIND / 3 });
      if (major) view.label([x, -8, edge], 'ms-muted', formatFixed(k / 10, 1), { dy: 11 });
    }
    view.label([HALF_WIDTH + 4, -8, edge], 'ms-muted', 'mm', { dx: 2, dy: 11, anchor: 'start' });

    // range x̄ ± u as a glass block around the balls
    const [x0, x1] = [px(r.average - r.u), px(r.average + r.u)];
    view.box([(x0 + x1) / 2, BOARD_HEIGHT / 2, 0], [Math.max(1, x1 - x0), BOARD_HEIGHT, 16], COLORS.band, { opacity: 0.38, bias: -200 });

    // balls stacked in 6 px bins
    const stacks = new Map<number, number>();
    for (const reading of r.readings) {
      const bin = Math.round(px(reading) / 6);
      stacks.set(bin, (stacks.get(bin) ?? 0) + 1);
    }
    const step = Math.min(BALL_STEP, (BOARD_HEIGHT - 2 * BALL) / Math.max(...stacks.values()));
    for (const [bin, count] of stacks) {
      for (let level = 0; level < count; level += 1) view.ball([bin * 6, BALL + level * step, 0], BALL, '#e2e8f0');
    }
    view.line([[px(length), 0, 9], [px(length), BOARD_HEIGHT + 4, 9]], COLORS.truth, 1.8, { dash: '4 3', bias: 100 });
    view.box([px(r.average), BOARD_HEIGHT / 2, 8], [2, BOARD_HEIGHT, 2], COLORS.result, { bias: 110 });
  }, 'ms-halo', { yaw: 0.2, pitch: [0.08, 0.26] });

  const head = svgEl('text', { class: 'ms-strong', x: 10, y: 16 });
  const meanText = svgEl('text', { class: 'ms-text', x: 10, y: 34 });
  const sText = svgEl('text', { class: 'ms-text', x: 10, y: 50 });
  const spreadText = svgEl('text', { class: 'ms-muted', x: 10, y: 66 }, `Hamburan acak tiap pembacaan ${formatNumber(SPREAD, 1)} mm`);
  const seText = svgEl('text', { class: 'ms-text', x: 215, y: 34 });
  const scaleText = svgEl('text', { class: 'ms-text', x: 215, y: 50 });
  const uText = svgEl('text', { class: 'ms-text', x: 215, y: 66 });
  const resultText = svgEl('text', { class: 'ms-strong', x: 10, y: 86 });
  const checkText = svgEl('text', { class: 'ms-muted', x: 10, y: 101 });
  svg.append(head, meanText, sText, spreadText, seText, scaleText, uText, resultText, checkText);

  // legend under the axis labels
  const legend: [string, string, string][] = [
    [COLORS.truth, 'nilai sebenarnya', 'dash'],
    [COLORS.result, 'rata-rata x̄', 'line'],
    [COLORS.band, 'rentang x̄ ± u', 'band'],
  ];
  legend.forEach(([color, text, kind], i) => {
    const x = 10 + i * 128;
    if (kind === 'band') svg.append(svgEl('rect', { x, y: 284, width: 16, height: 9, fill: color, 'fill-opacity': 0.35 }));
    else svg.append(svgEl('line', { class: kind === 'dash' ? 'ms-dash' : '', x1: x, x2: x + 16, y1: 289, y2: 289, stroke: color, 'stroke-width': 2 }));
    svg.append(svgEl('text', { class: 'ms-muted', x: x + 21, y: 293 }, text));
  });
  svg.append(svgEl('text', { class: 'ms-muted', x: 10, y: 277 }, 'Tiap bola = satu pembacaan; pembacaan sama ditumpuk.'));

  let values: UncertaintyValues;
  let readout: Readout;

  function update(next: UncertaintyValues): Readout {
    values = next;
    picture.redraw();
    const { length } = values;
    const r = computeUncertainty(values);
    const d = decimalsOf(r.tool.resolution);

    const res = roundResult(r.average, r.u);
    const meanShown = formatFixed(r.average, d + 2);
    const sShown = r.n > 1 ? `${sig3(r.s)} mm` : 'tidak ada (n = 1)';
    const scaleShown = formatNumber(r.scale, 3);
    const errorShown = `${r.error > 0 ? '+' : ''}${formatFixed(r.error, d + 2)}`;
    head.textContent = `${r.tool.name} (skala terkecil ${formatNumber(r.tool.resolution, 2)} mm), n = ${r.n}`;
    meanText.textContent = `x̄ = ${meanShown} mm`;
    sText.textContent = `s = ${sShown}`;
    seText.textContent = r.n > 1 ? `s/√n = ${sig3(r.se)} mm` : 's/√n: tidak ada (n = 1)';
    scaleText.textContent = `½ skala terkecil = ${scaleShown} mm`;
    uText.textContent = `u = ${sig3(r.u)} mm`;
    resultText.textContent = `Hasil: x = (${res.value} ± ${res.uncertainty}) mm`;
    checkText.textContent = `Nilai sebenarnya ${formatFixed(length, 1)} mm ${r.inside ? 'berada di dalam' : 'berada di luar'} rentang x̄ ± u.`;

    const readingsShown = r.readings.map((v) => formatFixed(v, d)).join('; ');
    const allSame = r.n > 1 && r.s === 0;
    readout = {
      formulaHtml:
        `x̄ = Σx / n = <b>${meanShown}</b> mm, s = √[Σ(x − x̄)² / (n − 1)] = <b>${r.n > 1 ? sig3(r.s) : '–'}</b> mm, s/√n = <b>${r.n > 1 ? sig3(r.se) + '</b> mm' : 'tidak ada</b>'}<br>` +
        `u<sub>skala</sub> = ½ × ${formatNumber(r.tool.resolution, 2)} mm = <b>${scaleShown}</b> mm, u = √[(s/√n)² + u<sub>skala</sub>²] = <b>${sig3(r.u)}</b> mm<br>` +
        `x = (<b>${res.value}</b> ± <b>${res.uncertainty}</b>) mm`,
      items: [
        { label: 'Alat', value: r.tool.name },
        { label: 'Skala terkecil', value: formatNumber(r.tool.resolution, 2), unit: 'mm' },
        { label: 'Panjang sebenarnya (simulasi)', value: formatFixed(length, 1), unit: 'mm' },
        { label: 'Jumlah pengukuran (n)', value: r.n },
        { label: 'Pembacaan', value: readingsShown, unit: 'mm' },
        { label: 'Rata-rata (x̄)', value: meanShown, unit: 'mm' },
        r.n > 1 ? { label: 'Simpangan baku sampel (s)', value: sig3(r.s), unit: 'mm' } : { label: 'Simpangan baku sampel (s)', value: 'tidak ada (n = 1)' },
        r.n > 1 ? { label: 'Galat baku rata-rata (s/√n)', value: sig3(r.se), unit: 'mm' } : { label: 'Galat baku rata-rata (s/√n)', value: 'tidak ada (n = 1)' },
        { label: 'Ketidakpastian skala (½ skala terkecil)', value: scaleShown, unit: 'mm' },
        { label: 'Ketidakpastian gabungan (u)', value: sig3(r.u), unit: 'mm' },
        { label: 'Hasil', value: `(${res.value} ± ${res.uncertainty})`, unit: 'mm' },
        { label: 'Selisih x̄ − nilai sebenarnya', value: errorShown, unit: 'mm' },
      ],
      note:
        (r.n === 1
          ? 'Dengan satu pembacaan, hamburan tidak bisa dihitung; yang tersisa hanya ketidakpastian skala, setengah skala terkecil, yang jelas terlalu kecil: hamburan 0,3 mm belum terlihat, jadi hasil satu pembacaan tidak bisa dipercaya. '
          : allSame
            ? 'Semua pembacaan sama karena hamburannya lebih kecil daripada skala terkecil alat; s = 0, jadi ketidakpastian skala yang menentukan u. '
            : `Galat baku s/√n mengecil bila n diperbesar, tetapi ketidakpastian skala ${scaleShown} mm tetap. `) +
        `Hamburan acak ${formatNumber(SPREAD, 1)} mm sama untuk ketiga alat: skala yang lebih halus tidak menghilangkan hamburan itu. ` +
        `Rata-rata dari sedikit pengukuran bisa meleset dari nilai sebenarnya (di sini ${errorShown} mm).`,
    };
    return readout;
  }

  return {
    update,
    tick: () => readout,
    reset() {
      picture.resetView();
      if (values) picture.redraw();
    },
    destroy() {
      root.remove();
    },
  };
}
