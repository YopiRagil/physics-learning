// Lanjut level: a normal shock in an ideal gas. Top: the flow in the frame of the shock; columns of dots are packed closer behind the
// shock by exactly rho2/rho1 and the arrows are shorter by the same factor (mass conservation: rho1 u1 = rho2 u2). Bottom: p2/p1,
// rho2/rho1 with its limit, T2/T1 and M2 against M1 on fixed axes, with the chosen point. Every number comes from normalShock() and
// densityLimit() in core/physics/mach.ts. Static scene.
import { densityLimit, normalShock, type NormalShock } from '../../../core/physics/mach';
import { formatNumber } from '../../../core/format';
import { svgEl } from '../../../core/svg';
import type { Readout, Scene } from '../../../core/types';
import { COLORS, arrow, cleanMach, fixed, line, mountSvg, px, rich, sig4 } from './view';

export interface ShockValues {
  /** Upstream Mach number. */
  mach: number;
  /** Ratio of specific heats, as the choice value ('1.4', '1.67', '1.3'). */
  gamma: string;
}

const FLOW = { x: 8, y: 36, width: 384, height: 46, shockX: 200 };
const PLOT_Y = 138;
const PLOT_H = 104;
const PLOT_W = 98;
const M_MIN = 1;
const M_MAX = 5;
const DOT_SPACING = 26;
const ARROW_LENGTH = 104;

interface Curve {
  color: string;
  /** Radius of the dot at the chosen M1; smaller for a dot drawn over another one. */
  dot?: number;
  pick: (s: NormalShock) => number;
}

