// Menengah level: Bernoulli in a horizontal pipe. P + rho v^2 / 2 is the same at every section, so where the
// water is faster the pressure is lower. Two stacked bars (pressure, kinetic energy per volume) always reach
// the same total height.
import { STANDARD_ATMOSPHERE } from '../../../core/physics/constants';
import { bernoulliPressure, circleArea, dynamicPressure, flowRate, velocityFromFlow } from '../../../core/physics/flow';
import { formatFixed, formatNumber } from '../../../core/format';
import { createPicture3d } from '../../../core/picture3d';
import { svgEl } from '../../../core/svg';
import type { Readout, Scene } from '../../../core/types';
import { PIPE, SECTION_X, createPipe, xPx } from './pipe';
import { findLiquid, liquidColor, mountSvg } from './view';
import type { Liquid } from './view';

const PIPE_Y = 214; // height of the pipe axis above the foot of the bars, px
const BAR = { width: 62, depth: 40, height: 120 };
const PRESSURE_COLOR = '#38bdf8';
const KINETIC_COLOR = '#fb923c';

/** Slider values of the menengah level (keys are the slider ids in manifest.ts). */
export interface BernoulliValues {
  liquid: string;
  v1: number;
  d2: number;
  pressure: number;
}

/** Result of computeBernoulli. Pressures in Pa, flow in m^3/s, speeds in m/s. */
export interface BernoulliResult {
  fluid: Liquid;
  flow: number;
  v1: number;
  v2: number;
  p1: number;
  p2: number;
  kinetic1: number;
  kinetic2: number;
  total: number;
  valid: boolean;
}

/** Pure physics for this scene: v1 in m/s, d2 in cm, pressure (gauge, wide part) in kPa. Pressures in Pa. */
export function computeBernoulli({ liquid, v1, d2, pressure }: BernoulliValues): BernoulliResult {
  const fluid = findLiquid(liquid);
  if (!fluid) throw new RangeError(`Unknown liquid: ${liquid}`);
  const a1 = circleArea(PIPE.wideDiameter / 100);
  const a2 = circleArea(d2 / 100);
  const flow = flowRate(a1, v1);
  const v2 = velocityFromFlow(flow, a2);
  const p1 = STANDARD_ATMOSPHERE + pressure * 1000;
  const p2 = bernoulliPressure(p1, fluid.density, v1, v2);
  return {
    fluid,
    flow,
    v1,
    v2,
    p1,
    p2,
    kinetic1: dynamicPressure(fluid.density, v1),
    kinetic2: dynamicPressure(fluid.density, v2),
    total: p1 + dynamicPressure(fluid.density, v1),
    valid: p2 > 0,
  };
}

const kPa = (pa: number): string => formatFixed(Math.round(pa) / 1000, 3);
/** Short label: pascals below 1 kPa, otherwise kPa with one decimal. */
const shortPressure = (pa: number): string => (Math.abs(pa) < 1000 ? `${formatNumber(pa, 0)} Pa` : `${formatFixed(pa / 1000, 1)} kPa`);

