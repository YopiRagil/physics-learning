// Menengah level: the Maxwell-Boltzmann speed distribution of one gas at one temperature. Three markers show the most
// probable speed v_mp, the mean speed and the rms speed (always v_mp < mean < rms); the mean kinetic energy (3/2) k T
// is the same for every gas at the same temperature. Static scene: the curve is the front of
// a solid 3D shape that the learner can turn; it redraws when a slider changes.
import { formatFixed, formatNumber, formatSci } from '../../../core/format';
import { ELEMENTARY_CHARGE } from '../../../core/physics/constants';
import { GASES, maxwellDensity, meanKineticEnergy, meanSpeed, moleculeMass, mostProbableSpeed, vrms } from '../../../core/physics/gas';
import { createPicture3d } from '../../../core/picture3d';
import { svgEl } from '../../../core/svg';
import type { Readout, Scene } from '../../../core/types';
import { PLOT, PLOT_CAMERA, PLOT_LIMITS, appendAxisTitles, createPlot, gasLabel, mountSvg, plotRange, speedAxisMax } from './view';

const COLORS = { curve: '#38bdf8', mostProbable: '#a3e635', mean: '#facc15', rms: '#f472b6' };
const LEGEND = { x: 240, firstY: PLOT.y + 14, rowHeight: 15 };
const DEPTH = 30; // px, thickness of the solid under the curve

/** Slider values of this level (keys are the slider ids in the manifest). */
export interface KineticValues {
  /** id of a gas in GASES */
  gas: string;
  /** K */
  temperature: number;
}

/** Pure physics for this scene: temperature in K. */
export function computeKinetic({ gas, temperature }: KineticValues) {
  const molar = GASES[gas];
  const mass = moleculeMass(molar.molarMass);
  const mostProbable = mostProbableSpeed(temperature, mass);
  const energy = meanKineticEnergy(temperature);
  return {
    gas: molar,
    mass,
    mostProbable,
    mean: meanSpeed(temperature, mass),
    rms: vrms(temperature, mass),
    energy,
    energyEv: energy / ELEMENTARY_CHARGE,
    peak: maxwellDensity(mostProbable, temperature, mass),
    xMax: speedAxisMax(3 * mostProbable),
  };
}

