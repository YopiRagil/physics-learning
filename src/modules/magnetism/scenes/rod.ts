// Lanjut level: a rod pulled by a constant force F along frictionless rails in a magnetic field that points down
// onto the rails (3D picture). Moving at speed v the rod has EMF B l v, the loop current is I = EMF / R, and the magnetic force B I l opposes the
// motion (Lenz), so v(t) = v_t (1 - exp(-t / tau)) with v_t = F R / (B l)^2 and tau = m R / (B l)^2. The rail length shown fits
// the distance travelled in the run; one run lasts 5 s of screen time.
import { railRod } from '../../../core/physics/magnetism';
import { formatFixed, formatNumber } from '../../../core/format';
import { createPicture3d, floor } from '../../../core/picture3d';
import { svgEl } from '../../../core/svg';
import type { Readout, Scene } from '../../../core/types';
import type { Vec3 } from '../../../core/view3d';
import { COLORS, drum, mountSvg, niceStep } from './view';

const LENGTH = 1; // m, rod length, fixed
const MASS = 1; // kg, fixed
const DURATION = 5; // s of screen time (also the width of the graph)
// World px: x along the rails, z toward the viewer, so B points down (-y) onto the rails
const RAIL = { x0: -150, x1: 180, half: 38 };
const ROD_X = { start: -84, end: 132 };
const ROD_Y = 7; // height of the rod on the rails
const PX_PER_N = 8; // arrow length per newton
const PLOT = { x0: 44, x1: 380, yTop: 192, yBottom: 268 };

const xOfT = (t: number): number => PLOT.x0 + (t / DURATION) * (PLOT.x1 - PLOT.x0);

export interface RodValues {
  field: number;
  resistance: number;
  force: number;
}

type RodPhysics = ReturnType<typeof railRod>;

export type RodResult = RodPhysics & { final: ReturnType<RodPhysics['stateAt']> };

/** Pure physics for this scene: field in T, resistance in ohm, force in N. */
export function computeRod({ field, resistance, force }: RodValues): RodResult {
  const rod = railRod({ field, length: LENGTH, resistance, mass: MASS, force });
  return { ...rod, final: rod.stateAt(DURATION) };
}

