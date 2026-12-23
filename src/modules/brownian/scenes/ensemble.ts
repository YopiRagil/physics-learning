// Dasar level: 60 particles start at one point and spread by Brownian motion. The walks are simulated once per slider setting
// with a fixed seed (240 Gaussian steps from 0 to T) and the animation interpolates between the steps. The particles are balls
// on a round dish of liquid seen obliquely from above; the motion is two-dimensional, along the surface. The dashed circle has the
// theoretical rms radius sqrt(4 D t). One run lasts 12 s on screen, then the clock stops (Mulai/Ulang). The stage scale follows the
// farthest particle, so the picture looks alike for every setting and the scale bar carries the size.
import { diffusionCoefficient, rmsDisplacement, seededRandom, simulateWalk, type Walk } from '../../../core/physics/brownian';
import { arc, createPicture3d } from '../../../core/picture3d';
import { svgEl } from '../../../core/svg';
import type { Readout, Scene } from '../../../core/types';
import type { Vec3 } from '../../../core/view3d';
import { COLORS, SEED, diffusionFormula, dish, fixed, fluidById, line, mountSvg, num, pathData, rich, scaleBar, sig, toUm, toUm2 } from './view';

export interface EnsembleValues {
  /** Particle radius, um. */
  radius: number;
  fluid: string;
  /** Total physical time T, s. */
  time: number;
}

const COUNT = 60;
const STEPS = 240;
const RUN_SECONDS = 12;
/** The particle whose trail is drawn. */
const TRACKED = 0;

const DISH = { x: 128, y: 140, radius: 113 };
const GRAPH = { x: 284, y: 142, w: 104, h: 100 };