export function createScene(host: HTMLElement): Scene<ShockValues> {
  const { root, svg } = mountSvg(host, 'Aliran gas melewati gelombang kejut tegak, dan grafik perbandingan tekanan, massa jenis, suhu, serta bilangan Mach di belakang kejut terhadap M1');
  const layer = svgEl('g');
  svg.append(layer);
  let readout: Readout;

  function plot(x: number, yMax: number, ticks: number[], curves: Curve[], mach: number, gamma: number, limit?: number): void {
    const bottom = PLOT_Y + PLOT_H;
    const sx = (m: number) => x + ((m - M_MIN) / (M_MAX - M_MIN)) * PLOT_W;
    const sy = (value: number) => bottom - (value / yMax) * PLOT_H;
    layer.append(svgEl('rect', { class: 'mc-frame', x, y: PLOT_Y, width: PLOT_W, height: PLOT_H }));
    for (const tick of ticks) rich(layer, 'mc-small', x - 3, sy(tick) + 3, formatNumber(tick, 1), 'end');
    for (const m of [1, 2, 3, 4, 5]) rich(layer, 'mc-small', sx(m), bottom + 11, String(m), 'middle');
    rich(layer, 'mc-small', x + PLOT_W / 2, bottom + 23, 'M_{1}', 'middle');
    line(layer, 'mc-guide', sx(mach), PLOT_Y, sx(mach), bottom);
    if (limit !== undefined) {
      layer.append(svgEl('line', { x1: x, x2: x + PLOT_W, y1: px(sy(limit)), y2: px(sy(limit)), stroke: COLORS.density, 'stroke-width': 1, 'stroke-dasharray': '4 3' }));
      rich(layer, 'mc-small', x + 3, sy(limit) - 4, `batas ${fixed(limit, 2)}`, 'start', COLORS.density);
    }
    for (const { color, pick } of curves) {
      const points: string[] = [];
      for (let i = 0; i <= 80; i += 1) {
        const m = M_MIN + (i / 80) * (M_MAX - M_MIN);
        points.push(`${px(sx(m))},${px(sy(pick(normalShock(m, gamma))))}`);
      }
      layer.append(svgEl('polyline', { class: 'mc-curve', stroke: color, points: points.join(' ') }));
    }
    for (const { color, pick, dot = 4 } of curves) {
      layer.append(svgEl('circle', { cx: px(sx(mach)), cy: px(sy(pick(normalShock(mach, gamma)))), r: dot, fill: color, stroke: '#0f172a', 'stroke-width': 1.3 }));
    }
  }

  return {
    update(values: ShockValues) {
      const mach = cleanMach(values.mach);
      const gamma = Number(values.gamma);
      const shock = normalShock(mach, gamma);
      const limit = densityLimit(gamma);
      const none = mach === 1;
      const m1 = fixed(mach, 1);
      const g = formatNumber(gamma, 2);
      const p = sig4(shock.pressure);
      const rho = sig4(shock.density);
      const temp = sig4(shock.temperature);
      const m2 = sig4(shock.machAfter);
      layer.replaceChildren();

      // flow through the shock
      const { x, y, width, height, shockX } = FLOW;
      rich(layer, 'mc-strong', x, 14, `1: sebelum, M_{1} = ${m1}`);
      rich(layer, 'mc-small', x, 28, none ? 'tepat di laju bunyi' : 'supersonik');
      rich(layer, 'mc-strong', x + width, 14, `2: sesudah, M_{2} = ${m2}`, 'end', COLORS.machAfter);
      rich(layer, 'mc-small', x + width, 28, none ? 'tidak berubah' : 'subsonik, lebih rapat dan panas', 'end');
      layer.append(svgEl('rect', { class: 'mc-frame', x, y, width, height }));
      const dots = (cx: number) => {
        for (const dy of [7, 15, 31, 39]) layer.append(svgEl('circle', { cx: px(cx), cy: y + dy, r: 1.5, fill: COLORS.density }));
      };
      for (let cx = shockX - DOT_SPACING / 2; cx > x + 3; cx -= DOT_SPACING) dots(cx);
      const packed = DOT_SPACING / shock.density;
      for (let cx = shockX + packed / 2 + 3; cx < x + width - 3; cx += packed) dots(cx);
      const midY = y + height / 2;
      arrow(layer, 50, midY, 50 + ARROW_LENGTH, midY, COLORS.machAfter, 3);
      arrow(layer, 250, midY, 250 + ARROW_LENGTH / shock.density, midY, COLORS.machAfter, 3);
      layer.append(
        svgEl('line', { x1: shockX, x2: shockX, y1: y - 6, y2: y + height + 4, stroke: COLORS.shock, 'stroke-width': none ? 1.2 : 4, 'stroke-dasharray': none ? '3 3' : 'none' }),
      );
      rich(layer, 'mc-small', shockX, y + height + 14, none ? 'tidak ada lompatan pada M_{1} = 1' : 'muka kejut (diam); gas mengalir ke kanan', 'middle', COLORS.shock);

      // graphs
      const [xa, xb, xc] = [28, 160, 294];
      rich(layer, 'mc-strong', xa, 130, `p_{2}/p_{1} = ${p}`, 'start', COLORS.pressure);
      rich(layer, 'mc-strong', xb, 116, `ρ_{2}/ρ_{1} = ${rho}`, 'start', COLORS.density);
      rich(layer, 'mc-strong', xb, 130, `T_{2}/T_{1} = ${temp}`, 'start', COLORS.temperature);
      rich(layer, 'mc-strong', xc, 130, `M_{2} = ${m2}`, 'start', COLORS.machAfter);
      plot(xa, 35, [0, 10, 20, 30], [{ color: COLORS.pressure, pick: (s) => s.pressure }], mach, gamma);
      plot(xb, 10, [0, 2, 4, 6, 8, 10], [
        { color: COLORS.density, dot: 5.5, pick: (s) => s.density },
        { color: COLORS.temperature, dot: 3, pick: (s) => s.temperature },
      ], mach, gamma, limit);
      plot(xc, 1.1, [0, 0.5, 1], [{ color: COLORS.machAfter, pick: (s) => s.machAfter }], mach, gamma);
      rich(layer, 'mc-small', 200, 280, `Gas ideal, γ = ${g}. Kerapatan titik: massa jenis. Panjang panah: laju gas.`, 'middle');
      rich(layer, 'mc-small', 200, 292, 'Garis putus-putus biru: batas ρ_{2}/ρ_{1} untuk M_{1} sangat besar.', 'middle');

      readout = {
        formulaHtml:
          `p<sub>2</sub>/p<sub>1</sub> = 1 + (2γ/(γ + 1)) (M<sub>1</sub><sup>2</sup> − 1) = <b>${p}</b>` +
          `<br>ρ<sub>2</sub>/ρ<sub>1</sub> = (γ + 1) M<sub>1</sub><sup>2</sup> / ((γ − 1) M<sub>1</sub><sup>2</sup> + 2) = <b>${rho}</b>` +
          `<br>T<sub>2</sub>/T<sub>1</sub> = (p<sub>2</sub>/p<sub>1</sub>) / (ρ<sub>2</sub>/ρ<sub>1</sub>) = <b>${temp}</b>` +
          `<br>M<sub>2</sub> = √[((γ − 1) M<sub>1</sub><sup>2</sup> + 2) / (2γ M<sub>1</sub><sup>2</sup> − (γ − 1))] = <b>${m2}</b>`,
        items: [
          { label: 'Bilangan Mach sebelum kejut (M₁)', value: m1 },
          { label: 'Perbandingan kalor jenis (γ)', value: g },
          { label: 'Perbandingan tekanan (p₂/p₁)', value: p },
          { label: 'Perbandingan massa jenis (ρ₂/ρ₁)', value: rho },
          { label: 'Perbandingan suhu mutlak (T₂/T₁)', value: temp },
          { label: 'Bilangan Mach sesudah kejut (M₂)', value: m2 },
          { label: 'Batas ρ₂/ρ₁ untuk M₁ sangat besar', value: fixed(limit, 2) },
        ],
        note: `${none ? 'Pada M₁ = 1 semua perbandingan bernilai 1: tidak ada kejut. ' : ''}Semua perbandingan tidak bersatuan; suhu dihitung dalam kelvin. Modelnya aliran satu dimensi gas ideal dengan γ tetap. Pada M₁ tinggi (sekitar 5 ke atas) gas nyata mulai menyimpang, jadi angka di ujung kanan grafik hanya hasil model.`,
      };
      return readout;
    },
    tick() {
      return readout;
    },
    reset() {},
    destroy() {
      root.remove();
    },
  };
}
