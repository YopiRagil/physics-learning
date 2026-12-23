// Dasar level: water through a pipe that narrows. Continuity: A1 v1 = A2 v2.
// Dots move at the real speed v = Q / A(x); the clock runs in real time.
import { circleArea, flowRate, velocityFromFlow } from '../../../core/physics/flow';
import { formatFixed, formatNumber } from '../../../core/format';
import { arc, createPicture3d, floor } from '../../../core/picture3d';
import { svgEl } from '../../../core/svg';
import type { Readout, Scene } from '../../../core/types';
import type { Vec3 } from '../../../core/view3d';
import { PIPE, SECTION_X, createPipe, xPx } from './pipe';
import { liquidColor, mountSvg } from './view';

const FLOOR = -74; // height of the ground; the axis of the pipe is at 0, px
const ARROW_PX_PER_MS = 8.8; // arrow length per m/s of speed (12.5 m/s, the fastest case, is 110 px)
const ARROW_MAX = 110;

/** Slider values of the dasar level (keys are the slider ids in manifest.ts). */
export interface ContinuityValues {
  v1: number;
  d2: number;
}

/** Result of computeContinuity. Areas in m^2, flow in m^3/s, speeds in m/s. */
export interface ContinuityResult {
  a1: number;
  a2: number;
  flow: number;
  v1: number;
  v2: number;
}

/** Pure physics for this scene: v1 in m/s, d2 (narrow diameter) in cm. Areas in m^2, flow in m^3/s. */
export function computeContinuity({ v1, d2 }: ContinuityValues): ContinuityResult {
  const a1 = circleArea(PIPE.wideDiameter / 100);
  const a2 = circleArea(d2 / 100);
  const flow = flowRate(a1, v1);
  return { a1, a2, flow, v1, v2: velocityFromFlow(flow, a2) };
}

const cm2 = (area: number): string => formatNumber(area * 1e4, 1);

export function createScene(host: HTMLElement): Scene<ContinuityValues> {
  const { root, svg } = mountSvg(host, 'Pipa yang menyempit dengan titik air yang bergerak lebih cepat di bagian sempit');
  const pipe = createPipe({ y: 0, pxPerCm: 2.6 });
  svg.append(
    svgEl('text', { class: 'fd-muted', x: PIPE.x0, y: 22 }, 'Air tawar mengalir ke kanan'),
    svgEl('text', { class: 'fd-muted', x: 200, y: 298, 'text-anchor': 'middle' }, 'Pipa 8 m; diameter diperbesar. Titik = kecepatan nyata.'),
  );

  let values: ContinuityValues | null = null;
  let calc: ContinuityResult | null = null;

  const picture = createPicture3d(svg, { cx: 200, cy: 158, scale: 1, yaw: -0.2, pitch: 0.25 }, (view) => {
    if (!values || !calc) return;
    floor(view, -185, 185, FLOOR, 90, '#334155');
    for (const x of [0.6, 7.4]) {
      const under = -pipe.radius(x);
      view.box([xPx(x), (FLOOR + under) / 2, 0], [10, under - FLOOR, 30], '#475569', { bias: -600 });
    }
    pipe.draw(view);
    for (const name of ['wide', 'narrow'] as const) {
      const wide = name === 'wide';
      const [x, r] = [xPx(SECTION_X[name]), pipe.radius(SECTION_X[name])];
      const [speed, area, index] = wide ? [calc.v1, calc.a1, '1'] : [calc.v2, calc.a2, '2'];
      // the cross-section whose area counts
      const rim = arc([0, 0, 0], r).map(([c, s]): Vec3 => [x, s, c]);
      view.face(rim, '#4ade80', { opacity: 0.45, bias: 320 });
      view.line(rim, '#4ade80', 1.6, { bias: 330 });
      const length = Math.min(ARROW_MAX, speed * ARROW_PX_PER_MS);
      view.arrow([x - length / 2, 48, 0], [x + length / 2, 48, 0], '#facc15', 5, { bias: 500 });
      view.label([x, 48, 0], 'fd-strong', `v_${index} = ${formatFixed(speed, 2)} m/s`, { dy: -14 });
      view.label([x, -30, 0], 'fd-text', `A_${index} = ${cm2(area)} cm²`, { dy: 16 });
      view.label([x, -30, 0], 'fd-muted', `d = ${formatNumber(wide ? PIPE.wideDiameter : values.d2, 0)} cm`, { dy: 30 });
    }
  }, 'fd-halo', { yaw: 0.5, pitch: [0.1, 0.55] });

  function readout(calc: ContinuityResult): Readout {
    return {
      formulaHtml:
        'A<sub>1</sub> · v<sub>1</sub> = A<sub>2</sub> · v<sub>2</sub><br>' +
        `${cm2(calc.a1)} cm² · ${formatFixed(calc.v1, 2)} m/s = ${cm2(calc.a2)} cm² · <b>${formatFixed(calc.v2, 2)}</b> m/s`,
      items: [
        { label: 'Debit (Q = A · v)', value: formatFixed(calc.flow * 1000, 2), unit: 'L/s' },
        { label: 'Luas bagian lebar (A₁)', value: cm2(calc.a1), unit: 'cm²' },
        { label: 'Luas bagian sempit (A₂)', value: cm2(calc.a2), unit: 'cm²' },
        { label: 'Kecepatan di bagian lebar (v₁)', value: formatFixed(calc.v1, 2), unit: 'm/s' },
        { label: 'Kecepatan di bagian sempit (v₂)', value: formatFixed(calc.v2, 2), unit: 'm/s' },
        { label: 'Perbandingan v₂ / v₁', value: formatFixed(calc.v2 / calc.v1, 2), unit: '' },
      ],
      note: 'Air tidak bisa menumpuk atau hilang di dalam pipa, jadi volume yang lewat tiap detik sama di semua bagian. Bagian yang lebih sempit dilewati lebih cepat. Tekan Mulai untuk melihat aliran (1 detik di layar = 1 detik sebenarnya).',
    };
  }

  return {
    update(next) {
      values = next;
      calc = computeContinuity(next);
      pipe.setGeometry({ narrow: next.d2, flow: calc.flow, color: liquidColor('air') });
      picture.redraw();
      return readout(calc);
    },
    tick(dt) {
      pipe.tick(dt);
      picture.redraw();
      // tick() is only called after update(), so calc is set.
      return readout(calc as ContinuityResult);
    },
    reset() {
      pipe.reset();
      picture.resetView();
      picture.redraw();
    },
    destroy() {
      root.remove();
    },
  };
}
