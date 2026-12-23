// Menengah level: volume expansion of a liquid that exactly fills a glass flask at 20 deg C. Left: the flask with its neck and a
// measuring cup for the spilled liquid, both graduated in steps of 1 % of V0 (strongly enlarged against the flask body, labelled in
// mL). Right: volume against temperature for the liquid and for the inside of the flask; their vertical gap is the overflow or the
// drop. Water gets a magnified inset of 0..10 deg C with its minimum near 4 deg C. Physics from core/physics/thermal-expansion.ts.
import {
  LIQUIDS,
  SOLIDS,
  containerVolumeChange,
  liquidVolume,
  liquidVolumeChange,
  overflowVolume,
  solidVolumeCoefficient,
  temperatureChange,
  waterDensity,
} from '../../../core/physics/thermal-expansion';
import { createPicture3d } from '../../../core/picture3d';
import { svgEl } from '../../../core/svg';
import type { Readout, Scene } from '../../../core/types';
import type { View3d } from '../../../core/view3d';
import { COLORS, changeColor, factor, fixed, mountSvg, pathOf, px, revolve, rich, sig, signed, stageSpace } from './view';

export interface LiquidValues {
  liquid: string;
  /** V0, mL (at 20 deg C). */
  volume: number;
  /** Temperature, deg C. */
  temperature: number;
}

/** Colours are markers only. */
const LIQUID_COLOR: Record<string, string> = { ethanol: '#c084fc', glycerin: '#fbbf24', mercury: '#a1a1aa', water: '#38bdf8' };
const NECK = { x: 60, r: 10, brim: 40, bottom: 104 };
const BODY = { r: 42, bottom: 188 };
const CUP = { x: 129, r: 14, bottom: 188, top: 122 };
/** Pixels for 1 % of V0, in the neck and in the cup. */
const PER_PERCENT = 26;
const CHART = { x0: 240, x1: 388, y0: 190, y1: 34, tMax: 40 };
const INSET = { x0: 250, x1: 312, y0: 96, y1: 56, tMax: 10 };

/** Removes floating-point noise, so that exactly nothing changes at 20 deg C (also for water, whose volume is a density ratio). */
const clean = (v: number): number => (Math.abs(v) < 1e-9 ? 0 : v);

/** A volume change in mL with four decimals, or "0". */
const ml = (v: number): string => (v === 0 ? '0' : fixed(v, 4));

/** A tick step of 1, 2 or 5 times a power of ten giving at most `count` steps over `span`. */
function niceStep(span: number, count: number): number {
  const base = 10 ** Math.floor(Math.log10(span / count));
  return [1, 2, 5, 10].map((k) => k * base).find((s) => span / s <= count) ?? 10 * base;
}