export function createScene(host: HTMLElement): Scene<EnsembleValues> {
  const { root, svg } = mountSvg(
    host,
    'Enam puluh partikel mulai dari satu titik lalu menyebar acak; lingkaran putus-putus berjari-jari akar 4Dt membesar makin lambat',
  );
  const backdrop = svgEl('g');
  const layer = svgEl('g');
  svg.append(backdrop, layer);
  const picture = createPicture3d(svg, { cx: DISH.x, cy: DISH.y, scale: 1, yaw: 0, pitch: 0.85 }, (view) => {
    dish(view, DISH.radius);
    const place = (p: { x: number; y: number }, height = 0): Vec3 => [p.x * scale, height, -p.y * scale];
    view.line([[-6, 0, 0], [6, 0, 0]], '#94a3b8', 1, { bias: -400 });
    view.line([[0, 0, -6], [0, 0, 6]], '#94a3b8', 1, { bias: -400 });
    const now = positions(t);
    const own = walks[TRACKED];
    const steps = Math.floor((t / values.time) * STEPS + 1e-9);
    const trail = Array.from({ length: steps + 1 }, (_, i) => place({ x: own.x[i], y: own.y[i] }));
    view.line([...trail, place(now[TRACKED])], COLORS.tracked, 1.3, { opacity: 0.9, bias: -300 });
    if (t > 0) view.line(arc([0, 0, 0], rmsDisplacement(diffusion, t, 2) * scale, 0, 2 * Math.PI, 'level'), COLORS.theory, 1.8, { dash: '5 4', bias: -200 });
    now.forEach((p, i) => (i === TRACKED ? view.ball(place(p, 4), 4.4, COLORS.tracked, { bias: 300 }) : view.ball(place(p, 3), 3.2, COLORS.particle)));
  }, 'bw-halo');

  let values: EnsembleValues = { radius: 0.5, fluid: 'water', time: 10 };
  let diffusion = 1;
  let walks: Walk[] = [];
  let sampleRms: number[] = []; // sample rms radius at every step, m
  let finalRadius = 1;
  let scale = 1; // px per metre
  let graphTop = 1; // m
  let t = 0; // physical seconds

  function setup(): void {
    diffusion = diffusionCoefficient(values.radius * 1e-6, fluidById(values.fluid).viscosity);
    const random = seededRandom(SEED);
    walks = Array.from({ length: COUNT }, () => simulateWalk(diffusion, values.time / STEPS, STEPS, random));
    sampleRms = Array.from({ length: STEPS + 1 }, (_, i) => rms(walks.map((w) => ({ x: w.x[i], y: w.y[i] }))));
    finalRadius = rmsDisplacement(diffusion, values.time, 2);
    const farthest = Math.max(...walks.flatMap((w) => w.x.map((x, i) => Math.hypot(x, w.y[i]))));
    scale = (DISH.radius - 6) / farthest;
    graphTop = 1.12 * Math.max(finalRadius, ...sampleRms);
    drawBackdrop();
  }

  function rms(points: { x: number; y: number }[]): number {
    return Math.sqrt(points.reduce((sum, p) => sum + p.x * p.x + p.y * p.y, 0) / points.length);
  }

  /** Positions at physical time `time`, interpolated between the simulated steps. */
  function positions(time: number): { x: number; y: number }[] {
    const s = Math.min(STEPS, (time / values.time) * STEPS);
    const i = Math.min(STEPS - 1, Math.floor(s));
    const f = s - i;
    return walks.map((w) => ({ x: w.x[i] + f * (w.x[i + 1] - w.x[i]), y: w.y[i] + f * (w.y[i + 1] - w.y[i]) }));
  }

  const gx = (time: number): number => GRAPH.x + (time / values.time) * GRAPH.w;
  const gy = (radius: number): number => GRAPH.y + GRAPH.h - (radius / graphTop) * GRAPH.h;

  function theoryPath(until: number): string {
    const pts = [];
    for (let k = 0; k <= 60; k++) {
      const time = until * (k / 60) ** 2; // denser near 0, where the square root is steep
      pts.push({ x: gx(time), y: gy(rmsDisplacement(diffusion, time, 2)) });
    }
    return pathData(pts);
  }

  function drawBackdrop(): void {
    backdrop.replaceChildren();
    const fluid = fluidById(values.fluid);
    rich(backdrop, 'bw-strong', 8, 14, `60 partikel, r = ${fixed(values.radius, 1)} µm, cairan: ${fluid.name.toLowerCase()}`);
    rich(backdrop, 'bw-small', 8, 27, 'cawan cairan dilihat miring dari atas');
    scaleBar(backdrop, 12, 274, scale, 90);
    const ratio = values.time / RUN_SECONDS;
    rich(backdrop, 'bw-small', 8, 293, `1 detik animasi = ${sig(ratio)} s waktu nyata. Ukuran titik tidak berskala.`);
    // radius against time
    rich(backdrop, 'bw-small', 262, GRAPH.y - 8, 'jari-jari sebaran terhadap t');
    line(backdrop, 'bw-axis', GRAPH.x, GRAPH.y, GRAPH.x, GRAPH.y + GRAPH.h);
    line(backdrop, 'bw-axis', GRAPH.x, GRAPH.y + GRAPH.h, GRAPH.x + GRAPH.w, GRAPH.y + GRAPH.h);
    const ghost = svgEl('path', { class: 'bw-dash', d: theoryPath(values.time), stroke: COLORS.theory, opacity: 0.4 });
    backdrop.append(ghost);
    rich(backdrop, 'bw-small', 392, gy(finalRadius) - 5, `${sig(toUm(finalRadius))} µm`, 'end', COLORS.theory);
    rich(backdrop, 'bw-small', GRAPH.x, GRAPH.y + GRAPH.h + 12, '0');
    rich(backdrop, 'bw-small', GRAPH.x + GRAPH.w, GRAPH.y + GRAPH.h + 12, `${num(values.time, 0)} s`, 'end');
  }

  function draw(): number {
    const now = positions(t);
    const sample = rms(now);
    const theory = rmsDisplacement(diffusion, t, 2);
    const steps = Math.floor((t / values.time) * STEPS + 1e-9);
    picture.redraw();

    layer.replaceChildren();
    rich(layer, 'bw-strong', 262, 34, `t = ${sig(t)} s`);
    rich(layer, 'bw-muted', 262, 52, 'teori √(4Dt):', 'start', COLORS.theory);
    rich(layer, 'bw-text', 262, 66, `${sig(toUm(theory))} µm`);
    rich(layer, 'bw-muted', 262, 84, 'contoh 60 partikel:', 'start', COLORS.particle);
    rich(layer, 'bw-text', 262, 98, `${sig(toUm(sample))} µm`);
    rich(layer, 'bw-small', 262, 114, 'merah muda: jejak 1 partikel', 'start', COLORS.tracked);
    if (t > 0) {
      const curve = sampleRms.slice(0, steps + 1).map((r, i) => ({ x: gx((i / STEPS) * values.time), y: gy(r) }));
      curve.push({ x: gx(t), y: gy(sample) });
      layer.append(
        svgEl('path', { class: 'bw-curve', d: theoryPath(t), stroke: COLORS.theory }),
        svgEl('path', { class: 'bw-curve', d: pathData(curve), stroke: COLORS.particle }),
      );
    }
    return sample;
  }

  function readout(sample: number): Readout {
    const fluid = fluidById(values.fluid);
    const theory = rmsDisplacement(diffusion, t, 2);
    const done = t >= values.time;
    let note =
      'Tiap partikel bergerak acak dan arahnya tidak bisa ditebak, tetapi kumpulannya menyebar teratur: jari-jari sebaran sebanding dengan akar waktu. ' +
      'Jari-jari teori dihitung dari rumus; jari-jari contoh dihitung dari 60 partikel acak di layar, jadi bisa berbeda beberapa persen, kadang lebih dari 10%. ' +
      'Skala gambar menyesuaikan jari-jari akhir, jadi bandingkan batang skala ketika slider diubah. ' +
      'Undian komputernya selalu sama, sehingga gerak tiap partikel terulang persis; pada partikel sungguhan geraknya tidak pernah terulang.';
    if (t === 0) note = `Tekan Mulai untuk melepas partikel. ${note}`;
    if (done) note = `Selesai. ${note}`;
    return {
      formulaHtml:
        `${diffusionFormula(values.radius, fluid, diffusion)}<br>` +
        `jari-jari teori = √(4 D t) = √(4 × ${sig(toUm2(diffusion))} × ${sig(t)}) = <b>${sig(toUm(theory))} µm</b>`,
      items: [
        { label: 'Cairan', value: fluid.name },
        { label: 'Viskositas (η)', value: num(fluid.viscosity, 3), unit: 'Pa·s' },
        { label: 'Waktu berjalan (t)', value: sig(t), unit: 's' },
        { label: 'Koefisien difusi (D)', value: sig(toUm2(diffusion)), unit: 'µm²/s' },
        { label: 'Jari-jari teori √(4Dt)', value: sig(toUm(theory)), unit: 'µm' },
        { label: 'Jari-jari rms contoh 60 partikel', value: sig(toUm(sample)), unit: 'µm' },
        { label: 'Jari-jari teori di akhir (t = T)', value: sig(toUm(finalRadius)), unit: 'µm' },
        { label: 'Waktu nyata per detik animasi', value: sig(values.time / RUN_SECONDS), unit: 's' },
      ],
      note,
      done,
    };
  }

  return {
    update(next: EnsembleValues) {
      values = next;
      t = 0;
      setup();
      return readout(draw());
    },
    tick(dt: number) {
      t = Math.min(values.time, t + (dt * values.time) / RUN_SECONDS);
      return readout(draw());
    },
    reset() {
      t = 0;
      picture.resetView();
      if (walks.length) draw();
    },
    destroy() {
      root.remove();
    },
  };
}
