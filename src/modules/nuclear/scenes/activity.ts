// Lanjut level: pick an isotope, a sample mass and a time in half-lives. The scene shows lambda, the starting number of atoms
// N0, the starting activity A0 = lambda N0, what remains at time t, and the plot of A / A0 = 2^(-t / T) against t / T,
// solid on a board.
// The molar mass is approximated by the mass number (core/physics/nuclear.ts). Played, the time runs from 0 to the
// chosen t while 64 sample nuclei decay at random; the numbers follow the running time.
// This is arithmetic only; the scene makes no claim about radiation safety.
import { formatNumber, formatSci } from '../../../core/format';
import { seededRandom } from '../../../core/physics/brownian';
import { ISOTOPES, SECONDS_PER_YEAR, activity, atomCount, decayConstant, remainingFraction, timeToFraction, type Isotope } from '../../../core/physics/nuclear';
import { BEHIND, createPicture3d } from '../../../core/picture3d';
import { svgEl } from '../../../core/svg';
import type { Readout, Scene } from '../../../core/types';
import { shade, type Vec3, type View3d } from '../../../core/view3d';
import { COLORS, balls, emptyPlaces, mountSvg, quantity, type Box } from './view';

const PLOT: Box = { x: 50, y: 36, width: 336, height: 136 };
const DEPTH = 12; // px, half the depth of the plot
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
  const nuclei = svgEl('g');
  const lines = [218, 233, 248, 263, 278].map((y, i) => svgEl('text', { class: i === 0 ? 'nu-strong' : 'nu-text', x: 10, y }));
  svg.append(
    title,
    nuclei,
    svgEl('text', { class: 'nu-muted', x: PLOT.x + PLOT.width, y: PLOT.y - 6, 'text-anchor': 'end' }, 'A / A₀ = N / N₀'),
    ...lines,
    svgEl('text', { class: 'nu-muted', x: 10, y: 292 }, 'Hitungan aritmetika saja; bukan panduan keselamatan radiasi.'),
  );

  /** World point of a time in half-lives and a fraction, at depth z; the origin is the bottom of the board. */
  const spot = (halfLives: number, fraction: number, z: number): Vec3 => [PLOT.x + (halfLives / X_MAX) * PLOT.width - 200, fraction * PLOT.height, z];

  function drawPlot(view: View3d, calc: ActivityCalc) {
    const [left, right] = [spot(0, 0, 0)[0], spot(X_MAX, 0, 0)[0]];
    view.box([(left + right) / 2, PLOT.height / 2, -DEPTH - 3], [right - left, PLOT.height, 6], '#1e293b', { bias: BEHIND });
    view.box([(left + right) / 2, -2, 0], [right - left, 4, 2 * DEPTH], '#475569', { bias: BEHIND / 2 });
    for (let k = 0; k <= X_MAX; k += 1) {
      view.line([spot(k, 0, -DEPTH), spot(k, 0, DEPTH)], '#94a3b8', 0.8, { bias: BEHIND / 2 + 1 });
      view.label(spot(k, 0, DEPTH), 'nu-muted', String(k), { dy: 15 });
    }
    view.label(spot(X_MAX / 2, 0, DEPTH), 'nu-muted', 't / T½ (waktu dalam waktu paruh)', { dy: 28 });
    for (const value of [0, 0.25, 0.5, 0.75, 1]) {
      if (value > 0) view.line([spot(0, value, -DEPTH), spot(X_MAX, value, -DEPTH)], '#475569', 0.8, { bias: BEHIND / 2 });
      view.label(spot(0, value, -DEPTH), 'nu-muted', formatNumber(value, 2), { dx: -4, dy: 3.5, anchor: 'end' });
    }

    // the curve as a solid band
    const curve = Array.from({ length: 41 }, (_, i) => (X_MAX * i) / 40);
    const edge = (x: number, z: number) => spot(x, remainingFraction(1, x), z);
    curve.slice(1).forEach((x, i) => {
      const steep = remainingFraction(1, curve[i]);
      view.face([edge(curve[i], -5), edge(x, -5), edge(x, 5), edge(curve[i], 5)], shade(COLORS.theory, 0.75 - 0.25 * steep));
    });
    view.line(curve.map((x) => edge(x, 5)), COLORS.theory, 2.5, { bias: 1000 });
    for (let k = 0; k <= X_MAX; k += 1) {
      view.ball(edge(k, 5), 3, COLORS.theory, { bias: 1100 + k });
      view.label(edge(k, 5), 'nu-muted', FRACTION_LABELS[k], { dx: k === X_MAX ? -5 : 5, dy: -6, anchor: k === X_MAX ? 'end' : 'start' });
    }
    view.line([spot(calc.halfLives, calc.fraction, 5), spot(calc.halfLives, 0, 5)], COLORS.highlight, 1.5, { dash: '4 3', bias: 1200 });
    view.line([spot(0, calc.fraction, 5), spot(calc.halfLives, calc.fraction, 5)], COLORS.highlight, 1.5, { dash: '4 3', bias: 1200 });
    view.ball(spot(calc.halfLives, calc.fraction, 5), 5.5, COLORS.highlight, { bias: 1300 });
  }

  function drawSample(view: View3d, halfLives: number) {
    const [whole, fresh, gone]: Vec3[][] = [[], [], []];
    const place = (column: number, row: number): Vec3 => [SAMPLE.x - 200 + column * SAMPLE.step, PLOT.y + PLOT.height - SAMPLE.y - row * SAMPLE.step, 0];
    LIFETIMES.forEach((life, i) => {
      const group = life > halfLives ? whole : halfLives > 0 && halfLives - life < FRESH ? fresh : gone;
      group.push(place(i % SAMPLE.columns, Math.floor(i / SAMPLE.columns)));
    });
    nuclei.replaceChildren();
    emptyPlaces(nuclei, view, gone, 3.8, 1);
    balls(nuclei, view, whole, 4.4, COLORS.theory, 1);
    balls(nuclei, view, fresh, 5, '#ffffff', 1);
    view.label(place(0, 0), 'nu-muted', `contoh ${SAMPLE.count} inti:`, { dx: -10, dy: 5, anchor: 'end' });
    view.label(place(0, 0), 'nu-muted', `tersisa ${whole.length}`, { dx: -10, dy: 19, anchor: 'end' });
  }

  let shown: ActivityCalc;
  const picture = createPicture3d(svg, { cx: 200, cy: PLOT.y + PLOT.height, scale: 1, yaw: 0.1, pitch: 0.15 }, (view) => {
    drawPlot(view, shown);
    drawSample(view, shown.halfLives);
  }, 'nu-halo', { yaw: 0.1, pitch: [0.1, 0.24] });

  let chosen: ActivityValues;
  let time: number | null = null; // s since Mulai; null shows the chosen time

  function render(): Readout {
    const end = chosen.halfLives || X_MAX; // at t = 0 there is nothing to run to: show the whole axis
    const now = time === null ? chosen.halfLives : Math.min(end, time * PACE);
    const calc = computeActivity({ ...chosen, halfLives: now });
    const { isotope, unit } = calc;
    title.textContent = `${isotope.name} (${isotope.symbol}): aktivitas terhadap waktu`;
    shown = calc;
    picture.redraw();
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
      picture.resetView();
      if (chosen) render();
    },
    destroy(): void {
      root.remove();
    },
  };
}