export function createScene(host: HTMLElement): Scene<LiquidValues> {
  const { root, svg } = mountSvg(
    host,
    'Labu kaca yang penuh cairan pada 20 derajat Celsius dengan gelas ukur penampung tumpahan, dan grafik volume cairan serta volume wadah terhadap suhu; untuk air tampak volume terkecil di sekitar 4 derajat Celsius',
  );
  const layer = svgEl('g');
  svg.append(layer);
  const space = stageSpace(90, 130);
  let paint: (view: View3d) => void = () => {};
  const picture = createPicture3d(svg, space.camera, (view) => paint(view), 'te-halo', { yaw: 0.35, pitch: [0.1, 0.3] });
  let readout: Readout;

  return {
    update(values: LiquidValues) {
      const liq = LIQUIDS[String(values.liquid)] ?? LIQUIDS.water;
      const water = liq.gamma === null;
      const V0 = values.volume;
      const T = values.temperature;
      const dT = temperatureChange(T);
      const V = liquidVolume(liq, V0, T);
      const dV = clean(liquidVolumeChange(liq, V0, T));
      const dC = containerVolumeChange(V0, T);
      const over = clean(overflowVolume(liq, V0, T));
      const color = LIQUID_COLOR[liq.id];
      const state = changeColor(over);
      layer.replaceChildren();

      // ---- flask: the body is schematic, the neck is graduated
      rich(layer, 'te-muted', 8, 14, `Penuh pada 20 °C: V_{0} = ${V0} mL`);
      const dropPx = over < 0 ? (-over / V0) * 100 * PER_PERCENT : 0;
      const surface = NECK.brim + dropPx;
      const fillPx = over > 0 ? (over / V0) * 100 * PER_PERCENT : 0;
      paint = (view) => {
        const { at, column, glass, mark, text } = space;
        const foot = at(NECK.x, BODY.bottom);
        const shoulder = BODY.bottom - NECK.bottom;
        view.box(at(92, BODY.bottom + 3), [172, 6, 100], '#334155', { bias: -3000 });
        // liquid up to its surface, then the glass around it
        revolve(view, foot, 'y', [[0, BODY.r - 2], [shoulder, NECK.r - 1]], color, { bias: -500 });
        column(view, NECK.x, NECK.bottom, surface, NECK.r - 1, color, { bias: -300 });
        revolve(view, foot, 'y', [[0, BODY.r], [shoulder, NECK.r]], '#e2e8f0', { opacity: 0.08, bias: 100 });
        glass(view, NECK.x, NECK.bottom, NECK.brim, NECK.r);
        for (const p of [0, 1, 2]) {
          const y = NECK.brim + p * PER_PERCENT;
          mark(view, NECK.x - NECK.r - 7, y, NECK.x - NECK.r - 2, y, COLORS.before, 1);
          text(view, 'te-muted', NECK.x - NECK.r - 9, y + 3, p === 0 ? '0' : `−${fixed((p * V0) / 100, 0)} mL`, 'end');
        }
        text(view, 'te-text', NECK.x, 172, liq.name, 'middle');

        // ---- measuring cup for the overflow
        column(view, CUP.x, CUP.bottom, CUP.bottom - fillPx, CUP.r - 1, color, { bias: -300 });
        glass(view, CUP.x, CUP.bottom, CUP.top, CUP.r);
        if (fillPx > 0) {
          for (let i = 0; i <= 8; i += 1) {
            // drops along a curve from the brim into the cup
            const [u, w] = [i / 8, 1 - i / 8];
            const x = w * w * (NECK.x + NECK.r) + 2 * w * u * CUP.x + u * u * CUP.x;
            const y = w * w * NECK.brim + 2 * w * u * (NECK.brim - 4) + u * u * (CUP.top + 4);
            view.ball(at(x, y), 1.8, color, { bias: 300 });
          }
        }
        for (const p of [0, 1, 2]) {
          const y = CUP.bottom - p * PER_PERCENT;
          mark(view, CUP.x + CUP.r + 2, y, CUP.x + CUP.r + 7, y, COLORS.before, 1);
          text(view, 'te-muted', CUP.x + CUP.r + 10, y + 3, p === 0 ? '0' : `${fixed((p * V0) / 100, 0)} mL`);
        }
        text(view, 'te-muted', CUP.x, CUP.bottom + 17, 'tumpahan', 'middle');
      };
      picture.redraw();

      // ---- chart: volume of the liquid and of the inside of the flask
      const temps = Array.from({ length: 81 }, (_, i) => i / 2);
      const curve = temps.map((t): [number, number] => [t, liquidVolume(liq, V0, t)]);
      const lo = Math.min(...curve.map((p) => p[1]));
      const hi = Math.max(...curve.map((p) => p[1]));
      const pad = 0.05 * (hi - lo);
      const cx = (t: number) => CHART.x0 + (t / CHART.tMax) * (CHART.x1 - CHART.x0);
      const cy = (v: number) => CHART.y0 - ((v - (lo - pad)) / (hi - lo + 2 * pad)) * (CHART.y0 - CHART.y1);
      const step = niceStep(hi - lo, 6);
      const digits = Math.max(0, -Math.floor(Math.log10(step) + 1e-9));
      rich(layer, 'te-muted', CHART.x0 - 32, 14, `Volume ${liq.name.toLowerCase()} V (mL) terhadap suhu`);
      for (let k = Math.ceil((lo - pad) / step - 1e-9); k * step <= hi + pad; k++) {
        const y = cy(k * step);
        layer.append(svgEl('line', { class: 'te-tick', x1: CHART.x0, x2: CHART.x1, y1: px(y), y2: px(y) }));
        rich(layer, 'te-muted', CHART.x0 - 7, y + 3, fixed(k * step, digits), 'end');
      }
      for (const t of [0, 10, 20, 30, 40]) {
        layer.append(svgEl('line', { class: 'te-tick', x1: px(cx(t)), x2: px(cx(t)), y1: CHART.y0, y2: CHART.y1 }));
        rich(layer, 'te-muted', cx(t), CHART.y0 + 13, String(t), 'middle');
      }
      layer.append(svgEl('path', { class: 'te-axis', d: `M${CHART.x0} ${CHART.y1}V${CHART.y0}H${CHART.x1}` }));
      rich(layer, 'te-muted', CHART.x1, CHART.y0 + 25, 'T (°C)', 'end');
      layer.append(
        svgEl('path', { class: 'te-curve', stroke: COLORS.container, 'stroke-dasharray': '5 4', style: 'stroke-width:1.5', d: pathOf([0, 40].map((t): [number, number] => [cx(t), cy(V0 + containerVolumeChange(V0, t))])) }),
        svgEl('path', { class: 'te-curve', stroke: color, d: pathOf(curve.map(([t, v]): [number, number] => [cx(t), cy(v)])) }),
        svgEl('line', { x1: px(cx(T)), x2: px(cx(T)), y1: px(cy(V)), y2: px(cy(V0 + dC)), stroke: COLORS.point, 'stroke-width': 1.5 }),
        svgEl('circle', { cx: px(cx(T)), cy: px(cy(V)), r: 4.5, fill: COLORS.point, stroke: '#ffffff' }),
      );

      if (water) {
        // the dip near 4 deg C is too shallow for the main chart: magnify 0..10 deg C
        const near = Array.from({ length: 41 }, (_, i) => i / 4).map((t): [number, number] => [t, liquidVolume(liq, V0, t)]);
        const low = near.reduce((a, b) => (b[1] < a[1] ? b : a));
        const top = Math.max(...near.map((p) => p[1]));
        const ix = (t: number) => INSET.x0 + (t / INSET.tMax) * (INSET.x1 - INSET.x0);
        const iy = (v: number) => INSET.y0 - 5 - ((v - low[1]) / (top - low[1])) * (INSET.y0 - INSET.y1 - 9);
        layer.append(svgEl('rect', { x: INSET.x0, y: INSET.y1, width: INSET.x1 - INSET.x0, height: INSET.y0 - INSET.y1, fill: 'var(--c-stage)', stroke: 'var(--c-stage-muted)' }));
        layer.append(
          svgEl('line', { class: 'te-guide', x1: px(ix(low[0])), x2: px(ix(low[0])), y1: INSET.y1, y2: INSET.y0 }),
          svgEl('path', { class: 'te-curve', stroke: color, d: pathOf(near.map(([t, v]): [number, number] => [ix(t), iy(v)])) }),
        );
        if (T <= INSET.tMax) layer.append(svgEl('circle', { cx: px(ix(T)), cy: px(iy(V)), r: 3.5, fill: COLORS.point, stroke: '#ffffff' }));
        rich(layer, 'te-muted', INSET.x0, INSET.y1 - 5, 'Diperbesar (0–10 °C):');
        rich(layer, 'te-muted', INSET.x0, INSET.y0 + 12, '0', 'middle');
        rich(layer, 'te-muted', ix(low[0]), INSET.y0 + 12, '4', 'middle', COLORS.curve);
        rich(layer, 'te-muted', INSET.x1, INSET.y0 + 12, '10 °C', 'middle');
        rich(layer, 'te-muted', INSET.x0, INSET.y0 + 25, 'terkecil di ≈ 4 °C', 'start', COLORS.curve);
      }

      // ---- numbers
      rich(layer, 'te-text', 8, 224, `Cairan: ΔV = ${signed(dV, 4)} mL`, 'start', color);
      rich(layer, 'te-text', 8, 239, `Wadah: ΔV = ${signed(dC, 4)} mL`, 'start', COLORS.container);
      const result = over > 0 ? `Tumpah ${ml(over)} mL` : over < 0 ? `Turun ${ml(-over)} mL` : 'Tepat penuh, tidak tumpah';
      rich(layer, 'te-strong', 8, 255, result, 'start', state);
      rich(layer, 'te-muted', 208, 232, 'Garis penuh: cairan.', 'start', color);
      rich(layer, 'te-muted', 208, 245, 'Putus-putus: isi wadah kaca.', 'start', COLORS.container);
      rich(layer, 'te-muted', 208, 258, 'Jarak tegaknya: tumpah atau turun.', 'start', COLORS.point);
      rich(layer, 'te-muted', 8, 277, `Skala leher dan gelas ukur diperbesar: satu garis = 1 % dari V_{0} = ${fixed(V0 / 100, 0)} mL.`);
      rich(layer, 'te-muted', 8, 291, 'Warna cairan hanya penanda.');

      const dTf = factor(fixed(dT, 0), 'K');
      const gGlass = `${fixed(solidVolumeCoefficient(SOLIDS.glass.alpha) * 1e6, 0)} × 10⁻⁶`;
      const gLiquid = water ? '' : liq.gamma! >= 1e-3 ? `${fixed(liq.gamma! * 1e3, 1)} × 10⁻³` : `${fixed(liq.gamma! * 1e4, 1)} × 10⁻⁴`;
      const dCf = dC < 0 ? `(${ml(dC)} mL)` : `${ml(dC)} mL`;
      readout = {
        formulaHtml:
          (water
            ? `V = V<sub>0</sub> ρ(20 °C)/ρ(T) = ${V0} mL × ${fixed(waterDensity(20), 2)}/${fixed(waterDensity(T), 2)} = <b>${fixed(V, 2)} mL</b>,  ΔV<sub>cairan</sub> = <b>${ml(dV)} mL</b>`
            : `ΔV<sub>cairan</sub> = γ V<sub>0</sub> ΔT = ${gLiquid} /K × ${V0} mL × ${dTf} = <b>${ml(dV)} mL</b>`) +
          `<br>ΔV<sub>wadah</sub> = 3α<sub>kaca</sub> V<sub>0</sub> ΔT = ${gGlass} /K × ${V0} mL × ${dTf} = <b>${ml(dC)} mL</b>` +
          `<br>ΔV<sub>cairan</sub> − ΔV<sub>wadah</sub> = ${ml(dV)} mL − ${dCf} = <b>${ml(over)} mL</b>`,
        items: [
          { label: 'Cairan', value: liq.name },
          water
            ? { label: 'Massa jenis air pada suhu T (ρ)', value: fixed(waterDensity(T), 2), unit: 'kg/m³' }
            : { label: 'Koefisien muai volume cairan (γ)', value: gLiquid, unit: '/K' },
          { label: 'Perubahan suhu (ΔT)', value: fixed(dT, 0), unit: 'K' },
          { label: 'Volume cairan akhir (V)', value: fixed(V, 2), unit: 'mL' },
          { label: 'Perubahan volume cairan', value: ml(dV), unit: 'mL' },
          { label: 'Perubahan volume isi wadah', value: ml(dC), unit: 'mL' },
          { label: over < 0 ? 'Ruang kosong karena cairan turun' : 'Cairan yang tumpah', value: ml(Math.abs(over)), unit: 'mL' },
          { label: 'Tumpah atau turun dibanding V₀', value: sig((Math.abs(over) / V0) * 100, 3), unit: '%' },
        ],
        note:
          (water
            ? 'Volume air dihitung dari rumus massa jenis Tanaka dkk. (2001) untuk air murni pada tekanan 1 atm, 0 sampai 40 °C. '
            : 'Koefisien muai cairan adalah nilai buku teks yang dibulatkan dan dianggap tetap; sumber lain bisa berbeda sekitar 10 %. ') +
          'Wadah dari kaca biasa, γ = 3α = 27 × 10⁻⁶ /K, dan tepat penuh pada 20 °C. Setiap suhu dihitung dari labu yang penuh pada 20 °C, bukan lanjutan dari suhu sebelumnya. Penguapan diabaikan.',
      };
      return readout;
    },
    tick() {
      return readout;
    },
    reset() {
      picture.resetView();
      picture.redraw();
    },
    destroy() {
      root.remove();
    },
  };
}
