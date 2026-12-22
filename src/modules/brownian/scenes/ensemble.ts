// Dasar level: 60 particles start at one point and spread by Brownian motion. The walks are simulated once per slider setting
// with a fixed seed (240 Gaussian steps from 0 to T) and the animation interpolates between the steps. The dashed circle has the
// theoretical rms radius sqrt(4 D t). One run lasts 12 s on screen, then the clock stops (Mulai/Ulang). The stage scale follows
// the final radius, so the picture looks alike for every setting and the scale bar carries the size.
import { diffusionCoefficient, rmsDisplacement, seededRandom, simulateWalk, type Walk } from '../../../core/physics/brownian';
import { svgEl } from '../../../core/svg';
import type { Readout, Scene } from '../../../core/types';
import { COLORS, SEED, diffusionFormula, fixed, fluidById, line, mountSvg, num, pathData, px, rich, scaleBar, sig, toUm, toUm2 } from './view';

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

const FIELD = { x: 8, y: 22, size: 240 };
const CX = FIELD.x + FIELD.size / 2;
const CY = FIELD.y + FIELD.size / 2;
/** Half the field in units of the final theoretical radius. */
const HALF_IN_RADII = 2;
const GRAPH = { x: 284, y: 142, w: 104, h: 100 };

export function createScene(host: HTMLElement): Scene<EnsembleValues> {
  const { root, svg } = mountSvg(
    host,
    'Enam puluh partikel mulai dari satu titik lalu menyebar acak; lingkaran putus-putus berjari-jari akar 4Dt membesar makin lambat',
  );
  const backdrop = svgEl('g');
  const trail = svgEl('path', { class: 'bw-curve', stroke: COLORS.tracked, 'stroke-width': 1.2, opacity: 0.85 });
  trail.style.strokeWidth = '1.2';
  const circle = svgEl('circle', { class: 'bw-dash', cx: CX, cy: CY, r: 0, stroke: COLORS.theory });
  const dots = Array.from({ length: COUNT }, (_, i) =>
    svgEl('circle', { r: i === TRACKED ? 3.6 : 2.6, fill: i === TRACKED ? COLORS.tracked : COLORS.particle, stroke: '#0f172a', 'stroke-width': 0.6 }),
  );
  const layer = svgEl('g');
  svg.append(backdrop, trail, circle, ...dots.slice(1), dots[TRACKED], layer);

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
    scale = FIELD.size / 2 / (HALF_IN_RADII * finalRadius);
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
    backdrop.append(svgEl('rect', { class: 'bw-frame', x: FIELD.x, y: FIELD.y, width: FIELD.size, height: FIELD.size, rx: 4 }));
    line(backdrop, 'bw-grid', CX - 6, CY, CX + 6, CY);
    line(backdrop, 'bw-grid', CX, CY - 6, CX, CY + 6);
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
    dots.forEach((dot, i) => {
      dot.setAttribute('cx', px(CX + now[i].x * scale));
      dot.setAttribute('cy', px(CY - now[i].y * scale));
    });
    circle.setAttribute('r', px(theory * scale));
    const steps = Math.floor((t / values.time) * STEPS + 1e-9);
    const own = walks[TRACKED];
    const pts = [];
    for (let i = 0; i <= steps; i++) pts.push({ x: CX + own.x[i] * scale, y: CY - own.y[i] * scale });
    pts.push({ x: CX + now[TRACKED].x * scale, y: CY - now[TRACKED].y * scale });
    trail.setAttribute('d', pathData(pts));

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
      if (walks.length) draw();
    },
    destroy() {
      root.remove();
    },
  };
}