export function createScene(host: HTMLElement): Scene<BernoulliValues> {
  const { root, svg } = mountSvg(host, 'Pipa yang menyempit dengan batang tekanan dan energi kinetik di bagian lebar dan sempit');
  const pipe = createPipe({ y: PIPE_Y, pxPerCm: 1.7 });
  const totalLabel = svgEl('text', { class: 'fd-text fd-halo', x: 10, y: 108 });
  const cutLabel = svgEl('text', { class: 'fd-muted', x: 200, y: 283, 'text-anchor': 'middle' });
  const legendX = 306;
  svg.append(
    totalLabel,
    cutLabel,
    svgEl('rect', { x: legendX, y: 188, width: 9, height: 9, fill: PRESSURE_COLOR }),
    svgEl('text', { class: 'fd-muted', x: legendX + 13, y: 196 }, 'P (tekanan)'),
    svgEl('rect', { x: legendX, y: 204, width: 9, height: 9, fill: KINETIC_COLOR }),
    svgEl('text', { class: 'fd-muted', x: legendX + 13, y: 212 }, '½ρv² (gerak)'),
    svgEl('text', { class: 'fd-muted', x: 10, y: 14 }, 'Aliran ke kanan'),
    svgEl('text', { class: 'fd-muted', x: 200, y: 297, 'text-anchor': 'middle' }, 'Diameter pipa diperbesar. Tekanan mutlak; skala batang sama.'),
  );

  let calc: BernoulliResult | null = null;

  /** Height (Pa) at which the bars start, so the (small) differences between the two sections stay visible. If the model has
   *  failed it is zero. */
  function barFloor({ p1, p2, total, valid }: BernoulliResult): number {
    const lowest = Math.min(p1, p2);
    return valid ? Math.max(0, lowest - Math.max(1.5 * (total - lowest), 0.05 * total)) : 0;
  }

  const picture = createPicture3d(svg, { cx: 200, cy: 247, scale: 1, yaw: -0.12, pitch: 0.18 }, (view) => {
    if (!calc) return;
    pipe.draw(view);
    const floor = barFloor(calc);
    const scale = BAR.height / (calc.total - floor);
    const front = BAR.depth / 2;
    const [left, right] = [xPx(SECTION_X.wide) - 40, xPx(SECTION_X.narrow) + 90];
    view.box([(left + right) / 2, -3, 0], [right - left, 6, BAR.depth + 16], '#334155', { bias: -1000 });
    view.line([[left, BAR.height, front], [right, BAR.height, front]], '#94a3b8', 1, { dash: '3 3', bias: 400 });
    for (const name of ['wide', 'narrow'] as const) {
      const wide = name === 'wide';
      const x = xPx(SECTION_X[name]);
      const pressure = wide ? calc.p1 : calc.p2;
      const kinetic = wide ? calc.kinetic1 : calc.kinetic2;
      const under = PIPE_Y - pipe.radius(SECTION_X[name]);
      view.line([[x, under, 0], [x, BAR.height, 0]], '#94a3b8', 1, { dash: '3 3', bias: -500 });
      view.label([x, 0, front], 'fd-muted', wide ? 'Bagian lebar (1)' : 'Bagian sempit (2)', { dy: 15 });
      if (pressure <= 0) {
        // A failed bar (computed pressure not positive) shows only the warning: its numbers would be meaningless.
        view.label([x, BAR.height / 2, front], 'fd-warn', 'P ≤ 0: model gagal');
        continue;
      }
      const pressureHeight = Math.max(0, pressure - floor) * scale;
      const kineticHeight = Math.min(kinetic * scale, BAR.height - pressureHeight);
      view.box([x, pressureHeight / 2, 0], [BAR.width, pressureHeight, BAR.depth], PRESSURE_COLOR);
      if (kineticHeight > 0) view.box([x, pressureHeight + kineticHeight / 2, 0], [BAR.width, kineticHeight, BAR.depth], KINETIC_COLOR, { bias: 100 });
      if (pressureHeight > 12) view.label([x, pressureHeight / 2, front], 'fd-strong', shortPressure(pressure), { dy: 4 });
      // A very thin segment would put its label on the dashed total line, so the label moves just below the line.
      const labelY = kineticHeight < 12 ? pressureHeight - 14 : pressureHeight + kineticHeight / 2 - 4;
      view.label([x + BAR.width / 2, labelY, front], 'fd-strong', shortPressure(kinetic), { dx: 12, anchor: 'start', fill: KINETIC_COLOR });
    }
  }, 'fd-halo', { yaw: 0.15, pitch: [0.1, 0.28] });

  function draw(values: BernoulliValues, calc: BernoulliResult): void {
    pipe.setGeometry({ narrow: values.d2, flow: calc.flow, color: liquidColor(values.liquid) });
    const floor = barFloor(calc);
    totalLabel.textContent = `P + ½ρv² = ${kPa(calc.total)} kPa (tetap)`;
    cutLabel.textContent = floor > 0 ? `Tinggi batang dihitung dari ${formatFixed(floor / 1000, 1)} kPa (sumbu dipotong)` : '';
    picture.redraw();
  }

  function readout(calc: BernoulliResult): Readout {
    // Whole pascals, shown as kPa with 3 decimals, so the parts shown add up to the totals shown.
    const kinetic1 = Math.round(calc.kinetic1);
    const kinetic2 = Math.round(calc.kinetic2);
    const total = Math.round(calc.p1) + kinetic1;
    const p2 = total - kinetic2;
    return {
      formulaHtml:
        'P<sub>1</sub> + ½ρv<sub>1</sub>² = P<sub>2</sub> + ½ρv<sub>2</sub>²<br>' +
        `${kPa(calc.p1)} + ${kPa(kinetic1)} = <b>${kPa(p2)}</b> + ${kPa(kinetic2)} = ${kPa(total)} kPa`,
      items: [
        { label: 'Kecepatan bagian lebar (v₁)', value: formatFixed(calc.v1, 2), unit: 'm/s' },
        { label: 'Kecepatan bagian sempit (v₂)', value: formatFixed(calc.v2, 2), unit: 'm/s' },
        { label: 'Tekanan bagian lebar (P₁)', value: kPa(calc.p1), unit: 'kPa' },
        { label: 'Tekanan bagian sempit (P₂)', value: kPa(p2), unit: 'kPa' },
        { label: 'Penurunan tekanan (P₁ − P₂)', value: kPa(calc.p1 - p2), unit: 'kPa' },
        { label: 'Massa jenis cairan (ρ)', value: formatNumber(calc.fluid.density, 1), unit: 'kg/m³' },
      ],
      note: calc.valid
        ? 'Cairan yang masuk ke bagian sempit dipercepat, dan itu hanya mungkin bila tekanan di belakangnya (P₁) lebih besar daripada di depannya (P₂). Pipa mendatar, fluida ideal tanpa gesekan. Tinggi batang diskalakan ulang agar muat, jadi baca angka kPa. Tekan Mulai untuk melihat aliran.'
        : 'Tekanan hasil hitung di bagian sempit nol atau negatif, jadi model jelas gagal: cairan sebenarnya sudah mendidih (kavitasi) begitu tekanannya turun ke tekanan uapnya, jauh sebelum nol. Naikkan tekanan ukur di bagian lebar, kecilkan kecepatan, atau perbesar bagian sempit.',
    };
  }

  return {
    update(next) {
      calc = computeBernoulli(next);
      draw(next, calc);
      return readout(calc);
    },
    tick(dt) {
      pipe.tick(dt);
      picture.redraw();
      // tick() is only called after update(), so calc is set.
      return readout(calc as BernoulliResult);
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
