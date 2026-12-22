// Menengah level: the age of a flat universe with matter and a cosmological constant. Chart: the scale factor a(t) from t = 0 to
// 1,5 t0 (a = 1 now), a dashed matter-only curve (Omega_m = 1) with the same H0 for comparison, the "now" point (t0, 1) and a
// vertical marker at the Hubble time 1/H0. The time axis fits 0..max(1,5 t0, 1/H0) at every slider corner, the a axis is 0..2.
// Below: the ages, the ratio t0 H0 and the Hubble distance. Every number comes from core/physics/cosmology.ts. Static scene.
import { hubbleDistance, hubbleTime, scaleFactor, universeAge } from '../../../core/physics/cosmology';
import { svgEl } from '../../../core/svg';
import type { Readout, Scene } from '../../../core/types';
import { COLORS, MODEL_NOTE, axes, cx, cy, fixed, mountSvg, niceAxis, omegaOf, pathOf, px, rich, sig, ticks, type Chart } from './view';

export interface AgeValues {
  /** H0, km/s/Mpc. */
  hubble: number;
  /** Matter fraction Omega_m (Omega_Lambda = 1 - Omega_m). */
  matter: number;
}

const BASE = { x0: 48, x1: 384, y0: 206, y1: 30 };

export function createScene(host: HTMLElement): Scene<AgeValues> {
  const { root, svg } = mountSvg(
    host,
    'Grafik faktor skala alam semesta terhadap waktu dari awal sampai satu setengah kali usia sekarang, dengan titik sekarang, garis waktu Hubble, dan kurva pembanding alam semesta yang hanya berisi materi',
  );
  const layer = svgEl('g');
  svg.append(layer);
  let readout: Readout;

  return {
    update(values: AgeValues) {
      const H0 = values.hubble;
      const om = omegaOf(values.matter);
      const ol = 1 - om;
      const matterOnly = om >= 1 - 1e-9;
      const th = hubbleTime(H0);
      const dh = hubbleDistance(H0);
      const t0 = universeAge(H0, om);
      const t0m = universeAge(H0, 1);
      const ratio = t0 / th;
      const aHalf = scaleFactor(t0 / 2, H0, om);
      const tEnd = 1.5 * t0;
      const aEnd = scaleFactor(tEnd, H0, om);
      layer.replaceChildren();

      const { step, top } = niceAxis(Math.max(tEnd, th));
      const chart: Chart = { ...BASE, xMax: top, yMax: 2 };
      rich(layer, 'cs-small', chart.x0 - 4, chart.y1 - 10, 'a (sekarang = 1)', 'start');
      axes(layer, chart, ticks(step, top), ticks(0.5, 2), (t) => fixed(t, 0), (a) => fixed(a, 1));
      rich(layer, 'cs-small', chart.x1, chart.y0 + 23, 't (miliar tahun sejak awal)', 'end');

      // matter-only comparison (same H0), only when the chosen universe has a cosmological constant
      if (!matterOnly) {
        const pts: [number, number][] = [];
        const tm = 1.5 * t0m;
        for (let i = 0; i <= 80; i++) {
          const t = (tm * i) / 80;
          pts.push([cx(chart, t), cy(chart, scaleFactor(t, H0, 1))]);
        }
        layer.append(svgEl('path', { class: 'cs-curve', stroke: COLORS.matterOnly, 'stroke-width': 1.5, 'stroke-dasharray': '5 3', d: pathOf(pts) }));
      }

      // the chosen universe
      const pts: [number, number][] = [];
      for (let i = 0; i <= 120; i++) {
        const t = (tEnd * i) / 120;
        pts.push([cx(chart, t), cy(chart, scaleFactor(t, H0, om))]);
      }
      layer.append(svgEl('path', { class: 'cs-curve', stroke: COLORS.line, d: pathOf(pts) }));

      // Hubble time marker
      const hx = cx(chart, th);
      layer.append(svgEl('line', { x1: px(hx), x2: px(hx), y1: chart.y0, y2: chart.y1 + 6, stroke: COLORS.hubbleTime, 'stroke-width': 1.5, 'stroke-dasharray': '4 3' }));
      rich(layer, 'cs-small', hx, chart.y1 + 2, `1/H_{0} = ${sig(th)}`, hx > 330 ? 'end' : 'middle', COLORS.hubbleTime);

      // now point
      const nx = cx(chart, t0);
      const ny = cy(chart, 1);
      layer.append(svgEl('path', { class: 'cs-guide', d: pathOf([[chart.x0, ny], [nx, ny], [nx, chart.y0]]) }));
      layer.append(svgEl('circle', { cx: px(nx), cy: px(ny), r: 5, fill: COLORS.point, stroke: '#ffffff', 'stroke-width': 1 }));
      // the label goes below right of the point: that area is empty, because after now both curves lie above a = 1 (the
      // chosen one rises after t0, and the grey dashed matter-only curve, drawn for Omega_m < 1, passes a = 1 at its own,
      // earlier t0). Past the Hubble-time marker when it fits there, otherwise right next to the point.
      const lx = Math.max(nx, hx) + 7 + 62 <= 396 ? Math.max(nx, hx) + 7 : nx + 7;
      rich(layer, 'cs-text', lx, ny + 16, 'sekarang', 'start', COLORS.point);
      rich(layer, 'cs-text', lx, ny + 28, `t_{0} = ${sig(t0)}`, 'start', COLORS.point);

      // legend and numbers below the chart
      layer.append(svgEl('line', { x1: 10, x2: 26, y1: 244, y2: 244, stroke: COLORS.line, 'stroke-width': 2.5 }));
      rich(layer, 'cs-small', 30, 247, `Ω_{m} = ${fixed(om, 2)}, Ω_{Λ} = ${fixed(ol, 2)}`);
      if (!matterOnly) {
        layer.append(svgEl('line', { x1: 150, x2: 166, y1: 244, y2: 244, stroke: COLORS.matterOnly, 'stroke-width': 1.5, 'stroke-dasharray': '5 3' }));
        rich(layer, 'cs-small', 170, 247, `hanya materi (Ω_{m} = 1): t_{0} = ${sig(t0m)}`);
      } else {
        rich(layer, 'cs-small', 150, 247, 'hanya materi: t_{0} = 2/(3H_{0})');
      }
      rich(layer, 'cs-muted', 10, 266, `Usia t_{0} = ${sig(t0)} miliar tahun; 1/H_{0} = ${sig(th)} miliar tahun`);
      rich(layer, 'cs-muted', 10, 281, `t_{0} H_{0} = ${fixed(ratio, 3)}, jarak Hubble c/H_{0} = ${fixed(dh, 0)} Mpc`);
      rich(layer, 'cs-small', 10, 295, `a(t_{0}/2) = ${sig(aHalf)}, a(1,5 t_{0}) = ${sig(aEnd)}`);

      const ageFormula = matterOnly
        ? `t<sub>0</sub> = 2/(3H<sub>0</sub>) = 2/3 × ${sig(th, 5)} miliar tahun = <b>${sig(t0)} miliar tahun</b>`
        : `t<sub>0</sub> = 2 asinh(√(Ω<sub>Λ</sub>/Ω<sub>m</sub>)) / (3√Ω<sub>Λ</sub>) × 1/H<sub>0</sub> = <b>${sig(t0)} miliar tahun</b>,  t<sub>0</sub> H<sub>0</sub> = ${fixed(ratio, 3)}`;
      readout = {
        formulaHtml:
          `1/H<sub>0</sub> = (977,8 / ${H0}) miliar tahun = <b>${sig(th)} miliar tahun</b>,  c/H<sub>0</sub> = <b>${fixed(dh, 0)} Mpc</b>` +
          `<br>${ageFormula}` +
          `<br>a(t) = ${matterOnly ? '(1,5 H<sub>0</sub> t)<sup>2/3</sup>' : '(Ω<sub>m</sub>/Ω<sub>Λ</sub>)<sup>1/3</sup> sinh<sup>2/3</sup>(1,5 √Ω<sub>Λ</sub> H<sub>0</sub> t)'},  a(t<sub>0</sub>/2) = <b>${sig(aHalf)}</b>`,
        items: [
          { label: 'Konstanta Hubble (H₀)', value: H0, unit: 'km/s/Mpc' },
          { label: 'Fraksi materi (Ωm)', value: fixed(om, 2) },
          { label: 'Fraksi konstanta kosmologi (ΩΛ = 1 − Ωm)', value: fixed(ol, 2) },
          { label: 'Waktu Hubble (1/H₀)', value: sig(th), unit: 'miliar tahun' },
          { label: 'Jarak Hubble (c/H₀)', value: fixed(dh, 0), unit: 'Mpc' },
          { label: 'Usia alam semesta (t₀)', value: sig(t0), unit: 'miliar tahun' },
          { label: 'Perbandingan usia dan waktu Hubble (t₀ H₀)', value: fixed(ratio, 3) },
          { label: 'Usia bila hanya materi (2/(3H₀))', value: sig(t0m), unit: 'miliar tahun' },
          { label: 'Faktor skala pada separuh usia (a(t₀/2))', value: sig(aHalf) },
        ],
        note:
          `${MODEL_NOTE} Parameter yang dipilih tidak semuanya cocok dengan pengamatan; grafik menunjukkan model, bukan prakiraan. 1/H₀ dalam miliar tahun ≈ 977,8 dibagi H₀ dalam km/s/Mpc.`,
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
