// Menengah level: Bernoulli in a horizontal pipe. P + rho v^2 / 2 is the same at every section, so where the
// water is faster the pressure is lower. Two stacked bars (pressure, kinetic energy per volume) always reach
// the same total height.
import { STANDARD_ATMOSPHERE } from '../../../core/physics/constants';
import { bernoulliPressure, circleArea, dynamicPressure, flowRate, velocityFromFlow } from '../../../core/physics/flow';
import { formatFixed, formatNumber } from '../../../core/format';
import { subLabel, svgEl } from '../../../core/svg';
import type { Readout, Scene } from '../../../core/types';
import { PIPE, SECTION_X, createPipe, xPx } from './pipe';
import { findLiquid, liquidColor, mountSvg } from './view';
import type { Liquid } from './view';

const CY = 62;
const BAR = { width: 62, base: 256, height: 120 };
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
  const pipe = createPipe(svg, { cy: CY });

  const bars = (['wide', 'narrow'] as const).map((name) => {
    const x = xPx(SECTION_X[name]);
    const group = {
      name,
      x,
      pressure: svgEl('rect', { x: x - BAR.width / 2, width: BAR.width, fill: PRESSURE_COLOR }),
      kinetic: svgEl('rect', { x: x - BAR.width / 2, width: BAR.width, fill: KINETIC_COLOR }),
      pressureLabel: svgEl('text', { class: 'fd-strong', x, 'text-anchor': 'middle' }),
      kineticLabel: svgEl('text', { class: 'fd-strong', x: x + BAR.width / 2 + 5 }),
      warning: svgEl('text', { class: 'fd-warn', x, y: BAR.base - BAR.height - 36, 'text-anchor': 'middle' }, 'P ≤ 0: model gagal'),
      dim: svgEl('line', { class: 'fd-dim', x1: x, x2: x, y1: CY + 16, y2: BAR.base - BAR.height - 6 }),
    };
    group.warning.style.display = 'none';
    group.pressureLabel.style.fill = '#0b1220'; // dark text on the light blue bar
    group.kineticLabel.style.fill = KINETIC_COLOR;
    const index = name === 'wide' ? '1' : '2';
    const title = subLabel(name === 'wide' ? 'Bagian lebar (' : 'Bagian sempit (', index, { class: 'fd-muted', x, y: BAR.base + 14, 'text-anchor': 'middle' }, ')');
    svg.append(group.dim, group.pressure, group.kinetic, group.pressureLabel, group.kineticLabel, group.warning, title);
    return group;
  });

  const totalLine = svgEl('line', { class: 'fd-dim', x1: xPx(SECTION_X.wide) - 40, x2: xPx(SECTION_X.narrow) + 100, y1: BAR.base - BAR.height, y2: BAR.base - BAR.height });
  const totalLabel = svgEl('text', { class: 'fd-text', x: xPx(SECTION_X.wide) - 40, y: BAR.base - BAR.height - 20 });
  const cutLabel = svgEl('text', { class: 'fd-muted', x: 200, y: 283, 'text-anchor': 'middle' });
  const legendX = xPx(SECTION_X.narrow) + 100;
  svg.append(
    totalLine,
    totalLabel,
    cutLabel,
    svgEl('line', { class: 'fd-axis', x1: xPx(SECTION_X.wide) - 40, x2: xPx(SECTION_X.narrow) + 100, y1: BAR.base, y2: BAR.base }),
    svgEl('rect', { x: legendX, y: 188, width: 9, height: 9, fill: PRESSURE_COLOR }),
    svgEl('text', { class: 'fd-muted', x: legendX + 13, y: 196 }, 'P (tekanan)'),
    svgEl('rect', { x: legendX, y: 204, width: 9, height: 9, fill: KINETIC_COLOR }),
    svgEl('text', { class: 'fd-muted', x: legendX + 13, y: 212 }, '½ρv² (gerak)'),
    svgEl('text', { class: 'fd-muted', x: PIPE.x0, y: 20 }, 'Aliran ke kanan'),
    svgEl('text', { class: 'fd-muted', x: 200, y: 297, 'text-anchor': 'middle' }, 'Diameter pipa diperbesar. Tekanan mutlak; skala batang sama.'),
  );

  let calc: BernoulliResult | null = null;

  function draw(values: BernoulliValues, calc: BernoulliResult): void {
    pipe.setGeometry({ narrow: values.d2, flow: calc.flow, color: liquidColor(values.liquid) });
    // The bars start at a floor so the (small) differences between the two sections stay visible. If the model has
    // failed the floor is zero.
    const lowest = Math.min(calc.p1, calc.p2);
    const span = calc.total - lowest;
    const floor = calc.valid ? Math.max(0, lowest - Math.max(1.5 * span, 0.05 * calc.total)) : 0;
    const scale = BAR.height / (calc.total - floor);
    totalLabel.textContent = `P + ½ρv² = ${kPa(calc.total)} kPa (tetap)`;
    cutLabel.textContent = floor > 0 ? `Tinggi batang dihitung dari ${formatFixed(floor / 1000, 1)} kPa (sumbu dipotong)` : '';
    for (const bar of bars) {
      const wide = bar.name === 'wide';
      const pressure = wide ? calc.p1 : calc.p2;
      const kinetic = wide ? calc.kinetic1 : calc.kinetic2;
      const pressureHeight = Math.max(0, pressure - floor) * scale;
      // If the computed pressure is not positive the model has failed; the bar is capped at the total height.
      const kineticHeight = Math.min(kinetic * scale, BAR.height - pressureHeight);
      const pressureTop = BAR.base - pressureHeight;
      bar.pressure.setAttribute('y', String(pressureTop));
      bar.pressure.setAttribute('height', String(pressureHeight));
      bar.kinetic.setAttribute('y', String(pressureTop - kineticHeight));
      bar.kinetic.setAttribute('height', String(kineticHeight));
      const failed = pressure <= 0;
      // A failed bar (computed pressure not positive) shows only the warning: its numbers would be meaningless.
      for (const part of [bar.pressure, bar.kinetic, bar.pressureLabel, bar.kineticLabel]) part.style.display = failed ? 'none' : '';
      bar.pressureLabel.textContent = pressureHeight > 12 ? shortPressure(pressure) : '';
      bar.pressureLabel.setAttribute('y', String(BAR.base - pressureHeight / 2 + 4));
      bar.kineticLabel.textContent = shortPressure(kinetic);
      // A very thin segment would put its label on the dashed total line, so the label moves just below the line.
      bar.kineticLabel.setAttribute('y', String(kineticHeight < 12 ? pressureTop + 14 : pressureTop - kineticHeight / 2 + 4));
      bar.warning.style.display = failed ? '' : 'none';
    }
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
      // tick() is only called after update(), so calc is set.
      return readout(calc as BernoulliResult);
    },
    reset() {
      pipe.reset();
    },
    destroy() {
      root.remove();
    },
  };
}
