// Lanjut level: a rod pulled by a constant force F along frictionless rails in a magnetic field that points into the
// page. Moving at speed v the rod has EMF B l v, the loop current is I = EMF / R, and the magnetic force B I l opposes the
// motion (Lenz), so v(t) = v_t (1 - exp(-t / tau)) with v_t = F R / (B l)^2 and tau = m R / (B l)^2. The rail length shown fits
// the distance travelled in the run; one run lasts 5 s of screen time.
import { railRod } from '../../../core/physics/magnetism';
import { formatFixed, formatNumber } from '../../../core/format';
import { arrowPoints, svgEl } from '../../../core/svg';
import type { Readout, Scene } from '../../../core/types';
import { COLORS, fieldCrosses, mountSvg, niceStep } from './view';

const LENGTH = 1; // m, rod length, fixed
const MASS = 1; // kg, fixed
const DURATION = 5; // s of screen time (also the width of the graph)
const RAIL = { x0: 40, x1: 390, top: 64, bottom: 118 };
const ROD_X = { start: 112, end: 330 };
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

  const rod = svgEl('line', { y1: RAIL.top - 8, y2: RAIL.bottom + 8, stroke: COLORS.loop, 'stroke-width': 6, 'stroke-linecap': 'round' });
  const pullArrow = svgEl('polygon', { fill: COLORS.force });
  const dragArrow = svgEl('polygon', { fill: COLORS.magnetic });
  const pullLabel = svgEl('text', { class: 'mg-strong mg-halo', fill: COLORS.force, 'text-anchor': 'middle' }, 'F');
  const dragLabel = svgEl('text', { class: 'mg-strong mg-halo', fill: COLORS.magnetic, 'text-anchor': 'middle' }, 'Fₘ');
  pullLabel.style.fill = COLORS.force;
  dragLabel.style.fill = COLORS.magnetic;
  const currentTop = svgEl('polygon', { fill: COLORS.current });
  const currentBottom = svgEl('polygon', { fill: COLORS.current });
  const currentLabel = svgEl('text', { class: 'mg-strong mg-halo', 'text-anchor': 'middle' }, 'I');
  currentLabel.style.fill = COLORS.current;
  const timeLabel = svgEl('text', { class: 'mg-strong', x: 390, y: 18, 'text-anchor': 'end' });
  const railTicks = svgEl('g');
  const resistor = svgEl('polyline', { fill: 'none', stroke: 'var(--c-stage-text)', 'stroke-width': 2, points: '60,64 60,76 53,80 67,88 53,96 67,104 53,108 60,112 60,118' });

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
    svgEl('text', { class: 'mg-muted', x: 10, y: 18 }, 'Batang ditarik di atas rel, B masuk bidang (×)'),
    timeLabel,
    fieldCrosses([30, 66, 102, 138, 174, 210, 246, 282, 318, 354, 388], [42, 91, 152]),
    svgEl('line', { x1: RAIL.x0, y1: RAIL.top, x2: RAIL.x1, y2: RAIL.top, stroke: '#94a3b8', 'stroke-width': 3 }),
    svgEl('line', { x1: RAIL.x0, y1: RAIL.bottom, x2: RAIL.x1, y2: RAIL.bottom, stroke: '#94a3b8', 'stroke-width': 3 }),
    railTicks,
    resistor,
    svgEl('text', { class: 'mg-strong', x: 44, y: 96, 'text-anchor': 'end' }, 'R'),
    currentTop, currentBottom, currentLabel,
    rod, pullArrow, dragArrow, pullLabel, dragLabel,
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
  const rodPx = (position: number): number => ROD_X.start + (position / calc.final.position) * (ROD_X.end - ROD_X.start);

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

    // Distance scale along the bottom rail: ticks at nice distances (the rail length fits this run).
    railTicks.replaceChildren();
    const end = calc.final.position;
    const step = niceStep(end / 5);
    for (let d = 0; d <= end + 1e-9; d += step) {
      const x = rodPx(d);
      railTicks.append(
        svgEl('line', { class: 'mg-tick', x1: x, y1: RAIL.bottom + 2, x2: x, y2: RAIL.bottom + 8 }),
        svgEl('text', { class: 'mg-muted', x, y: RAIL.bottom + 20, 'text-anchor': 'middle' }, `${formatNumber(d, 2)}${d === 0 ? ' m' : ''}`),
      );
    }
  }

  function drawMotion(): void {
    const state = calc.stateAt(Math.min(t, DURATION));
    const x = rodPx(state.position);
    rod.setAttribute('x1', x.toFixed(1));
    rod.setAttribute('x2', x.toFixed(1));
    const y = (RAIL.top + RAIL.bottom) / 2;
    pullArrow.setAttribute('points', arrowPoints(x + 5, y, x + 5 + PX_PER_N * values.force, y, 4));
    pullLabel.setAttribute('x', (x + 5 + (PX_PER_N * values.force) / 2).toFixed(1));
    pullLabel.setAttribute('y', String(y - 9));
    // The drag arrow never reaches back past the current arrows and the resistor (its tail stops at x = 80).
    const drag = Math.min(PX_PER_N * state.magneticForce, x - 5 - 80);
    dragArrow.setAttribute('points', drag < 1 ? '' : arrowPoints(x - 5, y, x - 5 - drag, y, 4));
    dragLabel.style.display = drag < 14 ? 'none' : '';
    dragLabel.setAttribute('x', (x - 5 - drag / 2).toFixed(1));
    dragLabel.setAttribute('y', String(y - 9));

    // Induced current (counterclockwise here): up through the rod, left along the top rail, down through R, right along the
    // bottom rail. The arrows sit at a fixed place next to the resistor, clear of the rod and the force arrows.
    const showCurrent = state.current > 1e-6;
    currentTop.setAttribute('points', showCurrent ? arrowPoints(100, RAIL.top + 11, 76, RAIL.top + 11, 3) : '');
    currentBottom.setAttribute('points', showCurrent ? arrowPoints(76, RAIL.bottom - 11, 100, RAIL.bottom - 11, 3) : '');
    currentLabel.style.display = showCurrent ? '' : 'none';
    currentLabel.setAttribute('x', '88');
    currentLabel.setAttribute('y', String(RAIL.top - 7));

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
      if (calc) drawMotion();
    },
    destroy() {
      root.remove();
    },
  };
}
