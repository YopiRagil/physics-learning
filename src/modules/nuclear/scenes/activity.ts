// Lanjut level: pick an isotope, a sample mass and a time in half-lives. The scene shows lambda, the starting number of atoms
// N0, the starting activity A0 = lambda N0, what remains at time t, and the plot of A / A0 = 2^(-t / T) against t / T.
// The molar mass is approximated by the mass number (core/physics/nuclear.ts). Played, the time runs from 0 to the
// chosen t while 64 sample nuclei decay at random; the numbers follow the running time.
// This is arithmetic only; the scene makes no claim about radiation safety.
import { formatNumber, formatSci } from '../../../core/format';
import { seededRandom } from '../../../core/physics/brownian';
import { ISOTOPES, SECONDS_PER_YEAR, activity, atomCount, decayConstant, remainingFraction, timeToFraction, type Isotope } from '../../../core/physics/nuclear';
import { svgEl } from '../../../core/svg';
import type { Readout, Scene } from '../../../core/types';
import { COLORS, bottomTick, frame, leftTick, mountSvg, quantity, type Box } from './view';

const PLOT: Box = { x: 50, y: 36, width: 336, height: 136 };
const X_MAX = 6; // half-lives on the time axis
/** Half-lives per s while played. */
const PACE = 0.5;
/** Sample nuclei in the empty corner of the plot; each gets a random lifetime in half-lives. */
const SAMPLE = { x: 296, y: 46, columns: 8, count: 64, step: 11 };
const FRESH = 0.25; // half-lives during which a decay is shown in white
const LIFETIMES = (() => {
  const random = seededRandom(20);
  return Array.from({ length: SAMPLE.count }, () => -Math.log2(1 - random()));
})();
const FRACTION_LABELS = ['1', '½', '¼', '⅛', '1/16', '1/32', '1/64'];

/** The natural time unit of each isotope (shown next to the half-life), with its length in s. */
const TIME_UNITS: Record<string, { name: string; seconds: number }> = {
  tc99m: { name: 'jam', seconds: 3600 },
  i131: { name: 'hari', seconds: 86400 },
};
const YEAR_UNIT = { name: 'tahun', seconds: SECONDS_PER_YEAR };

/** Slider values of this level (keys are the slider ids in the manifest). */
export interface ActivityValues {
  /** id of an isotope in ISOTOPES */
  isotope: string;
  /** mg */
  mass: number;
  /** time in half-lives */
  halfLives: number;
}

/** Pure physics for this scene: mass in mg, time in half-lives; results in s, atoms and Bq. */
export function computeActivity({ isotope, mass, halfLives }: ActivityValues) {
  const chosen: Isotope = ISOTOPES.find((i) => i.id === isotope) ?? ISOTOPES[5];
  const unit = TIME_UNITS[chosen.id] ?? YEAR_UNIT;
  const lambda = decayConstant(chosen.halfLife);
  const atoms = atomCount(mass / 1000, chosen.massNumber);
  const fraction = remainingFraction(1, halfLives);
  const startActivity = activity(atoms, chosen.halfLife);
  return {
    isotope: chosen,
    unit,
    mass,
    halfLives,
    lambda,
    atoms,
    startActivity,
    fraction,
    atomsNow: atoms * fraction,
    activityNow: startActivity * fraction,
    time: (halfLives * chosen.halfLife) / unit.seconds,
    timeToOnePercent: (timeToFraction(1, 0.01) * chosen.halfLife) / unit.seconds,
  };
}

type ActivityCalc = ReturnType<typeof computeActivity>;

/** A percentage without the percent sign, e.g. 100, 70,71, 1,563. */
function percentValue(fraction: number): string {
  const p = 100 * fraction;
  return formatNumber(p, p < 10 ? 3 : 2);
}