export function createScene(host: HTMLElement): Scene<KineticValues> {
  const { root, svg } = mountSvg(host, 'Kurva sebaran laju molekul gas Maxwell-Boltzmann dengan penanda laju paling mungkin, rata-rata, dan rms');
  appendAxisTitles(svg);

  // The legend of the marker lines sits in the empty upper right of the plot (the curve is low there).
  const markers = [
    { color: COLORS.mostProbable, dash: '2 3', base: 'v', sub: 'mp', key: 'mostProbable' as const },
    { color: COLORS.mean, dash: '7 3', base: 'v̄', sub: '', key: 'mean' as const },
    { color: COLORS.rms, dash: '', base: 'v', sub: 'rms', key: 'rms' as const },
  ].map((def, i) => {
    const y = LEGEND.firstY + i * LEGEND.rowHeight;
    const sample = svgEl('line', { x1: LEGEND.x, x2: LEGEND.x + 18, y1: y - 4, y2: y - 4, stroke: def.color, 'stroke-width': 2, 'stroke-dasharray': def.dash });
    const text = svgEl('text', { class: 'gs-text gs-halo', x: LEGEND.x + 24, y }, def.base);
    if (def.sub) text.append(svgEl('tspan', { 'font-size': '70%', dy: 3 }, def.sub));
    const value = svgEl('tspan', { dy: def.sub ? -3 : 0 });
    text.append(value);
    svg.append(sample, text);
    return { ...def, value };
  });
  const title = svgEl('text', { class: 'gs-strong', x: 10, y: 16 });
  const energyLine = svgEl('text', { class: 'gs-text', x: 10, y: 277 });
  svg.append(
    title,
    svgEl('text', { class: 'gs-strong', x: 10, y: 262 }, 'Energi kinetik translasi rata-rata: (3/2) k T'),
    energyLine,
    svgEl('text', { class: 'gs-muted', x: 10, y: 292 }, 'Sama untuk semua gas pada suhu yang sama; yang berbeda: lajunya.'),
  );

  const picture = createPicture3d(svg, { ...PLOT_CAMERA }, (view) => {
    const plot = createPlot(view, plotRange(calc.xMax, calc.peak), DEPTH);
    plot.axes();
    plot.hump({ temperature: values.temperature, mass: calc.mass, z: 0, depth: DEPTH, color: COLORS.curve });
    for (const { key, color, dash } of markers) {
      const [x, y] = plot.at(calc[key], maxwellDensity(calc[key], values.temperature, calc.mass));
      view.line([[x, 0, 0], [x, PLOT.height, 0]], color, 1.8, { dash, bias: 200 });
      view.line([[x, y, 0], [x, y, -DEPTH]], color, 1.4, { dash, bias: 200 });
    }
  }, 'gs-halo', PLOT_LIMITS);

  let values: KineticValues;
  let calc: ReturnType<typeof computeKinetic>;
  let readoutNow: Readout;

  function makeReadout(temperature: number): Readout {
    const { gas } = calc;
    return {
      formulaHtml:
        'v<sub>mp</sub> = √(2kT/m) &lt; v̄ = √(8kT/πm) &lt; v<sub>rms</sub> = √(3kT/m),  E<sub>k</sub> = (3/2) k T<br>' +
        `m = M / N<sub>A</sub> = ${formatSci(calc.mass, 3)} kg,  <b>v<sub>rms</sub> = ${formatFixed(calc.rms, 1)} m/s</b>,  E<sub>k</sub> = ${formatSci(calc.energy, 3)} J`,
      items: [
        { label: 'Gas', value: gasLabel(gas) },
        { label: 'Suhu (T)', value: formatNumber(temperature, 0), unit: 'K' },
        { label: 'Massa molar (M, dibulatkan)', value: formatNumber(gas.molarMass * 1000, 4), unit: 'g/mol' },
        { label: 'Massa satu molekul (m)', value: formatSci(calc.mass, 3), unit: 'kg' },
        { label: 'Laju paling mungkin (v_mp)', value: formatFixed(calc.mostProbable, 1), unit: 'm/s' },
        { label: 'Laju rata-rata (v̄)', value: formatFixed(calc.mean, 1), unit: 'm/s' },
        { label: 'Laju rms (v_rms)', value: formatFixed(calc.rms, 1), unit: 'm/s' },
        { label: 'Energi kinetik translasi rata-rata (3/2 k T)', value: formatSci(calc.energy, 3), unit: 'J' },
        { label: 'Energi kinetik translasi rata-rata dalam eV', value: formatFixed(calc.energyEv, 4), unit: 'eV' },
      ],
      note:
        'Molekul-molekul tidak bergerak dengan laju yang sama: lajunya tersebar, dan kurva memperlihatkan seberapa banyak molekul pada tiap laju (luas di bawah kurva = 1). ' +
        'Urutannya selalu v_mp < v̄ < v_rms. Pada suhu yang sama semua gas punya energi kinetik rata-rata yang sama; molekul yang lebih ringan harus bergerak lebih cepat untuk mencapainya, sehingga H₂ dan He lebih cepat daripada N₂, O₂, dan CO₂ ' +
        '(itu salah satu alasan gas ringan lebih mudah lolos dari atmosfer, di samping faktor lain). Suhu mengukur energi kinetik rata-rata molekul, bukan banyaknya panas.',
      done: true,
    };
  }

  return {
    update(next: KineticValues): Readout {
      values = next;
      calc = computeKinetic(next);
      picture.redraw();
      for (const marker of markers) marker.value.textContent = `\u00a0= ${formatFixed(calc[marker.key], 1)} m/s`;
      title.textContent = `${gasLabel(calc.gas)} pada ${formatNumber(next.temperature, 0)} K`;
      energyLine.textContent = `= ${formatSci(calc.energy, 3)} J = ${formatFixed(calc.energyEv, 4)} eV pada ${formatNumber(next.temperature, 0)} K`;
      readoutNow = makeReadout(next.temperature);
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
