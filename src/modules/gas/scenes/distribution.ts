// Lanjut level: one gas at two temperatures T1 and T2. Both speed distributions are drawn as
// solid 3D shapes, the wider (hotter) one in front (each front side has area 1), and the
// tail above a threshold speed v0 is shaded under each curve; its area is the fraction of molecules faster than v0.
// The fraction comes from the closed formula in core/physics/gas.ts. Static scene: it redraws when a slider changes.
import { formatNumber, formatSci } from '../../../core/format';
import { GASES, fractionAbove, maxwellDensity, moleculeMass, mostProbableSpeed } from '../../../core/physics/gas';
import { createPicture3d } from '../../../core/picture3d';
import { svgEl } from '../../../core/svg';
import type { Readout, Scene } from '../../../core/types';
import { PLOT, PLOT_CAMERA, PLOT_LIMITS, appendAxisTitles, createPlot, gasLabel, mountSvg, plotRange, speedAxisMax } from './view';

const COLORS = { first: '#38bdf8', second: '#fb923c' };
const ROW = 14; // px, thickness of each solid
const GAP = 8; // px between the two solids
const SPAN_LIMIT = 6; // v0 beyond this many v_mp of the hotter curve is not drawn (it only gets an arrow at the right edge)

/** Slider values of this level (keys are the slider ids in the manifest). */
export interface DistributionValues {
  /** id of a gas in GASES */
  gas: string;
  /** K */
  temperature1: number;
  /** K */
  temperature2: number;
  /** m/s */
  threshold: number;
}

/** Pure physics for this scene: temperatures in K, threshold speed in m/s. */
export function computeDistribution({ gas, temperature1, temperature2, threshold }: DistributionValues) {
  const molar = GASES[gas];
  const mass = moleculeMass(molar.molarMass);
  const first = fractionAbove(threshold, temperature1, mass);
  const second = fractionAbove(threshold, temperature2, mass);
  const mostProbable1 = mostProbableSpeed(temperature1, mass);
  const mostProbable2 = mostProbableSpeed(temperature2, mass);
  const hotter = Math.max(mostProbable1, mostProbable2);
  const base = 3 * hotter;
  const inRange = threshold <= SPAN_LIMIT * hotter;
  return {
    gas: molar,
    mass,
    first,
    second,
    ratio: second / first,
    mostProbable1,
    mostProbable2,
    peak: Math.max(maxwellDensity(mostProbable1, temperature1, mass), maxwellDensity(mostProbable2, temperature2, mass)),
    inRange,
    xMax: speedAxisMax(inRange ? Math.max(base, 1.15 * threshold) : base),
  };
}

/** A ratio of fractions: plain number, or scientific notation when it is very large or very small. */
function ratioValue(ratio: number): string {
  if (ratio >= 1000 || ratio < 0.01) return formatSci(ratio, 2);
  return formatNumber(ratio, ratio >= 100 ? 0 : ratio >= 10 ? 1 : 2);
}

/** A fraction (0..1) as a percentage without the percent sign: never "NaN" and never "0" for a nonzero value. */
function percentValue(fraction: number): string {
  const p = 100 * fraction;
  if (p === 0) return '0';
  if (p >= 99.95) return '> 99,9';
  if (p >= 10) return formatNumber(p, 2);
  if (p >= 1) return formatNumber(p, 3);
  if (p >= 0.001) return formatNumber(p, 2 - Math.floor(Math.log10(p))); // three significant digits
  return formatSci(p, 1);
}

