// Menengah level: mean-square displacement; Mulai replays the walk from t = 0 to T. Left: one seeded two-dimensional trajectory (300 steps over T) on a
// 3D dish of liquid with its start, its end and the straight displacement. Right: r^2 against t for that trajectory (jagged), for the average of 40 seeded
// trajectories, and the theory line 4 D t. The shown trajectory is the first of the 40.
import { diffusionCoefficient, meanSquareDisplacement, seededRandom, simulateWalk, type Walk } from '../../../core/physics/brownian';
import { createPicture3d } from '../../../core/picture3d';
import { svgEl } from '../../../core/svg';
import type { Readout, Scene } from '../../../core/types';
import type { Vec3 } from '../../../core/view3d';
import { COLORS, SEED, diffusionFormula, dish, fixed, fluidById, line, mountSvg, niceBelow, num, pathData, rich, scaleBar, sig, stepDigits, toUm2 } from './view';

export interface MsdValues {
  /** Particle radius, um. */
  radius: number;
  fluid: string;
  /** Total time T, s. */
  time: number;
}

const WALKS = 40;
const STEPS = 300;
const DISH = { x: 96, y: 120, radius: 84 };
const PLAY_SECONDS = 12;
const GRAPH = { x: 232, y: 40, w: 156, h: 166 };

