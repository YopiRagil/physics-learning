// Dasar level: Hubble's law v = H0 d. Top, in 3D: a row of galaxies at 100..400 Mpc seen from our galaxy, each with an arrow whose
// length is proportional to its recession speed (same scale at every H0), the chosen galaxy highlighted. Bottom left: the v-d
// chart (fixed axes that fit every slider corner, 0..400 Mpc and 0..32.000 km/s) with the line v = H0 d and the chosen point.
// Bottom right: a schematic spectrum bar (400..800 nm) and a zoomed bar (650..730 nm) with the rest and observed H-alpha line.
// Every number comes from core/physics/cosmology.ts. Static scene.
import { H_ALPHA_NM, SPEED_OF_LIGHT_KMS, lowRedshift, mpcToMly, observedWavelength, recessionSpeed } from '../../../core/physics/cosmology';
import { arc, createPicture3d } from '../../../core/picture3d';
import { svgEl } from '../../../core/svg';
import type { Readout, Scene } from '../../../core/types';
import { shade, type Vec3, type View3d } from '../../../core/view3d';
import { COLORS, MODEL_NOTE, arrow, axes, cx, cy, fixed, mountSvg, pathOf, px, rich, sig, ticks, type Chart } from './view';

export interface LawValues {
  /** H0, km/s/Mpc. */
  hubble: number;
  /** Distance, Mpc. */
  distance: number;
}

const ROW = { x0: -150, x1: 140, dMax: 400 }; // px from the middle of the row
const ARROW_PER_KMS = 46 / 32000;
const CHART: Chart = { x0: 50, x1: 212, y0: 238, y1: 118, xMax: 400, yMax: 32000 };
const FULL = { x0: 240, x1: 390, y: 136, h: 12, l0: 400, l1: 800 };
const ZOOM = { x0: 240, x1: 390, y: 196, h: 16, l0: 650, l1: 730 };

const rowX = (d: number): number => ROW.x0 + (d / ROW.dMax) * (ROW.x1 - ROW.x0);

/** Ring of a galaxy: a circle in a plane that leans back and to the side. */
const ring = (x: number, r: number): Vec3[] => arc([x, 0, 0], r).map(([px0, py0]): Vec3 => {
  const [across, along] = [px0 - x, py0];
  return [x + across * 0.95 - along * 0.15, across * 0.25 + along * 0.55, across * 0.2 - along * 0.8];
});

/** A small spiral galaxy: a leaning disc, two arms and a bright core. */
function galaxy(view: View3d, x: number, color: string, big = false): void {
  const r = big ? 13 : 10;
  view.face(ring(x, r), shade(color, 0.45), { bias: -10 });
  view.face(ring(x, r * 0.62), shade(color, 0.7), { bias: -9 });
  const outer = ring(x, 1);
  for (const start of [0, 24]) {
    const arm = Array.from({ length: 22 }, (_, i): Vec3 => {
      const [ux, uy, uz] = outer[(start + i) % 48];
      const size = r * (0.25 + (0.7 * i) / 21);
      return [x + (ux - x) * size, uy * size, uz * size];
    });
    view.line(arm, color, 1.4, { bias: -8 });
  }
  view.ball([x, 0, 0], big ? 3.2 : 2.5, '#ffffff', { bias: 5 });
}

