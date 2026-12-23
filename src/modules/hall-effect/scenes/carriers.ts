// Menengah level: the chain from the current to the carrier type. Drift speed v = I/(n e w t), Hall field E_H = v B, Hall voltage
// V_H = E_H w with its sign, then back from the "measured" V_H: n = I B/(e t |V_H|) and the carrier sign from the sign of V_H.
// Every number comes from core/physics/hall-effect.ts. Below: solid 3D bars of |V_H| for every thickness on the slider
// (same material, I and B), linear scale, each behind a slab of that thickness, with the chosen thickness highlighted: a thinner slab gives a larger Hall voltage. Static scene.
import {
  SLAB_WIDTH,
  densityFromHall,
  driftSpeed,
  hallField,
  hallVoltage,
  signFromHall,
} from '../../../core/physics/hall-effect';
import { createPicture3d, floor } from '../../../core/picture3d';
import { svgEl } from '../../../core/svg';
import type { Readout, Scene } from '../../../core/types';
import { COLORS, COPPER_NOTE, MODEL_NOTE, carrierColor, materialOf, mountSvg, px, rich, sci3, si, siParts, toAmpere, toMetre, toTesla, hallParts, hallText, COPPER_STAGE_LINES, WIDTH_TEXT } from './view';

export interface CarriersValues {
  material: string;
  /** Current, mA. */
  current: number;
  /** Field, mT. */
  field: number;
  /** Thickness, μm. */
  thickness: number;
}

/** Thicknesses on the slider, μm. */
const THICKNESSES = Array.from({ length: 10 }, (_, i) => 50 * (i + 1));
/** Solid bars, world px: middle of the first column, step between columns and height of the tallest bar. */
const BARS = { x: -154, step: 34, height: 52 };
const STEP = 16; // px, how far the slabs in front lie below the bars
const SLAB_PX_PER_UM = 0.036; // drawn thickness of the slab in front of each bar

