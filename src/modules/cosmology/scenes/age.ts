// Menengah level: the age of a flat universe with matter and a cosmological constant. Chart: the scale factor a(t) from t = 0 to
// 1,5 t0 (a = 1 now), a dashed matter-only curve (Omega_m = 1) with the same H0 for comparison, the "now" point (t0, 1) and a
// vertical marker at the Hubble time 1/H0. The time axis fits 0..max(1,5 t0, 1/H0) at every slider corner, the a axis is 0..2.
// The chart is solid: curve and axes stand on a board, and three cubes show one piece of space at t0/2, now and 1,5 t0, with a side
// proportional to a. Below: the ages, the ratio t0 H0 and the Hubble distance. Every number comes from core/physics/cosmology.ts. Static scene.
import { hubbleDistance, hubbleTime, scaleFactor, universeAge } from '../../../core/physics/cosmology';
import { createPicture3d } from '../../../core/picture3d';
import { svgEl } from '../../../core/svg';
import type { Readout, Scene } from '../../../core/types';
import type { Vec3 } from '../../../core/view3d';
import { BACK, COLORS, FRONT, MODEL_NOTE, TURN, boardAxes, chartCamera, cx, cy, fixed, mountSvg, niceAxis, omegaOf, onBoard, ribbon, rich, sig, ticks, type Chart } from './view';

export interface AgeValues {
  /** H0, km/s/Mpc. */
  hubble: number;
  /** Matter fraction Omega_m (Omega_Lambda = 1 - Omega_m). */
  matter: number;
}

const BASE = { x0: 48, x1: 384, y0: 204, y1: 32 };
const CUBE = 22; // px, side of the piece of space at a = 1
/** Galaxies in the piece of space, as parts of its half side. */
const GALAXIES: Vec3[] = [[-0.5, 0.45, 0.5], [0.45, 0.1, -0.4], [-0.1, -0.5, 0.2], [0.5, -0.45, 0.6]];

export function createScene(host: HTMLElement): Scene<AgeValues> {
  const { root, svg } = mountSvg(
    host,
    'Grafik faktor skala alam semesta terhadap waktu dari awal sampai satu setengah kali usia sekarang, dengan titik sekarang, garis waktu Hubble, dan kurva pembanding alam semesta yang hanya berisi materi',
  );
  const layer = svgEl('g');
  svg.append(layer);
  let values: AgeValues;
  let readout: Readout;

  const picture = createPicture3d(svg, chartCamera(BASE), (view) => {
    const H0 = values.hubble;
    const om = omegaOf(values.matter);
    const th = hubbleTime(H0);
    const t0 = universeAge(H0, om);
    const tEnd = 1.5 * t0;
    const { step, top } = niceAxis(Math.max(tEnd, th));
    const chart: Chart = { ...BASE, xMax: top, yMax: 2 };
    boardAxes(view, chart, ticks(step, top), ticks(0.5, 2), (t) => fixed(t, 0), (a) => fixed(a, 1), 't (miliar tahun sejak awal)');

    const curve = (end: number, omega: number, count: number) =>
      Array.from({ length: count + 1 }, (_, i): [number, number] => {
        const t = end * (i / count) ** 1.5; // closer together at the start, where the curve bends most
        return [cx(chart, t), cy(chart, scaleFactor(t, H0, omega))];
      });
    // matter-only comparison (same H0), only when the chosen universe has a cosmological constant
    if (om < 1 - 1e-9) view.line(curve(1.5 * universeAge(H0, 1), 1, 60).map(([x, y]) => onBoard(chart, x, y, BACK)), COLORS.matterOnly, 1.5, { dash: '5 3', bias: -3000 });
    ribbon(view, chart, curve(tEnd, om, 50), -6, 6, COLORS.line);

    // Hubble time marker
    const hx = cx(chart, th);
    view.line([onBoard(chart, hx, chart.y0, FRONT), onBoard(chart, hx, chart.y0, BACK), onBoard(chart, hx, chart.y1 + 6, BACK)], COLORS.hubbleTime, 1.5, { dash: '4 3', bias: -2900 });
    view.label(onBoard(chart, hx, chart.y1 + 2, BACK), 'cs-small', `1/H_{0} = ${sig(th)}`, { anchor: hx > 330 ? 'end' : 'middle', fill: COLORS.hubbleTime });

    // the same piece of space at three moments
    for (const [t, color] of [[t0 / 2, COLORS.faint], [t0, COLORS.point], [tEnd, COLORS.faint]] as const) {
      const half = (CUBE * scaleFactor(t, H0, om)) / 2;
      const [x, y, z] = onBoard(chart, Math.min(cx(chart, t), chart.x1 - half), chart.y0 - half, 0);
      for (const [gx, gy, gz] of GALAXIES) view.ball([x + gx * half, y + gy * half, z + gz * half], 1.8, '#ffffff', { bias: 1100 });
      view.box([x, y, z], [2 * half, 2 * half, 2 * half], color, { opacity: 0.5, bias: 1000 });
    }

    // now point
    const nx = cx(chart, t0);
    const ny = cy(chart, 1);
    view.line([onBoard(chart, chart.x0, ny, BACK), onBoard(chart, nx, ny, BACK), onBoard(chart, nx, chart.y0, BACK)], '#94a3b8', 1, { dash: '3 3', bias: -2800 });
    view.ball(onBoard(chart, nx, ny, 6), 5, COLORS.point, { bias: 900 });
    // the label goes below right of the point: that area is empty, because after now both curves lie above a = 1 (the
    // chosen one rises after t0, and the grey dashed matter-only curve, drawn for Omega_m < 1, passes a = 1 at its own,
    // earlier t0). Past the Hubble-time marker when it fits there, otherwise right next to the point.
    const lx = Math.max(nx, hx) + 7 + 62 <= 396 ? Math.max(nx, hx) + 7 : nx + 7;
    view.label(onBoard(chart, lx, ny, 0), 'cs-text', 'sekarang', { dy: 16, anchor: 'start', fill: COLORS.point });
    view.label(onBoard(chart, lx, ny, 0), 'cs-text', `t_{0} = ${sig(t0)}`, { dy: 28, anchor: 'start', fill: COLORS.point });
  }, 'cs-halo', TURN);

  return {
    update(next: AgeValues) {
      values = next;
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
      const aEnd = scaleFactor(1.5 * t0, H0, om);
      layer.replaceChildren();

      picture.redraw();
      rich(layer, 'cs-small', BASE.x0 - 4, 16, 'a (sekarang = 1)', 'start');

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

      rich(layer, 'cs-small', 392, 295, 'Kubus: potongan ruang yang sama, sisi sebanding a', 'end');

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
    reset() {
      picture.resetView();
      if (values) picture.redraw();
    },
    destroy() {
      root.remove();
    },
  };
}
