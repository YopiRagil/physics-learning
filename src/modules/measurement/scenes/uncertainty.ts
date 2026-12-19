// Menengah level: n repeated readings of a length with a ruler, a vernier caliper or a micrometer. Each reading is the true
// length plus a fixed random scatter (0.3 mm), rounded to the instrument's smallest division. The scatter is drawn from a
// seed fixed by the true length only, so the same settings always give the same readings, raising n adds readings to the
// ones already shown, and switching instrument reads the same attempts on a different scale. Static scene.
// Combined uncertainty: u = sqrt((s / sqrt(n))^2 + (half a division)^2), the standard error and the scale uncertainty in
// quadrature.
import { formatFixed, formatNumber } from '../../../core/format';
import { INSTRUMENTS, mean, sampleStd, simulateReadings, standardError, sumUncertainty } from '../../../core/physics/measurement';
import { svgEl } from '../../../core/svg';
import type { Readout, Scene } from '../../../core/types';
import { COLORS, decimalsOf, fmt, mountSvg, roundResult, sig3 } from './view';

/** Random scatter of a single reading, mm (the same for every instrument). */
export const SPREAD = 0.3;
const HALF_WINDOW = 1.6; // mm shown on each side of the true length
const AXIS_X0 = 40;
const AXIS_X1 = 360;
const AXIS_Y = 236;
const PLOT_TOP = 116;
const DOT_STEP = 5.5;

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

export function createScene(host: HTMLElement): Scene<UncertaintyValues> {
  const { root, svg } = mountSvg(host, 'Titik pembacaan panjang pada garis bilangan, dengan nilai sebenarnya, rata-rata, dan rentang ketidakpastian');
  const band = svgEl('rect', { y: PLOT_TOP, height: AXIS_Y - PLOT_TOP, fill: COLORS.band, 'fill-opacity': 0.2 });
  const truthLine = svgEl('line', { class: 'ms-dash', stroke: COLORS.truth, y1: PLOT_TOP - 4, y2: AXIS_Y, 'stroke-width': 1.6 });
  const meanLine = svgEl('line', { stroke: COLORS.result, y1: PLOT_TOP, y2: AXIS_Y, 'stroke-width': 2 });
  const ticks = svgEl('g');
  const dots = svgEl('g');
  svg.append(
    band,
    ticks,
    svgEl('line', { class: 'ms-axis', x1: AXIS_X0, x2: AXIS_X1, y1: AXIS_Y, y2: AXIS_Y }),
    svgEl('text', { class: 'ms-muted', x: AXIS_X1 + 6, y: AXIS_Y + 4 }, 'mm'),
    dots,
    truthLine,
    meanLine,
  );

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
    if (kind === 'band') svg.append(svgEl('rect', { x, y: 279, width: 16, height: 9, fill: color, 'fill-opacity': 0.35 }));
    else svg.append(svgEl('line', { class: kind === 'dash' ? 'ms-dash' : '', x1: x, x2: x + 16, y1: 284, y2: 284, stroke: color, 'stroke-width': 2 }));
    svg.append(svgEl('text', { class: 'ms-muted', x: x + 21, y: 288 }, text));
  });
  svg.append(svgEl('text', { class: 'ms-muted', x: 10, y: 268 }, 'Tiap titik = satu pembacaan; pembacaan sama ditumpuk.'));

  let readout: Readout;

  function update(values: UncertaintyValues): Readout {
    const { length } = values;
    const r = computeUncertainty(values);
    const d = decimalsOf(r.tool.resolution);
    const lo = length - HALF_WINDOW;
    const pxPerMm = (AXIS_X1 - AXIS_X0) / (2 * HALF_WINDOW);
    const px = (mm: number) => AXIS_X0 + (mm - lo) * pxPerMm;

    // ticks every 0.1 mm, labels every 0.5 mm
    ticks.replaceChildren();
    for (let k = Math.ceil(lo * 10 - 1e-9); k <= Math.floor((length + HALF_WINDOW) * 10 + 1e-9); k += 1) {
      const x = px(k / 10);
      const major = k % 5 === 0;
      ticks.append(svgEl('line', { class: 'ms-axis', x1: fmt(x), x2: fmt(x), y1: AXIS_Y, y2: AXIS_Y + (major ? 6 : 3) }));
      if (major) ticks.append(svgEl('text', { class: 'ms-muted', x: fmt(x), y: AXIS_Y + 18, 'text-anchor': 'middle' }, formatFixed(k / 10, 1)));
    }

    // dots stacked in 6 px bins
    dots.replaceChildren();
    const stacks = new Map<number, number>();
    for (const reading of r.readings) {
      const bin = Math.round(px(reading) / 6);
      const level = stacks.get(bin) ?? 0;
      stacks.set(bin, level + 1);
      dots.append(svgEl('circle', { cx: fmt(bin * 6), cy: fmt(AXIS_Y - 5 - level * DOT_STEP), r: 2.5, fill: '#e2e8f0' }));
    }

    const x0 = px(r.average - r.u);
    const x1 = px(r.average + r.u);
    band.setAttribute('x', fmt(x0));
    band.setAttribute('width', fmt(Math.max(1, x1 - x0)));
    for (const [el, x] of [[truthLine, px(length)], [meanLine, px(r.average)]] as const) {
      el.setAttribute('x1', fmt(x));
      el.setAttribute('x2', fmt(x));
    }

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
    reset() {},
    destroy() {
      root.remove();
    },
  };
}