export function createScene(host: HTMLElement): Scene<CarriersValues> {
  const { root, svg } = mountSvg(
    host,
    'Rantai perhitungan efek Hall: laju hanyut, medan Hall, tegangan Hall, konsentrasi pembawa dari tegangan terukur, dan jenis pembawa, serta batang tegangan Hall untuk tiap tebal keping',
  );
  const layer = svgEl('g');
  svg.append(layer);
  let readout: Readout;
  let current: CarriersValues;

  // One column per thickness: a slab of that thickness in front and a bar of |V_H| behind it.
  const picture = createPicture3d(svg, { cx: 206, cy: 220, scale: 1, yaw: 0.12, pitch: 0.32 }, (view) => {
    const m = materialOf(current.material);
    const at = (tUm: number) => Math.abs(hallVoltage(m, toAmpere(current.current), toTesla(current.field), toMetre(tUm)));
    const maxV = at(THICKNESSES[0]);
    const [left, right] = [BARS.x - 24, BARS.x + 9 * BARS.step + 24];
    floor(view, left, right, -STEP, 64, '#1f3147', 6);
    floor(view, left, right, 0, 24, '#27405c', -16, STEP);
    THICKNESSES.forEach((tUm, i) => {
      const x = BARS.x + i * BARS.step;
      const h = (at(tUm) / maxV) * BARS.height;
      const chosen = tUm === current.thickness;
      const thick = tUm * SLAB_PX_PER_UM;
      view.box([x, h / 2, -16], [22, h, 14], chosen ? COLORS.point : '#526074');
      view.box([x, thick / 2 - STEP, 16], [24, thick, 18], chosen ? '#e2e8f0' : '#94a3b8', { bias: 40 });
      view.label([x, -STEP, 38], chosen ? 'he-strong' : 'he-small', String(tUm), { dy: 12, fill: chosen ? COLORS.point : undefined });
      if (chosen) view.label([x, h, -16], 'he-strong', hallText(at(tUm), false), { dy: -7, fill: COLORS.point });
    });
  }, 'he-halo', { yaw: 0.12, pitch: [0.15, 0.4] });

  return {
    update(values: CarriersValues) {
      const m = materialOf(values.material);
      const amperes = toAmpere(values.current);
      const field = toTesla(values.field);
      const thickness = toMetre(values.thickness);
      const v = driftSpeed(m, amperes, thickness);
      const eh = hallField(m, amperes, field, thickness);
      const vh = hallVoltage(m, amperes, field, thickness);
      const nBack = densityFromHall(amperes, field, thickness, vh);
      const signBack = signFromHall(vh);
      const color = carrierColor(m);
      layer.replaceChildren();

      rich(layer, 'he-strong', 8, 16, `${m.name}: n = ${sci3(m.density)} m⁻³`);
      rich(layer, 'he-muted', 8, 30, `I = ${values.current} mA, B = ${values.field} mT, t = ${values.thickness} μm, w = ${WIDTH_TEXT}`);

      // chain of steps
      const steps: [string, string, string][] = [
        ['laju hanyut', 'v = I / (n e w t)', si(v, 'm/s')],
        ['medan Hall', 'E_{H} = v B', si(eh, 'V/m')],
        ['tegangan Hall', 'V_{H} = E_{H} w (dengan tanda)', hallText(vh)],
        ['n dari V_{H} terukur', 'n = I B / (e t |V_{H}|)', `${sci3(nBack)} m⁻³`],
        ['jenis pembawa', `tanda V_{H}: ${vh > 0 ? 'positif' : 'negatif'}`, signBack < 0 ? 'elektron' : 'lubang'],
      ];
      steps.forEach(([name, formula, value], i) => {
        const y = 50 + i * 20;
        layer.append(
          svgEl('rect', { x: 8, y: y - 11, width: 384, height: 18, rx: 4, fill: 'rgba(148, 163, 184, 0.1)', stroke: 'rgba(148, 163, 184, 0.35)' }),
          svgEl('circle', { cx: 21, cy: y - 2, r: 8, fill: i === 4 ? color : COLORS.curve }),
        );
        layer.append(svgEl('text', { class: 'he-sign', x: 21, y: px(y + 1.5), 'text-anchor': 'middle' }, String(i + 1)));
        rich(layer, 'he-muted', 34, y + 1.5, name);
        rich(layer, 'he-text', 146, y + 1.5, formula);
        rich(layer, i === 2 || i === 4 ? 'he-strong' : 'he-text', 386, y + 1.5, value, 'end', i === 4 ? color : i === 2 ? COLORS.curve : undefined);
      });

      // bars of |V_H| against thickness
      current = values;
      picture.redraw();
      rich(layer, 'he-text', 8, 150, '|V_{H}| untuk tiap tebal t (bahan, I, dan B sama):');
      rich(layer, 'he-muted', 392, 150, 'makin tipis, makin besar', 'end');
      rich(layer, 'he-small', 8, 272, 't (μm)');
      rich(layer, 'he-small', 200, 284, m.id === 'copper' ? COPPER_STAGE_LINES[0].replace(/;$/, '.') : 'Model satu pembawa; nilai bahan dibulatkan dan ilustratif.', 'middle');
      rich(layer, 'he-small', 200, 296, 'Tinggi batang memakai skala linear; tebal keping di depannya sebanding dengan t.', 'middle');

      const vhParts = hallParts(vh);
      const formulaHtml =
        `v = I / (n e w t) = ${values.current} mA / (${sci3(m.density)} m<sup>−3</sup> × e × ${WIDTH_TEXT} × ${values.thickness} μm) = <b>${si(v, 'm/s')}</b>` +
        `<br>E<sub>H</sub> = v B = ${si(v, 'm/s')} × ${values.field} mT = <b>${si(eh, 'V/m')}</b>` +
        `<br>V<sub>H</sub> = E<sub>H</sub> w = ${si(eh, 'V/m')} × ${WIDTH_TEXT} = <b>${hallText(vh)}</b> (V<sub>atas</sub> − V<sub>bawah</sub>)` +
        `<br>n = I B / (e t |V<sub>H</sub>|) = <b>${sci3(nBack)} m<sup>−3</sup></b>; ${vh > 0 ? 'V<sub>H</sub> &gt; 0 → elektron' : 'V<sub>H</sub> &lt; 0 → lubang'}`;

      readout = {
        formulaHtml,
        items: [
          { label: 'Bahan', value: m.name },
          { label: 'Lebar keping (w, tetap)', value: SLAB_WIDTH * 1000, unit: 'mm' },
          { label: 'Laju hanyut (besar kecepatan hanyut v)', ...siParts(v, 'm/s') },
          { label: 'Medan Hall (E_H)', ...siParts(eh, 'V/m') },
          { label: 'Tegangan Hall (V_H = V_atas − V_bawah)', value: vhParts.value, unit: vhParts.unit },
          { label: 'n dihitung balik dari V_H', value: sci3(nBack), unit: 'm⁻³' },
          { label: 'Jenis pembawa dari tanda V_H', value: signBack < 0 ? 'elektron (negatif)' : 'lubang (positif)' },
        ],
        note: `${m.id === 'copper' ? `${COPPER_NOTE} ` : ''}${MODEL_NOTE} Laju hanyut adalah laju rata-rata pembawa sepanjang keping, jauh lebih kecil daripada laju gerak acaknya (sekitar 10⁵–10⁶ m/s).`,
      };
      return readout;
    },
    tick() {
      return readout;
    },
    reset() {
      picture.resetView();
      if (current) picture.redraw();
    },
    destroy() {
      root.remove();
    },
  };
}