export function createScene(host: HTMLElement): Scene<MsdValues> {
  const { root, svg } = mountSvg(
    host,
    'Kiri: jejak acak satu partikel. Kanan: grafik simpangan kuadrat terhadap waktu; satu lintasan bergerigi, rata-rata 40 lintasan mendekati garis teori 4Dt',
  );
  const layer = svgEl('g');
  svg.append(layer);
  const picture = createPicture3d(svg, { cx: DISH.x, cy: DISH.y, scale: 1, yaw: 0, pitch: 0.85 }, (view) => {
    const { single } = samples;
    const last = lastStep();
    dish(view, DISH.radius);
    const place = (i: number, height = 0): Vec3 => [(single.x[i] - middle.x) * scale, height, -(single.y[i] - middle.y) * scale];
    view.line(Array.from({ length: last + 1 }, (_, i) => place(i)), COLORS.particle, 1.2, { bias: -300 });
    view.line([place(0, 4), place(last, 4)], COLORS.tracked, 1.8, { dash: '5 4', bias: 200 });
    view.ball(place(0, 4), 5, COLORS.start, { bias: 300 });
    view.ball(place(last, 4), 5, COLORS.end, { bias: 310 });
  }, 'bw-halo');

  let currentValues: MsdValues;
  let samples: { single: Walk; r2: number[]; mean: number[] };
  /** Steps shown while playing; null shows the whole walk. */
  let played: number | null = null;
  /** Middle of the trajectory (m) and the scale (px per m) that keeps all of it inside the dish. */
  let middle = { x: 0, y: 0 };
  let scale = 1;

  const lastStep = () => Math.min(STEPS, Math.floor(played ?? STEPS));

  function fit({ x, y }: Walk): void {
    middle = { x: (Math.min(...x) + Math.max(...x)) / 2, y: (Math.min(...y) + Math.max(...y)) / 2 };
    scale = (DISH.radius - 8) / Math.max(...x.map((value, i) => Math.hypot(value - middle.x, y[i] - middle.y)));
  }

  /** The walks depend only on the slider values, so they are drawn once per change. */
  function simulate(values: MsdValues): typeof samples {
    const D = diffusionCoefficient(values.radius * 1e-6, fluidById(values.fluid).viscosity);
    const random = seededRandom(SEED);
    const walks = Array.from({ length: WALKS }, () => simulateWalk(D, values.time / STEPS, STEPS, random));
    const single = walks[0];
    const r2 = single.x.map((x, i) => x * x + single.y[i] * single.y[i]);
    const mean = r2.map((_, i) => walks.reduce((sum, w) => sum + w.x[i] * w.x[i] + w.y[i] * w.y[i], 0) / WALKS);
    return { single, r2, mean };
  }

  function render(): Readout {
    const values = currentValues;
    const { r2, mean } = samples;
    const last = lastStep();
    const fluid = fluidById(values.fluid);
    const T = values.time;
    const D = diffusionCoefficient(values.radius * 1e-6, fluid.viscosity);
    const theory = meanSquareDisplacement(D, T, 2);
    // r^2 = slope * t with slope = 4 D; the same average gives an estimate of D
    const slope = meanSquareDisplacement(D, 1, 2);
    const estimate = mean[STEPS] / meanSquareDisplacement(1, T, 2);

    layer.replaceChildren();
    rich(layer, 'bw-strong', 8, 14, 'Jejak satu partikel (contoh)');
    rich(layer, 'bw-small', 8, 26, `${STEPS} langkah selama ${num(T, 0)} s`);
    picture.redraw();
    scaleBar(layer, 12, 218, scale, 80);
    // marker legend under the box
    const legend = [
      { color: COLORS.start, text: 'mulai' },
      { color: COLORS.end, text: last < STEPS ? 'kini' : 'akhir' },
    ];
    legend.forEach((item, i) => {
      layer.append(svgEl('circle', { cx: 16 + i * 52, cy: 235, r: 4, fill: item.color }));
      rich(layer, 'bw-muted', 24 + i * 52, 238.5, item.text);
    });
    line(layer, 'bw-dash', 116, 235, 134, 235, COLORS.tracked);
    rich(layer, 'bw-muted', 139, 238.5, 'simpangan r');

    // graph
    rich(layer, 'bw-strong', 200, 14, 'Simpangan kuadrat terhadap t');
    rich(layer, 'bw-small', 200, 30, 'r² (µm²)');
    const top = 1.05 * Math.max(theory, ...r2, ...mean);
    const gx = (t: number) => GRAPH.x + (t / T) * GRAPH.w;
    const gy = (v: number) => GRAPH.y + GRAPH.h - (v / top) * GRAPH.h;
    const step = niceBelow(toUm2(top) / 2.5);
    for (let v = 0; v <= toUm2(top); v += step) {
      const y = gy(v / 1e12);
      if (v > 0) line(layer, 'bw-grid', GRAPH.x, y, GRAPH.x + GRAPH.w, y);
      rich(layer, 'bw-small', GRAPH.x - 4, y + 3, num(v, stepDigits(step)), 'end');
    }
    line(layer, 'bw-axis', GRAPH.x, GRAPH.y, GRAPH.x, GRAPH.y + GRAPH.h);
    line(layer, 'bw-axis', GRAPH.x, GRAPH.y + GRAPH.h, GRAPH.x + GRAPH.w, GRAPH.y + GRAPH.h);
    rich(layer, 'bw-small', GRAPH.x, GRAPH.y + GRAPH.h + 12, '0', 'middle');
    rich(layer, 'bw-small', GRAPH.x + GRAPH.w / 2, GRAPH.y + GRAPH.h + 12, 't (s)', 'middle');
    rich(layer, 'bw-small', GRAPH.x + GRAPH.w, GRAPH.y + GRAPH.h + 12, num(T, 0), 'end');
    const curve = (data: number[]) => pathData(data.slice(0, last + 1).map((v, i) => ({ x: gx((i / STEPS) * T), y: gy(v) })));
    const jagged = svgEl('path', { class: 'bw-curve', d: curve(r2), stroke: COLORS.particle });
    jagged.style.strokeWidth = '1.1';
    layer.append(
      jagged,
      svgEl('path', { class: 'bw-curve', d: curve(mean), stroke: COLORS.average }),
      svgEl('path', { class: 'bw-dash', d: pathData([{ x: gx(0), y: gy(0) }, { x: gx(T), y: gy(theory) }]), stroke: COLORS.theory }),
    );

    // legend with the values at T
    const rows: [string, string, number][] = [
      ['garis teori 4Dt', COLORS.theory, (theory * last) / STEPS],
      ['rata-rata 40 lintasan (contoh acak)', COLORS.average, mean[last]],
      ['satu lintasan (contoh acak)', COLORS.particle, r2[last]],
    ];
    rich(layer, 'bw-small', 392, 248, `nilai pada t = ${num((T * last) / STEPS, last < STEPS ? 1 : 0)} s`, 'end');
    rows.forEach(([text, color, value], i) => {
      const y = 262 + i * 14;
      line(layer, 'bw-curve', 12, y - 3.5, 30, y - 3.5, color);
      rich(layer, 'bw-muted', 36, y, text);
      rich(layer, 'bw-text', 392, y, `${sig(toUm2(value))} µm²`, 'end');
    });

    return {
      formulaHtml:
        `${diffusionFormula(values.radius, fluid, D)}<br>` +
        `⟨r²⟩ = 4 D T = 4 × ${sig(toUm2(D))} × ${num(T, 0)} = <b>${sig(toUm2(theory))} µm²</b> (dua dimensi)`,
      items: [
        { label: 'Cairan', value: fluid.name },
        { label: 'Jari-jari partikel (r)', value: fixed(values.radius, 1), unit: 'µm' },
        { label: 'Koefisien difusi (D)', value: sig(toUm2(D)), unit: 'µm²/s' },
        { label: 'Kemiringan garis teori (4D)', value: sig(toUm2(slope)), unit: 'µm²/s' },
        { label: 'MSD teori 1 dimensi (2DT)', value: sig(toUm2(meanSquareDisplacement(D, T, 1))), unit: 'µm²' },
        { label: 'MSD teori 2 dimensi (4DT)', value: sig(toUm2(theory)), unit: 'µm²' },
        { label: 'MSD teori 3 dimensi (6DT)', value: sig(toUm2(meanSquareDisplacement(D, T, 3))), unit: 'µm²' },
        { label: 'r² satu lintasan (contoh acak)', value: sig(toUm2(r2[STEPS])), unit: 'µm²' },
        { label: 'Rata-rata r² 40 lintasan (contoh acak)', value: sig(toUm2(mean[STEPS])), unit: 'µm²' },
        { label: 'Taksiran D dari rata-rata contoh', value: sig(toUm2(estimate)), unit: 'µm²/s' },
      ],
      note:
        'Satu lintasan tidak mengikuti garis teori: simpangan kuadratnya naik turun. Rata-rata banyak lintasan mendekati garis 4Dt, dan makin banyak lintasan makin dekat. ' +
        'D, kemiringan, dan MSD teori dihitung dari rumus; nilai berlabel contoh acak berasal dari lintasan yang diundi komputer dan selalu sama karena undiannya memakai benih tetap.',
    };
  }

  return {
    update(next: MsdValues) {
      currentValues = next;
      samples = simulate(next);
      fit(samples.single);
      played = null;
      return render();
    },
    tick(dt) {
      played = Math.min(STEPS, (played ?? 0) + (dt * STEPS) / PLAY_SECONDS);
      return { ...render(), done: played >= STEPS };
    },
    reset() {
      played = null;
      picture.resetView();
      if (currentValues) render();
    },
    destroy() {
      root.remove();
    },
  };
}