export function createScene(host: HTMLElement): Scene<RodValues> {
  const { root, svg } = mountSvg(host, 'Batang konduktor ditarik di atas rel dalam medan magnet, dengan grafik kecepatan terhadap waktu');

  const timeLabel = svgEl('text', { class: 'mg-strong', x: 390, y: 18, 'text-anchor': 'end' });

  const picture = createPicture3d(svg, { cx: 200, cy: 98, scale: 1, yaw: 0, pitch: 0.75 }, (view) => {
    const state = calc.stateAt(Math.min(t, DURATION));
    const { x0, x1, half } = RAIL;
    floor(view, -186, 192, -3, 108, '#1f3147');
    for (const z of [-half, half]) drum(view, [x0, 0, z], [x1, 0, z], 2.5, '#94a3b8', { bias: -100 });
    for (const x of [-60, -20, 20, 60, 100, 140]) for (const z of [-20, 20]) view.arrow([x, 36, z], [x, 2, z], COLORS.field, 1.2, { opacity: 0.55 });
    view.label([140, 36, -20], 'mg-strong', 'B', { dx: 10, fill: '#cbd5e1' });
    // resistor between the rails
    for (const side of [-1, 1]) view.line([[x0, 1, side * half], [x0, 5, side * 18]], '#94a3b8', 3);
    drum(view, [x0, 5, -18], [x0, 5, 18], 7, '#e2e8f0');
    view.label([x0, 5, 0], 'mg-strong', 'R', { dx: -14, dy: 4, anchor: 'end' });

    // Distance scale along the near rail: marks at nice distances (the rail length fits this run).
    const end = calc.final.position;
    const step = niceStep(end / 5);
    for (let d = 0; d <= end + 1e-9; d += step) {
      view.line([[rodX(d), -3, half + 5], [rodX(d), -3, half + 12]], '#cbd5e1', 1.2, { bias: -200 });
      view.label([rodX(d), -3, half + 16], 'mg-muted', `${formatNumber(d, 2)}${d === 0 ? ' m' : ''}`, { dy: 13 });
    }

    const x = rodX(state.position);
    drum(view, [x, ROD_Y, -half - 10], [x, ROD_Y, half + 10], 4, COLORS.loop, { bias: 20 });
    const pull = PX_PER_N * values.force;
    view.arrow([x + 5, ROD_Y, 0], [x + 5 + pull, ROD_Y, 0], COLORS.force, 4, { bias: 200 });
    view.label([x + 5 + pull, ROD_Y, 0], 'mg-strong', 'F', { dx: 9, dy: 4, fill: COLORS.force });
    // The drag arrow never reaches back past the current arrows and the resistor.
    const drag = Math.min(PX_PER_N * state.magneticForce, x - 5 + 128);
    if (drag >= 1) view.arrow([x - 5, ROD_Y, 0], [x - 5 - drag, ROD_Y, 0], COLORS.magnetic, 4, { bias: 200 });
    if (drag >= 14) view.label([x - 5 - drag / 2, ROD_Y, 0], 'mg-strong', 'Fₘ', { dy: -8, fill: COLORS.magnetic });

    // Induced current (v x B = -z): away from the viewer through the rod, left along the far rail, toward the viewer through R,
    // right along the near rail.
    if (state.current > 1e-6) {
      const flow = (from: Vec3, to: Vec3) => view.arrow(from, to, COLORS.current, 3, { bias: 210 });
      flow([-98, 5, -half], [-124, 5, -half]);
      flow([-124, 5, half], [-98, 5, half]);
      flow([x, ROD_Y + 4, half], [x, ROD_Y + 4, 8]);
      view.label([-111, 5, -half], 'mg-strong', 'I', { dy: -8, fill: COLORS.current });
    }
  }, 'mg-halo', { yaw: 0.14, pitch: [0.45, 0.95] });

  const curve = svgEl('polyline', { fill: 'none', stroke: COLORS.velocity, 'stroke-width': 2 });
  const asymptote = svgEl('line', { class: 'mg-dim', x1: PLOT.x0, x2: PLOT.x1, y1: PLOT.yTop, y2: PLOT.yTop });
  const asymptoteLabel = svgEl('text', { class: 'mg-muted', x: PLOT.x1, y: PLOT.yTop - 5, 'text-anchor': 'end' });
  const tauLine = svgEl('line', { class: 'mg-dim' });
  const tauLabel = svgEl('text', { class: 'mg-muted', 'text-anchor': 'middle' });
  const dot = svgEl('circle', { r: 4.5, fill: COLORS.force, stroke: '#0b1220', 'stroke-width': 1 });

  const timeTicks = svgEl('g');
  for (let s = 0; s <= DURATION; s += 1) {
    timeTicks.append(
      svgEl('line', { class: 'mg-tick', x1: xOfT(s), y1: PLOT.yBottom, x2: xOfT(s), y2: PLOT.yBottom + 4 }),
      svgEl('text', { class: 'mg-muted', x: xOfT(s), y: PLOT.yBottom + 15, 'text-anchor': 'middle' }, String(s)),
    );
  }

  svg.append(
    svgEl('text', { class: 'mg-muted', x: 10, y: 18 }, 'Batang ditarik di atas rel, B masuk ke bidang rel (ke bawah)'),
    timeLabel,
    svgEl('text', { class: 'mg-muted', x: 10, y: 183 }, 'Kecepatan batang v (m/s)'),
    svgEl('line', { class: 'mg-axis', x1: PLOT.x0, y1: PLOT.yBottom, x2: PLOT.x1, y2: PLOT.yBottom }),
    svgEl('line', { class: 'mg-axis', x1: PLOT.x0, y1: PLOT.yTop - 4, x2: PLOT.x0, y2: PLOT.yBottom }),
    svgEl('text', { class: 'mg-muted', x: PLOT.x0 - 5, y: PLOT.yBottom + 4, 'text-anchor': 'end' }, '0'),
    timeTicks,
    svgEl('text', { class: 'mg-muted', x: PLOT.x1, y: 296, 'text-anchor': 'end' }, 't (s)'),
    asymptote, asymptoteLabel, tauLine, tauLabel, curve, dot,
  );

  // Assigned by the first update(), before anything is drawn.
  let values!: RodValues;
  let calc!: RodResult;
  let t = 0;
  let done = false;

  const speedY = (v: number): number => PLOT.yBottom - (v / calc.terminalSpeed) * (PLOT.yBottom - PLOT.yTop);
  const rodX = (position: number): number => ROD_X.start + (position / calc.final.position) * (ROD_X.end - ROD_X.start);

  function drawStatic(): void {
    const points: string[] = [];
    for (let i = 0; i <= 100; i += 1) {
      const time = (i / 100) * DURATION;
      points.push(`${xOfT(time).toFixed(1)},${speedY(calc.stateAt(time).speed).toFixed(1)}`);
    }
    curve.setAttribute('points', points.join(' '));
    asymptoteLabel.textContent = `vₜ = ${formatFixed(calc.terminalSpeed, 2)} m/s`;
    const showTau = calc.timeConstant <= DURATION;
    tauLine.style.display = showTau ? '' : 'none';
    tauLabel.style.display = showTau ? '' : 'none';
    if (showTau) {
      const x = xOfT(calc.timeConstant);
      const y = speedY(calc.stateAt(calc.timeConstant).speed);
      tauLine.setAttribute('x1', String(x));
      tauLine.setAttribute('x2', String(x));
      tauLine.setAttribute('y1', String(PLOT.yBottom));
      tauLine.setAttribute('y2', String(y));
      tauLabel.setAttribute('x', String(Math.min(PLOT.x1 - 48, Math.max(PLOT.x0 + 48, x)))); // keep the label on the plot; the dashed line stays at τ
      tauLabel.setAttribute('y', String(PLOT.yBottom - 6));
      tauLabel.textContent = `τ = ${formatFixed(calc.timeConstant, 2)} s (63%)`;
    }
  }

  function drawMotion(): void {
    const state = calc.stateAt(Math.min(t, DURATION));
    picture.redraw();
    dot.setAttribute('cx', xOfT(Math.min(t, DURATION)).toFixed(1));
    dot.setAttribute('cy', speedY(state.speed).toFixed(1));
    timeLabel.textContent = `t = ${formatFixed(Math.min(t, DURATION), 2)} s`;
  }

  function readout(): Readout {
    const now = Math.min(t, DURATION);
    const s = calc.stateAt(now);
    done = t >= DURATION;
    const f = (n: number, d = 2): string => formatFixed(n, d);
    const state = done ? 'Gaya magnet sudah ' + (s.netForce < 0.02 * values.force ? 'hampir sama dengan gaya tarik: batang mendekati kecepatan terminal. ' : 'cukup besar tetapi belum sama dengan gaya tarik: kecepatan masih naik. ') : t === 0 ? 'Tekan Mulai untuk menarik batang dari diam. ' : '';
    return {
      formulaHtml:
        'ε = B l v,   I = ε / R,   F<sub>m</sub> = B I l = B² l² v / R<br>' +
        `v<sub>t</sub> = F R / (B l)² = ${f(values.force, 1)} · ${f(values.resistance, 2)} / (${f(values.field, 2)} · ${f(LENGTH, 1)})² = <b>${f(calc.terminalSpeed)}</b> m/s,   τ = m R / (B l)² = <b>${f(calc.timeConstant)}</b> s`,
      items: [
        { label: 'Medan magnet (B)', value: f(values.field), unit: 'T' },
        { label: 'Hambatan (R)', value: f(values.resistance), unit: 'Ω' },
        { label: 'Gaya tarik (F)', value: f(values.force, 1), unit: 'N' },
        { label: 'Kecepatan terminal (vₜ = F R / B² l²)', value: f(calc.terminalSpeed), unit: 'm/s' },
        { label: 'Tetapan waktu (τ = m R / B² l²)', value: f(calc.timeConstant), unit: 's' },
        { label: 'Kecepatan sekarang (v)', value: f(s.speed), unit: 'm/s' },
        { label: 'GGL induksi (ε = B l v)', value: f(s.emf), unit: 'V' },
        { label: 'Arus (I = ε / R)', value: f(s.current), unit: 'A' },
        { label: 'Gaya magnet (Fₘ = B I l)', value: f(s.magneticForce), unit: 'N' },
        { label: 'Daya listrik (I² R)', value: f(s.electricPower), unit: 'W' },
        { label: 'Usaha gaya tarik (F x)', value: f(s.work), unit: 'J' },
        { label: 'Energi kinetik (½ m v²)', value: f(s.kineticEnergy), unit: 'J' },
        { label: 'Panas pada hambatan (F x − ½ m v²)', value: f(s.heat), unit: 'J' },
      ],
      note: `${state}Hukum Lenz: arus induksi mengalir sehingga gaya magnetnya melawan gerak (panah merah). Makin cepat batang, makin besar GGL, arus, dan gaya melawan, sampai gaya itu menyamai gaya tarik dan kecepatan tetap. Usaha gaya tarik tidak hilang: sebagian menjadi energi kinetik, selebihnya menjadi panas di hambatan. Batang 1,0 m dan 1,0 kg, tanpa gesekan dan induktansi diri; panjang rel pada gambar menyesuaikan jarak yang ditempuh.`,
      done,
    };
  }

  return {
    update(next: RodValues) {
      values = next;
      calc = computeRod(values);
      t = 0;
      done = false;
      drawStatic();
      drawMotion();
      return readout();
    },
    tick(dt: number) {
      if (!done) {
        t = Math.min(DURATION, t + dt);
        drawMotion();
      }
      return readout();
    },
    reset() {
      t = 0;
      done = false;
      picture.resetView();
      if (calc) drawMotion();
    },
    destroy() {
      root.remove();
    },
  };
}