export function createScene(host: HTMLElement): Scene<LawValues> {
  const { root, svg } = mountSvg(
    host,
    'Deretan galaksi yang menjauh dengan panah laju sebanding jaraknya, grafik laju terhadap jarak berupa garis lurus dengan kemiringan H nol, dan bilah spektrum dengan garis hidrogen-alfa diam dan teramati yang bergeser ke merah',
  );
  const defs = svgEl('defs');
  const full = svgEl('linearGradient', { id: 'cs-spectrum-full', x1: 0, x2: 1, y1: 0, y2: 0 });
  // schematic colours only: violet at 400 nm to deep red near 700 nm, then dark for the near infrared
  for (const [offset, color] of [
    [0, '#6d28d9'],
    [0.125, '#2563eb'],
    [0.25, '#06b6d4'],
    [0.35, '#22c55e'],
    [0.45, '#eab308'],
    [0.55, '#f97316'],
    [0.65, '#dc2626'],
    [0.75, '#7f1d1d'],
    [1, '#1f2937'],
  ] as const) {
    full.append(svgEl('stop', { offset, 'stop-color': color }));
  }
  const zoom = svgEl('linearGradient', { id: 'cs-spectrum-zoom', x1: 0, x2: 1, y1: 0, y2: 0 });
  for (const [offset, color] of [
    [0, '#ef4444'],
    [0.6, '#7f1d1d'],
    [1, '#1f2937'],
  ] as const) {
    zoom.append(svgEl('stop', { offset, 'stop-color': color }));
  }
  defs.append(full, zoom);
  const layer = svgEl('g');
  svg.append(defs, layer);
  let values: LawValues;
  let readout: Readout;

  const picture = createPicture3d(svg, { cx: 180, cy: 47, scale: 1, yaw: 0.1, pitch: 0.24 }, (view) => {
    const { hubble: H0, distance: d } = values;
    const v = recessionSpeed(H0, d);
    const base = -21;
    view.box([0, base - 2, 0], [ROW.x1 - ROW.x0 + 24, 4, 26], '#475569', { bias: -500 });
    for (const t of [0, 100, 200, 300, 400]) {
      const x = rowX(t);
      view.line([[x, base, -13], [x, base, 13], [x, base - 4, 13]], '#cbd5e1', 1, { bias: -400 });
      view.label([x, base - 4, 13], 'cs-small', t === 400 ? '400 Mpc' : t === 0 ? '0 (kita)' : String(t), { dy: 10 });
    }
    // our galaxy as an empty ring; arrows run just above the galaxies, starting at each galaxy, so they never cover a galaxy
    view.line(ring(ROW.x0, 9), COLORS.galaxy, 1.5);
    const lift = 13;
    for (const g of [100, 200, 300, 400]) {
      if (Math.abs(g - d) < 50) continue;
      const x = rowX(g);
      galaxy(view, x, COLORS.galaxy);
      view.arrow([x, lift, 0], [x + recessionSpeed(H0, g) * ARROW_PER_KMS, lift, 0], COLORS.arrow, 2.5, { bias: 50 });
    }
    const gx = rowX(d);
    galaxy(view, gx, COLORS.chosen, true);
    view.arrow([gx, lift, 0], [gx + v * ARROW_PER_KMS, lift, 0], COLORS.chosen, 3, { bias: 60 });
    view.label([gx, lift, 0], 'cs-text', `${fixed(v, 0)} km/s`, { dy: -7, fill: COLORS.chosen });
  }, 'cs-halo', { yaw: 0.1, pitch: [0.12, 0.32] });

  return {
    update(next: LawValues) {
      values = next;
      const H0 = values.hubble;
      const d = values.distance;
      const v = recessionSpeed(H0, d);
      const z = lowRedshift(v);
      const lambda = observedWavelength(H_ALPHA_NM, z);
      const mly = mpcToMly(d);
      layer.replaceChildren();

      // ---- galaxy row
      rich(layer, 'cs-muted', 8, 13, 'Makin jauh galaksinya, makin cepat menjauh (panah).');
      picture.redraw();

      // ---- v-d chart
      rich(layer, 'cs-small', CHART.x0 - 4, CHART.y1 - 8, 'v (km/s)', 'end');
      axes(layer, CHART, ticks(100, 400), ticks(10000, 30000), (t) => String(t), (t) => fixed(t, 0));
      rich(layer, 'cs-small', CHART.x1, CHART.y0 + 22, 'd (Mpc)', 'end');
      for (const h of [60, 80]) {
        layer.append(svgEl('path', { class: 'cs-guide', d: pathOf([[cx(CHART, 0), cy(CHART, 0)], [cx(CHART, 400), cy(CHART, recessionSpeed(h, 400))]]) }));
      }
      layer.append(svgEl('path', { class: 'cs-curve', stroke: COLORS.line, d: pathOf([[cx(CHART, 0), cy(CHART, 0)], [cx(CHART, 400), cy(CHART, recessionSpeed(H0, 400))]]) }));
      const px0 = cx(CHART, d);
      const py0 = cy(CHART, v);
      layer.append(svgEl('path', { class: 'cs-guide', d: pathOf([[CHART.x0, py0], [px0, py0], [px0, CHART.y0]]) }));
      layer.append(svgEl('circle', { cx: px(px0), cy: px(py0), r: 4.5, fill: COLORS.point, stroke: '#ffffff', 'stroke-width': 1 }));
      rich(layer, 'cs-small', CHART.x0 + 4, CHART.y1 + 2, `kemiringan = H_{0} = ${H0} km/s/Mpc`, 'start', COLORS.line);
      rich(layer, 'cs-small', CHART.x0 + 4, CHART.y1 + 13, 'putus-putus: H_{0} = 60 dan 80', 'start');

      // ---- spectrum
      rich(layer, 'cs-muted', FULL.x0, 112, 'Garis hidrogen-alfa (Hα)');
      rich(layer, 'cs-small', FULL.x0, 124, 'Spektrum skematis');
      layer.append(svgEl('rect', { x: FULL.x0, y: FULL.y, width: FULL.x1 - FULL.x0, height: FULL.h, fill: 'url(#cs-spectrum-full)', rx: 2 }));
      const fx = (l: number) => FULL.x0 + ((l - FULL.l0) / (FULL.l1 - FULL.l0)) * (FULL.x1 - FULL.x0);
      layer.append(svgEl('line', { x1: px(fx(H_ALPHA_NM)), x2: px(fx(H_ALPHA_NM)), y1: FULL.y - 2, y2: FULL.y + FULL.h + 2, stroke: COLORS.rest, 'stroke-width': 1.5 }));
      layer.append(svgEl('line', { x1: px(fx(lambda)), x2: px(fx(lambda)), y1: FULL.y - 2, y2: FULL.y + FULL.h + 2, stroke: COLORS.observed, 'stroke-width': 1.5 }));
      rich(layer, 'cs-small', FULL.x0, FULL.y + FULL.h + 11, '400', 'start');
      rich(layer, 'cs-small', FULL.x1, FULL.y + FULL.h + 11, '800 nm', 'end');
      // the zoom window marked on the full bar
      layer.append(svgEl('rect', { x: px(fx(ZOOM.l0)), y: FULL.y - 3, width: px(fx(ZOOM.l1) - fx(ZOOM.l0)), height: FULL.h + 6, fill: 'none', stroke: '#ffffff', 'stroke-width': 1, 'stroke-dasharray': '2 2' }));
      rich(layer, 'cs-small', ZOOM.x0, ZOOM.y - 8, 'Diperbesar 650 sampai 730 nm');

      layer.append(svgEl('rect', { x: ZOOM.x0, y: ZOOM.y, width: ZOOM.x1 - ZOOM.x0, height: ZOOM.h, fill: 'url(#cs-spectrum-zoom)', rx: 2 }));
      const zx = (l: number) => ZOOM.x0 + ((l - ZOOM.l0) / (ZOOM.l1 - ZOOM.l0)) * (ZOOM.x1 - ZOOM.x0);
      const restX = zx(H_ALPHA_NM);
      const obsX = zx(lambda);
      layer.append(svgEl('line', { x1: px(restX), x2: px(restX), y1: ZOOM.y - 3, y2: ZOOM.y + ZOOM.h + 3, stroke: COLORS.rest, 'stroke-width': 2 }));
      layer.append(svgEl('line', { x1: px(obsX), x2: px(obsX), y1: ZOOM.y - 3, y2: ZOOM.y + ZOOM.h + 3, stroke: COLORS.observed, 'stroke-width': 2.5 }));
      if (obsX - restX > 14) arrow(layer, restX + 2, ZOOM.y + ZOOM.h / 2, obsX - 2, ZOOM.y + ZOOM.h / 2, '#ffffff', 1.5);
      rich(layer, 'cs-small', restX - 2, ZOOM.y + ZOOM.h + 13, `diam ${fixed(H_ALPHA_NM, 1)} nm`, 'start', COLORS.rest);
      rich(layer, 'cs-small', Math.min(obsX, ZOOM.x1), ZOOM.y + ZOOM.h + 25, `teramati ${fixed(lambda, 1)} nm`, obsX > 305 ? 'end' : 'start', COLORS.observed);
      rich(layer, 'cs-text', FULL.x0, 252, `z ≈ v/c = ${sig(z)}`);

      // ---- message
      rich(layer, 'cs-small', 8, 272, 'Tidak ada pusat pemuaian: dari galaksi mana pun, galaksi lain menjauh');
      rich(layer, 'cs-small', 8, 284, 'dengan pola yang sama, v = H_{0} d. Ukuran galaksi dan panah tidak berskala.');
      if (z > 0.1) rich(layer, 'cs-small', 8, 296, 'z > 0,1: z ≈ v/c makin kasar.', 'start', COLORS.observed);

      readout = {
        formulaHtml:
          `v = H<sub>0</sub> d = ${H0} km/s/Mpc × ${d} Mpc = <b>${fixed(v, 0)} km/s</b>` +
          `<br>z ≈ v/c = ${fixed(v, 0)} km/s / ${fixed(SPEED_OF_LIGHT_KMS, 0)} km/s = <b>${sig(z)}</b>` +
          `<br>λ = λ<sub>0</sub>(1 + z) = ${fixed(H_ALPHA_NM, 1)} nm × ${fixed(1 + z, 5)} = <b>${fixed(lambda, 1)} nm</b>`,
        items: [
          { label: 'Konstanta Hubble (H₀)', value: H0, unit: 'km/s/Mpc' },
          { label: 'Jarak galaksi (d)', value: d, unit: 'Mpc' },
          { label: 'Jarak galaksi dalam tahun cahaya', value: fixed(mly, 1), unit: 'juta tahun cahaya' },
          { label: 'Laju menjauh (v = H₀ d)', value: fixed(v, 0), unit: 'km/s' },
          { label: 'Pergeseran merah (z ≈ v/c)', value: sig(z) },
          { label: 'Panjang gelombang Hα diam (λ₀)', value: fixed(H_ALPHA_NM, 1), unit: 'nm' },
          { label: 'Panjang gelombang Hα teramati (λ)', value: fixed(lambda, 1), unit: 'nm' },
          { label: 'Pergeseran panjang gelombang (Δλ = λ − λ₀)', value: fixed(lambda - H_ALPHA_NM, 1), unit: 'nm' },
        ],
        note:
          (z > 0.1 ? 'z di atas 0,1: pendekatan z ≈ v/c cukup baik bila z kecil; makin mendekati 0,1 dan lebih besar, makin kasar, jadi nilai z dan λ di sini kurang tepat. ' : '') +
          `${MODEL_NOTE} Panjang gelombang Hα diam 656,3 nm adalah nilai yang dibulatkan. Warna bilah spektrum hanya skema.`,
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
