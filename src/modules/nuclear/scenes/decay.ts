// Dasar level: N0 nuclei as balls on a tray in 3D, each of which decays at its own random moment. The moments come from a fixed-seed generator
// (decayTimes in core/physics/nuclear.ts), so the same settings always give the same picture. The graph shows the smooth law
// N0 * 2^(-t / T) and the stepped curve of this one sample. The run covers five half-lives, scaled to REAL_SECONDS of real time.
import { formatFixed, formatNumber } from '../../../core/format';
import { decayConstant, decayTimes, remainingFraction } from '../../../core/physics/nuclear';
import { createPicture3d, floor } from '../../../core/picture3d';
import { svgEl } from '../../../core/svg';
import type { Readout, Scene } from '../../../core/types';
import type { Vec3 } from '../../../core/view3d';
import { COLORS, REAL_SECONDS, balls, bottomTick, emptyPlaces, frame, leftTick, mountSvg, rateNote, type Box } from './view';

const SEED = 20261218;
const HALF_LIVES = 5; // the run covers this many half-lives
const TRAY = 144; // px, side of the square tray
const PLOT: Box = { x: 222, y: 40, width: 164, height: 146 };

/** Slider values of this level (keys are the slider ids in the manifest). */
export interface DecayValues {
  /** s, model half-life */
  halfLife: number;
  /** number of nuclei, as the choice string "25", "100" or "400" */
  count: string;
}

/** Pure physics for this scene: half-life in s, nucleus count. */
export function computeDecay({ halfLife, count }: DecayValues) {
  const total = Number(count);
  const times = decayTimes(total, halfLife, SEED);
  return {
    total,
    halfLife,
    lambda: decayConstant(halfLife),
    times,
    sorted: [...times].sort((a, b) => a - b),
    duration: HALF_LIVES * halfLife,
  };
}

type DecayCalc = ReturnType<typeof computeDecay>;

/** Signed difference with one decimal, e.g. "+2,5", "−1,0" or "0,0" when it rounds to zero. */
function signed(value: number): string {
  const rounded = Math.round(value * 10) / 10;
  if (rounded === 0) return '0,0';
  return `${rounded > 0 ? '+' : '−'}${formatFixed(Math.abs(rounded), 1)}`;
}

