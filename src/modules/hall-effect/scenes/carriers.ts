// Menengah level: the chain from the current to the carrier type. Drift speed v = I/(n e w t), Hall field E_H = v B, Hall voltage
// V_H = E_H w with its sign, then back from the "measured" V_H: n = I B/(e t |V_H|) and the carrier sign from the sign of V_H.
// Every number comes from core/physics/hall-effect.ts. Below: bars of |V_H| for every thickness on the slider (same material,
// I and B), linear scale, with the chosen thickness highlighted: a thinner slab gives a larger Hall voltage. Static scene.
import {
  SLAB_WIDTH,
  densityFromHall,
  driftSpeed,
  hallField,
  hallVoltage,
  signFromHall,
} from '../../../core/physics/hall-effect';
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
const BARS = { x: 40, y: 192, width: 340, height: 62 };

export function createScene(host: HTMLElement): Scene<CarriersValues> {
  const { root, svg } = mountSvg(
    host,
    'Rantai perhitungan efek Hall: laju hanyut, medan Hall, tegangan Hall, konsentrasi pembawa dari tegangan terukur, dan jenis pembawa, serta batang tegangan Hall untuk tiap tebal keping',
  );
  const layer = svgEl('g');
  svg.append(layer);
  let readout: Readout;

  return {
    update(values: CarriersValues) {
      const m = materialOf(values.material);
      const current = toAmpere(values.current);
      const field = toTesla(values.field);
      const thickness = toMetre(values.thickness);
      const v = driftSpeed(m, current, thickness);
      const eh = hallField(m, current, field, thickness);
      const vh = hallVoltage(m, current, field, thickness);
      const nBack = densityFromHall(current, field, thickness, vh);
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
        const y = 52 + i * 25;
        layer.append(
          svgEl('rect', { x: 8, y: y - 13, width: 384, height: 22, rx: 4, fill: 'rgba(148, 163, 184, 0.1)', stroke: 'rgba(148, 163, 184, 0.35)' }),
          svgEl('circle', { cx: 21, cy: y - 2, r: 8, fill: i === 4 ? color : COLORS.curve }),
        );
        layer.append(svgEl('text', { class: 'he-sign', x: 21, y: px(y + 1.5), 'text-anchor': 'middle' }, String(i + 1)));
        rich(layer, 'he-muted', 34, y + 1.5, name);
        rich(layer, 'he-text', 146, y + 1.5, formula);
        rich(layer, i === 2 || i === 4 ? 'he-strong' : 'he-text', 386, y + 1.5, value, 'end', i === 4 ? color : i === 2 ? COLORS.curve : undefined);
      });

      // bars of |V_H| against thickness
      const { x, y, width, height } = BARS;
      const bottom = y + height;
      const maxV = Math.abs(hallVoltage(m, current, field, toMetre(THICKNESSES[0])));
      rich(layer, 'he-text', 8, 182, '|V_{H}| untuk tiap tebal t (bahan, I, dan B sama):');
      rich(layer, 'he-muted', 392, 182, 'makin tipis, makin besar', 'end');
      const slot = width / THICKNESSES.length;
      for (const tUm of THICKNESSES) {
        const value = Math.abs(hallVoltage(m, current, field, toMetre(tUm)));
        const h = (value / maxV) * height;
        const bx = x + (tUm / 50 - 1) * slot + 4;
        const chosen = tUm === values.thickness;
        layer.append(
          svgEl('rect', {
            x: px(bx),
            y: px(bottom - h),
            width: px(slot - 8),
            height: px(h),
            fill: chosen ? COLORS.point : COLORS.slab,
            'fill-opacity': chosen ? 0.95 : 0.45,
          }),
        );
        rich(layer, chosen ? 'he-strong' : 'he-small', bx + (slot - 8) / 2, bottom + 12, String(tUm), 'middle', chosen ? COLORS.point : undefined);
        if (chosen) {
          const label = hallText(Math.abs(vh), false);
          if (h > height - 14) {
            // a tall bar: put the value beside it so it does not cover the bar's top
            rich(layer, 'he-strong', bx + slot - 4, y + 10, label, 'start', COLORS.point);
          } else {
            const labelX = Math.min(Math.max(bx + (slot - 8) / 2, 44), 356);
            rich(layer, 'he-strong', labelX, bottom - h - 5, label, 'middle', COLORS.point);
          }
        }
      }
      layer.append(svgEl('line', { class: 'he-tick', x1: x, x2: x + width, y1: bottom, y2: bottom }));
      rich(layer, 'he-small', x - 4, bottom + 12, 't (μm)', 'end');
      rich(layer, 'he-small', 200, 284, m.id === 'copper' ? COPPER_STAGE_LINES[0].replace(/;$/, '.') : 'Model satu pembawa; nilai bahan dibulatkan dan ilustratif.', 'middle');
      rich(layer, 'he-small', 200, 296, 'Tinggi batang memakai skala linear; batang tertinggi = t 50 μm.', 'middle');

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
    reset() {},
    destroy() {
      root.remove();
    },
  };
}