export function createScene(host: HTMLElement): Scene<DistributionValues> {
  const { root, svg } = mountSvg(host, 'Dua kurva sebaran laju molekul gas pada dua suhu, dengan daerah ekor di atas laju ambang berarsir');
  appendAxisTitles(svg);

  const thresholdLabel = svgEl('text', { class: 'gs-strong gs-halo', y: PLOT.y - 6 });
  const title = svgEl('text', { class: 'gs-strong', x: 10, y: 16 });
  const legendHead = svgEl('text', { class: 'gs-muted gs-halo', x: PLOT.x + PLOT.width - 4, y: PLOT.y + 14, 'text-anchor': 'end' }, 'Fraksi molekul dengan laju di atas v₀:');
  const legend = [COLORS.first, COLORS.second].map((color, i) =>
    svgEl('text', { class: 'gs-strong gs-halo', style: `fill:${color}`, x: PLOT.x + PLOT.width - 4, y: PLOT.y + 30 + i * 15, 'text-anchor': 'end' }),
  );
  const ratioLine = svgEl('text', { class: 'gs-strong', x: 10, y: 262 });
  const temperatureLine = svgEl('text', { class: 'gs-text', x: 10, y: 277 });
  svg.append(
    title, thresholdLabel, legendHead, ...legend, ratioLine, temperatureLine,
    svgEl('text', { class: 'gs-muted', x: 10, y: 292 }, 'Fraksi = luas daerah berarsir di kanan v₀ (luas seluruh kurva = 1).'),
  );

  const picture = createPicture3d(svg, { ...PLOT_CAMERA }, (view) => {
    const depth = 2 * ROW + GAP;
    const plot = createPlot(view, plotRange(calc.xMax, calc.peak), depth);
    plot.axes();
    const rows = [
      { temperature: values.temperature1, color: COLORS.first },
      { temperature: values.temperature2, color: COLORS.second },
    ].sort((a, b) => a.temperature - b.temperature); // the colder, higher curve stands behind
    rows.forEach(({ temperature, color }, i) => {
      const row = { temperature, mass: calc.mass, z: i === 0 ? -ROW - GAP : 0, depth: ROW, color, bias: i === 0 ? -600 : 0 };
      plot.hump({ ...row, opacity: i === 0 ? 0.75 : 0.6 });
      plot.hump({ ...row, from: values.threshold, color, bias: row.bias + 100 });
    });
    if (!calc.inRange) return;
    const [x] = plot.at(values.threshold, 0);
    view.face([[x, 0, 0], [x, PLOT.height, 0], [x, PLOT.height, -depth], [x, 0, -depth]], '#e2e8f0', { opacity: 0.18, bias: 300 });
    view.line([[x, 0, 0], [x, PLOT.height, 0]], '#e2e8f0', 1.5, { dash: '4 3', bias: 300 });
  }, 'gs-halo', PLOT_LIMITS);

  let values: DistributionValues;
  let calc: ReturnType<typeof computeDistribution>;
  let readoutNow: Readout;

  function makeReadout(): Readout {
    const ratioText = ratioValue(calc.ratio);
    return {
      formulaHtml:
        'Fraksi (v &gt; v<sub>0</sub>) = erfc(x/√2) + √(2/π) x e<sup>−x²/2</sup>,  x = v<sub>0</sub> / √(kT/m)<br>' +
        `T<sub>1</sub> = ${formatNumber(values.temperature1, 0)} K: <b>${percentValue(calc.first)} %</b>,  T<sub>2</sub> = ${formatNumber(values.temperature2, 0)} K: <b>${percentValue(calc.second)} %</b>,  perbandingan = <b>${ratioText}</b>`,
      items: [
        { label: 'Gas', value: gasLabel(calc.gas) },
        { label: 'Laju ambang (v₀)', value: formatNumber(values.threshold, 0), unit: 'm/s' },
        { label: 'Suhu pertama (T₁)', value: formatNumber(values.temperature1, 0), unit: 'K' },
        { label: 'Suhu kedua (T₂)', value: formatNumber(values.temperature2, 0), unit: 'K' },
        { label: 'Laju paling mungkin pada T₁', value: formatNumber(calc.mostProbable1, 1), unit: 'm/s' },
        { label: 'Laju paling mungkin pada T₂', value: formatNumber(calc.mostProbable2, 1), unit: 'm/s' },
        { label: 'Fraksi di atas v₀ pada T₁', value: percentValue(calc.first), unit: '%' },
        { label: 'Fraksi di atas v₀ pada T₂', value: percentValue(calc.second), unit: '%' },
        { label: 'Fraksi pada T₂ dibanding fraksi pada T₁', value: ratioText, unit: 'kali' },
      ],
      note:
        (values.temperature1 === values.temperature2 ? 'Kedua suhu sama, jadi kedua kurva sama persis (digambar satu di belakang yang lain) dan perbandingannya 1. ' : '') +
        (calc.inRange ? '' : 'Laju ambang v₀ berada jauh di kanan daerah yang digambar (panah di tepi kanan); fraksinya tetap dihitung dari rumus. ') +
        'Suhu yang lebih tinggi menggeser puncak ke laju yang lebih besar dan melebarkan kurva (luasnya tetap 1). Fraksi molekul yang melewati laju ambang tinggi berubah jauh lebih besar daripada perbandingan suhunya: perubahannya eksponensial, bukan sebanding. ' +
        'Karena itu laju reaksi dan penguapan sangat peka terhadap suhu. Angka-angka ini hasil model gas ideal; gas nyata menyimpang dari sebaran ini.',
      done: true,
    };
  }

  return {
    update(next: DistributionValues): Readout {
      values = next;
      calc = computeDistribution(values);
      picture.redraw();
      const temperatures = [values.temperature1, values.temperature2];
      temperatures.forEach((temperature, i) => {
        legend[i].textContent = `T${i === 0 ? '₁' : '₂'} = ${formatNumber(temperature, 0)} K: ${percentValue(i === 0 ? calc.first : calc.second)} %`;
      });
      const lineX = calc.inRange ? PLOT.x + (values.threshold / calc.xMax) * PLOT.width : PLOT.x + PLOT.width;
      const labelText = `v₀ = ${formatNumber(values.threshold, 0)} m/s`;
      const farRight = lineX > PLOT.x + PLOT.width - 80;
      thresholdLabel.textContent = calc.inRange ? labelText : `${labelText} (di luar grafik) →`;
      thresholdLabel.setAttribute('x', (farRight ? Math.min(lineX + 2, PLOT.x + PLOT.width) : lineX).toFixed(1));
      thresholdLabel.setAttribute('text-anchor', farRight ? 'end' : 'middle');
      title.textContent = `${gasLabel(calc.gas)}: sebaran laju pada ${formatNumber(values.temperature1, 0)} K dan ${formatNumber(values.temperature2, 0)} K`;
      ratioLine.textContent = `Fraksi pada T₂ / fraksi pada T₁ = ${ratioValue(calc.ratio)}`;
      temperatureLine.textContent = `Perbandingan suhu T₂ / T₁ = ${formatNumber(values.temperature2 / values.temperature1, 2)}`;
      readoutNow = makeReadout();
      return readoutNow;
    },
    tick(): Readout {
      return readoutNow;
    },
    reset(): void {
      picture.resetView();
      if (values) picture.redraw();
    },
    destroy(): void {
      root.remove();
    },
  };
}