export function createScene(host: HTMLElement): Scene<DecayValues> {
  const { root, svg } = mountSvg(host, 'Kisi inti yang meluruh satu per satu, dengan grafik jumlah inti tersisa terhadap waktu: kurva teori dan kurva sampel');
  const title = svgEl('text', { class: 'nu-strong', x: 10, y: 16 });
  const nuclei = svgEl('g');
  const ticks = svgEl('g');
  const markers = svgEl('g');
  const theoryCurve = svgEl('polyline', { class: 'nu-curve', stroke: COLORS.theory });
  const sampleCurve = svgEl('polyline', { class: 'nu-curve', stroke: COLORS.sample });
  const timeLine = svgEl('line', { y1: PLOT.y, y2: PLOT.y + PLOT.height, stroke: 'var(--c-stage-text)', 'stroke-width': 1, 'stroke-opacity': 0.6 });
  const dot = svgEl('circle', { r: 4, fill: COLORS.sample, stroke: 'var(--c-stage)', 'stroke-width': 1.5 });
  const line1 = svgEl('text', { class: 'nu-strong', x: 10, y: 227 });
  const line2 = svgEl('text', { class: 'nu-text nu-halo', fill: COLORS.theory, x: 10, y: 241 });
  const line3 = svgEl('text', { class: 'nu-text nu-halo', fill: COLORS.sample, x: 10, y: 255 });
  svg.append(
    title,
    nuclei,
    frame(PLOT),
    ticks,
    markers,
    theoryCurve,
    sampleCurve,
    timeLine,
    dot,
    svgEl('text', { class: 'nu-muted', x: PLOT.x, y: PLOT.y - 6 }, 'inti yang tersisa'),
    svgEl('text', { class: 'nu-muted', x: PLOT.x + PLOT.width / 2, y: PLOT.y + PLOT.height + 27, 'text-anchor': 'middle' }, 'waktu t (s)'),
    line1,
    line2,
    line3,
    svgEl('text', { class: 'nu-muted', x: 10, y: 269 }, 'Oranye: hukum N₀·2^(−t/T½). Biru berundak: sampel ini.'),
    svgEl('text', { class: 'nu-muted', x: 10, y: 281 }, 'Bulatan oranye: tiap waktu paruh. Garis tegak: waktu sekarang.'),
    svgEl('text', { class: 'nu-muted', x: 10, y: 293 }, 'Bola biru: belum meluruh. Lingkaran kosong: sudah meluruh.'),
  );

  let values: DecayValues;
  let calc: DecayCalc;
  let shown = -1; // number of remaining nuclei in the picture
  let t = 0;
  let rate = 1;
  let done = false;

  // World origin: the middle of the tray, seen from above.
  const picture = createPicture3d(svg, { cx: 97, cy: 112, scale: 1, yaw: 0.12, pitch: 0.8 }, (view) => {
    const columns = Math.round(Math.sqrt(calc.total));
    const cell = TRAY / columns;
    const radius = cell * 0.38;
    floor(view, -TRAY / 2 - 3, TRAY / 2 + 3, 0, TRAY + 6, '#334155', 0, 8);
    const place = (i: number, height: number): Vec3 => [((i % columns) + 0.5) * cell - TRAY / 2, height, (Math.floor(i / columns) + 0.5) * cell - TRAY / 2];
    const left: Vec3[] = [];
    const gone: Vec3[] = [];
    calc.times.forEach((decayTime, i) => (decayTime > t ? left.push(place(i, radius)) : gone.push(place(i, 0))));
    nuclei.replaceChildren();
    emptyPlaces(nuclei, view, gone, radius, Math.sin(picture.camera.pitch));
    balls(nuclei, view, left, radius, COLORS.sample, columns);
    shown = left.length;
  }, 'nu-halo', { yaw: 0.15, pitch: [0.55, 1.1] });

  const px = (time: number): number => PLOT.x + (time / calc.duration) * PLOT.width;
  const py = (count: number): number => PLOT.y + PLOT.height - (count / calc.total) * PLOT.height;

  /** Number of nuclei that have not decayed at model time `time`. */
  function remainingAt(time: number): number {
    let count = 0;
    for (const decayTime of calc.times) if (decayTime > time) count += 1;
    return count;
  }

  function buildLayout() {
    ticks.replaceChildren();
    markers.replaceChildren();
    for (let k = 0; k <= HALF_LIVES; k += 1) {
      ticks.append(...bottomTick(PLOT, px(k * calc.halfLife), formatNumber(k * calc.halfLife, 0)));
      if (k > 0) {
        markers.append(
          svgEl('line', { class: 'nu-axis', x1: px(k * calc.halfLife), y1: PLOT.y, x2: px(k * calc.halfLife), y2: PLOT.y + PLOT.height, 'stroke-dasharray': '3 3', 'stroke-opacity': 0.5 }),
        );
      }
    }
    for (const value of [0, calc.total / 2, calc.total]) ticks.append(...leftTick(PLOT, py(value), formatNumber(value, 1), value === 0));
    const points: string[] = [];
    for (let i = 0; i <= 100; i += 1) {
      const time = (calc.duration * i) / 100;
      points.push(`${px(time).toFixed(1)},${py(calc.total * remainingFraction(calc.halfLife, time)).toFixed(1)}`);
    }
    theoryCurve.setAttribute('points', points.join(' '));
    for (let k = 0; k <= HALF_LIVES; k += 1) {
      markers.append(
        svgEl('circle', { cx: px(k * calc.halfLife).toFixed(1), cy: py(calc.total * remainingFraction(calc.halfLife, k * calc.halfLife)).toFixed(1), r: 3, fill: 'var(--c-stage)', stroke: COLORS.theory, 'stroke-width': 1.5 }),
      );
    }
  }

  function draw() {
    const remaining = remainingAt(t);
    if (remaining !== shown) picture.redraw();
    const points = [`${px(0).toFixed(1)},${py(calc.total).toFixed(1)}`];
    let left = calc.total;
    for (const decayTime of calc.sorted) {
      if (decayTime > t) break;
      points.push(`${px(decayTime).toFixed(1)},${py(left).toFixed(1)}`);
      left -= 1;
      points.push(`${px(decayTime).toFixed(1)},${py(left).toFixed(1)}`);
    }
    points.push(`${px(t).toFixed(1)},${py(remaining).toFixed(1)}`);
    sampleCurve.setAttribute('points', points.join(' '));
    timeLine.setAttribute('x1', px(t).toFixed(1));
    timeLine.setAttribute('x2', px(t).toFixed(1));
    dot.setAttribute('cx', px(t).toFixed(1));
    dot.setAttribute('cy', py(remaining).toFixed(1));
    const expected = calc.total * remainingFraction(calc.halfLife, t);
    line1.textContent = `t = ${formatFixed(t, 1)} s = ${formatFixed(t / calc.halfLife, 2)} waktu paruh`;
    line2.textContent = `Teori: ${formatFixed(expected, 2)} inti tersisa`;
    line3.textContent = `Sampel: ${remaining} inti tersisa (selisih ${signed(remaining - expected)})`;
  }

  function readout(): Readout {
    const remaining = remainingAt(t);
    const expected = calc.total * remainingFraction(calc.halfLife, t);
    done = t >= calc.duration;
    let note =
      'Setiap inti meluruh pada saat acak yang tidak dapat diramalkan, tetapi kumpulan yang besar mengikuti hukum yang rapi: tiap satu waktu paruh, sisanya menjadi setengah (bukan habis). Sampel kecil menyimpang dari kurva teori; sampel besar mendekatinya. Pengaturan yang sama selalu memberi gambar yang sama, dan mengubah waktu paruh hanya meregangkan sumbu waktu.';
    const rateText = rateNote(rate);
    if (rateText) note = `${note} ${rateText}`;
    if (t === 0) note = `Tekan Mulai untuk melihat inti meluruh satu per satu. ${note}`;
    else if (done) note = `Selesai setelah ${HALF_LIVES} waktu paruh: tersisa ${remaining} inti, sedangkan teori memberi ${formatFixed(expected, 1)}. ${note}`;
    return {
      formulaHtml:
        'N(t) = N<sub>0</sub> · 2<sup>−t/T<sub>½</sub></sup>,  λ = ln 2 / T<sub>½</sub><br>' +
        `λ = 0,6931 / ${formatNumber(calc.halfLife, 0)} = <b>${formatFixed(calc.lambda, 4)}</b> 1/s,  N = ${formatNumber(calc.total, 0)} × 2<sup>−${formatFixed(t / calc.halfLife, 2)}</sup> = <b>${formatFixed(expected, 1)}</b> inti (teori)`,
      items: [
        { label: 'Waktu paruh (T½)', value: formatNumber(calc.halfLife, 0), unit: 's' },
        { label: 'Konstanta peluruhan (λ)', value: formatFixed(calc.lambda, 4), unit: '1/s' },
        { label: 'Jumlah inti awal (N₀)', value: formatNumber(calc.total, 0), unit: 'inti' },
        { label: 'Waktu (t)', value: formatFixed(t, 1), unit: 's' },
        { label: 'Waktu dalam waktu paruh (t / T½)', value: formatFixed(t / calc.halfLife, 2) },
        { label: 'Sisa menurut teori', value: formatFixed(expected, 2), unit: 'inti' },
        { label: 'Sisa pada sampel ini', value: formatNumber(remaining, 0), unit: 'inti' },
        { label: 'Selisih (sampel − teori)', value: signed(remaining - expected), unit: 'inti' },
      ],
      note,
      done,
      progress: t / calc.duration,
    };
  }

  return {
    update(next: DecayValues): Readout {
      values = next;
      calc = computeDecay(values);
      rate = calc.duration / REAL_SECONDS;
      t = 0;
      done = false;
      title.textContent = `Peluruhan ${formatNumber(calc.total, 0)} inti dengan T½ = ${formatNumber(calc.halfLife, 0)} s`;
      buildLayout();
      picture.redraw();
      draw();
      return readout();
    },
    tick(dt: number): Readout {
      if (!done) {
        t = Math.min(calc.duration, t + dt * rate);
        draw();
      }
      return readout();
    },
    reset(): void {
      t = 0;
      done = false;
      picture.resetView();
      if (!values) return;
      picture.redraw();
      draw();
    },
    destroy(): void {
      root.remove();
    },
  };
}