export function createScene(host: HTMLElement): Scene<ActivityValues> {
  const { root, svg } = mountSvg(host, 'Grafik aktivitas relatif terhadap waktu dalam satuan waktu paruh, dengan titik di setiap waktu paruh dan titik pilihan');
  const title = svgEl('text', { class: 'nu-strong', x: 10, y: 16 });
  const layer = svgEl('g');
  const lines = [218, 233, 248, 263, 278].map((y, i) => svgEl('text', { class: i === 0 ? 'nu-strong' : 'nu-text', x: 10, y }));
  svg.append(
    title,
    frame(PLOT),
    layer,
    svgEl('text', { class: 'nu-muted', x: PLOT.x + PLOT.width, y: PLOT.y - 6, 'text-anchor': 'end' }, 'A / A₀ = N / N₀'),
    svgEl('text', { class: 'nu-muted', x: PLOT.x + PLOT.width / 2, y: PLOT.y + PLOT.height + 27, 'text-anchor': 'middle' }, 't / T½ (waktu dalam waktu paruh)'),
    ...lines,
    svgEl('text', { class: 'nu-muted', x: 10, y: 292 }, 'Hitungan aritmetika saja; bukan panduan keselamatan radiasi.'),
  );

  const px = (halfLives: number): number => PLOT.x + (halfLives / X_MAX) * PLOT.width;
  const py = (fraction: number): number => PLOT.y + PLOT.height - fraction * PLOT.height;

  function drawPlot(calc: ActivityCalc) {
    layer.replaceChildren();
    for (let k = 0; k <= X_MAX; k += 1) layer.append(...bottomTick(PLOT, px(k), String(k)));
    for (const value of [0, 0.25, 0.5, 0.75, 1]) layer.append(...leftTick(PLOT, py(value), formatNumber(value, 2), value === 0));
    const points: string[] = [];
    for (let i = 0; i <= 120; i += 1) {
      const x = (X_MAX * i) / 120;
      points.push(`${px(x).toFixed(1)},${py(remainingFraction(1, x)).toFixed(1)}`);
    }
    layer.append(svgEl('polyline', { class: 'nu-curve', stroke: COLORS.theory, points: points.join(' ') }));
    for (let k = 0; k <= X_MAX; k += 1) {
      const x = px(k);
      const y = py(remainingFraction(1, k));
      layer.append(
        svgEl('circle', { cx: x.toFixed(1), cy: y.toFixed(1), r: 3, fill: 'var(--c-stage)', stroke: COLORS.theory, 'stroke-width': 1.5 }),
        svgEl(
          'text',
          { class: 'nu-muted nu-halo', x: (k === X_MAX ? x - 5 : x + 5).toFixed(1), y: (y - 6).toFixed(1), 'text-anchor': k === X_MAX ? 'end' : 'start' },
          FRACTION_LABELS[k],
        ),
      );
    }
    const cx = px(calc.halfLives);
    const cy = py(calc.fraction);
    layer.append(
      svgEl('line', { x1: cx.toFixed(1), y1: cy.toFixed(1), x2: cx.toFixed(1), y2: PLOT.y + PLOT.height, stroke: COLORS.highlight, 'stroke-width': 1.5, 'stroke-dasharray': '4 3' }),
      svgEl('line', { x1: PLOT.x, y1: cy.toFixed(1), x2: cx.toFixed(1), y2: cy.toFixed(1), stroke: COLORS.highlight, 'stroke-width': 1.5, 'stroke-dasharray': '4 3' }),
      svgEl('circle', { cx: cx.toFixed(1), cy: cy.toFixed(1), r: 5.5, fill: COLORS.highlight, stroke: 'var(--c-stage)', 'stroke-width': 1.5 }),
    );
  }

  function drawSample(halfLives: number) {
    let left = 0;
    LIFETIMES.forEach((life, i) => {
      const intact = life > halfLives;
      if (intact) left += 1;
      const fresh = !intact && halfLives > 0 && halfLives - life < FRESH;
      layer.append(svgEl('circle', {
        cx: SAMPLE.x + (i % SAMPLE.columns) * SAMPLE.step,
        cy: SAMPLE.y + Math.floor(i / SAMPLE.columns) * SAMPLE.step,
        r: fresh ? 5 : 3.8,
        fill: fresh ? '#ffffff' : intact ? COLORS.theory : 'none',
        stroke: intact ? 'none' : 'var(--c-stage-muted)',
        'stroke-opacity': 0.5,
      }));
    });
    layer.append(
      svgEl('text', { class: 'nu-muted', x: SAMPLE.x - 10, y: SAMPLE.y + 5, 'text-anchor': 'end' }, `contoh ${SAMPLE.count} inti:`),
      svgEl('text', { class: 'nu-muted', x: SAMPLE.x - 10, y: SAMPLE.y + 19, 'text-anchor': 'end' }, `tersisa ${left}`),
    );
  }

  let chosen: ActivityValues;
  let time: number | null = null; // s since Mulai; null shows the chosen time

  function render(): Readout {
    const end = chosen.halfLives || X_MAX; // at t = 0 there is nothing to run to: show the whole axis
    const now = time === null ? chosen.halfLives : Math.min(end, time * PACE);
    const calc = computeActivity({ ...chosen, halfLives: now });
    const { isotope, unit } = calc;
    title.textContent = `${isotope.name} (${isotope.symbol}): aktivitas terhadap waktu`;
    drawPlot(calc);
    drawSample(now);
    lines[0].textContent = `${isotope.symbol} · T½ = ${isotope.halfLifeText} · massa ${formatNumber(calc.mass, 0)} mg`;
    lines[1].textContent = `λ = ${formatSci(calc.lambda, 2)} 1/s,  N₀ = ${formatSci(calc.atoms, 2)} atom`;
    lines[2].textContent = `A₀ = λN₀ = ${quantity(calc.startActivity)} Bq`;
    lines[3].textContent = `t = ${formatNumber(calc.halfLives, 1)} T½ = ${quantity(calc.time)} ${unit.name}: tersisa ${percentValue(calc.fraction)} %`;
    lines[4].textContent = `N(t) = ${quantity(calc.atomsNow)} atom,  A(t) = ${quantity(calc.activityNow)} Bq`;
    return {
      formulaHtml:
        'λ = ln 2 / T<sub>½</sub>,  N<sub>0</sub> = (m / M) N<sub>A</sub> (M ≈ A),  A = λN = A<sub>0</sub> · 2<sup>−t/T<sub>½</sub></sup><br>' +
        `${isotope.symbol}: λ = <b>${formatSci(calc.lambda, 2)}</b> 1/s,  A<sub>0</sub> = <b>${quantity(calc.startActivity)}</b> Bq,  A(t) = <b>${quantity(calc.activityNow)}</b> Bq`,
      items: [
        { label: 'Isotop', value: `${isotope.name} (${isotope.symbol})` },
        { label: 'Waktu paruh (T½)', value: isotope.halfLifeText },
        { label: 'Konstanta peluruhan (λ)', value: formatSci(calc.lambda, 3), unit: '1/s' },
        { label: 'Massa sampel (m)', value: formatNumber(calc.mass, 0), unit: 'mg' },
        { label: 'Jumlah atom awal (N₀)', value: formatSci(calc.atoms, 2), unit: 'atom' },
        { label: 'Aktivitas awal (A₀)', value: quantity(calc.startActivity), unit: 'Bq' },
        { label: 'Waktu (t)', value: formatNumber(calc.halfLives, 1), unit: 'waktu paruh' },
        { label: `Waktu (t) dalam ${unit.name}`, value: quantity(calc.time), unit: unit.name },
        { label: 'Bagian yang tersisa (N / N₀ = A / A₀)', value: percentValue(calc.fraction), unit: '%' },
        { label: 'Sisa atom N(t)', value: quantity(calc.atomsNow), unit: 'atom' },
        { label: 'Aktivitas A(t)', value: quantity(calc.activityNow), unit: 'Bq' },
        { label: 'Waktu sampai tersisa 1 %', value: quantity(calc.timeToOnePercent), unit: unit.name },
      ],
      note:
        'Aktivitas A = λN adalah banyaknya peluruhan per detik (1 Bq = 1 peluruhan per detik). Karena λ tetap, A mengecil dengan cara yang sama seperti N, yaitu separuh tiap waktu paruh. Waktu paruh yang lebih pendek berarti λ lebih besar, jadi tiap atom lebih sering meluruh dan aktivitas per atom lebih tinggi. ' +
        'Massa molar didekati dengan nomor massa, dan hanya peluruhan isotop ini yang dihitung (hasil peluruhannya tidak ikut dihitung). Ini hitungan aritmetika; modul ini tidak membahas keselamatan atau dosis radiasi.',
      done: time !== null && now >= end,
    };
  }

  return {
    update(values: ActivityValues): Readout {
      chosen = values;
      time = null;
      return render();
    },
    tick(dt): Readout {
      time = (time ?? 0) + dt;
      return render();
    },
    reset(): void {
      time = null;
      if (chosen) render();
    },
    destroy(): void {
      root.remove();
    },
  };
}
