// Dasar level: a Hall slab seen from above. Current I flows to the right (+x), the field B points out of the page (+z). The
// carriers drift (electrons to the left, holes to the right), the magnetic force pushes both kinds to the bottom (-y) edge, and
// the opposite charge is left on the top edge. A voltmeter between the top and bottom contacts shows V_H = V_top - V_bottom from
// hallVoltage() in core/physics/hall-effect.ts: positive for electrons, negative for holes. The thickness is fixed at 100 μm.
// The number of charge symbols is illustrative and does not scale with V_H. Static scene.
import { hallCoefficient, hallVoltage } from '../../../core/physics/hall-effect';
import { svgEl } from '../../../core/svg';
import type { Readout, Scene } from '../../../core/types';
import {
  COLORS,
  COPPER_NOTE,
  MODEL_NOTE,
  arrow,
  carrier,
  carrierColor,
  carrierName,
  fieldOut,
  materialOf,
  mountSvg,
  px,
  rich,
  sci3,
  toAmpere,
  toTesla,
  hallParts,
  hallText,
  hallCoefficientText,
  COPPER_STAGE_LINES,
  WIDTH_TEXT,
} from './view';

export interface HallValues {
  material: string;
  /** Current, mA. */
  current: number;
  /** Field, mT. */
  field: number;
}

/** Fixed thickness of the slab on this level, μm. */
const DASAR_THICKNESS_UM = 100;

const SLAB = { x: 62, y: 70, width: 196, height: 104 };

export function createScene(host: HTMLElement): Scene<HallValues> {
  const { root, svg } = mountSvg(
    host,
    'Keping Hall dilihat dari atas: arus ke kanan, medan magnet keluar halaman, pembawa muatan terdorong ke tepi bawah, dan voltmeter yang membaca tegangan Hall',
  );
  const layer = svgEl('g');
  svg.append(layer);
  let readout: Readout;

  return {
    update(values: HallValues) {
      const m = materialOf(values.material);
      const current = toAmpere(values.current);
      const field = toTesla(values.field);
      const thickness = DASAR_THICKNESS_UM * 1e-6;
      const vh = hallVoltage(m, current, field, thickness);
      const rh = hallCoefficient(m);
      const vhText = hallText(vh);
      const sign = m.sign;
      const color = carrierColor(m);
      layer.replaceChildren();

      // header
      rich(layer, 'he-strong', 8, 16, m.name);
      rich(layer, 'he-muted', 8, 30, `pembawa muatan: ${carrierName(m)} (${sign < 0 ? 'negatif' : 'positif'})`, 'start', color);
      fieldOut(layer, 262, 12, 5);
      rich(layer, 'he-text', 272, 16, `B = ${values.field} mT`, 'start', COLORS.field);
      rich(layer, 'he-small', 262, 30, 'keluar dari halaman');

      // slab
      const { x, y, width, height } = SLAB;
      const right = x + width;
      const bottom = y + height;
      layer.append(svgEl('rect', { x, y, width, height, rx: 3, fill: 'rgba(148, 163, 184, 0.16)', stroke: COLORS.slab, 'stroke-width': 1.5 }));
      // edge strips: the bottom edge takes the carriers' sign, the top edge the opposite sign
      const edgeColor = (s: -1 | 1) => (s < 0 ? COLORS.electron : COLORS.hole);
      layer.append(
        svgEl('rect', { x, y, width, height: 14, fill: edgeColor((-sign) as -1 | 1), 'fill-opacity': 0.18 }),
        svgEl('rect', { x, y: bottom - 14, width, height: 14, fill: edgeColor(sign), 'fill-opacity': 0.18 }),
      );
      for (let i = 0; i < 8; i++) {
        const cx = x + 14 + (i * (width - 28)) / 7;
        if (i === 3 || i === 4) continue; // leave room for the Hall contacts
        carrier(layer, cx, y + 7, (-sign) as -1 | 1, 5);
        carrier(layer, cx, bottom - 7, sign, 5);
      }
      // field symbols and drifting carriers inside
      for (const fy of [y + 26, y + 52, y + 78]) {
        for (let i = 0; i < 5; i++) fieldOut(layer, x + 22 + i * 38, fy, 3.5, 0.45);
      }
      const drift = sign < 0 ? -1 : 1;
      for (const [cx, cy] of [
        [x + 40, y + 39],
        [x + 154, y + 39],
        [x + 40, y + 65],
      ] as [number, number][]) {
        carrier(layer, cx, cy, sign);
        arrow(layer, cx + drift * 8, cy, cx + drift * 24, cy, color, 2);
      }
      // highlighted carrier with both forces
      const hx = x + 118;
      const hy = y + 66;
      carrier(layer, hx, hy, sign, 7);
      arrow(layer, hx + drift * 9, hy, hx + drift * 30, hy, color, 2.5);
      rich(layer, 'he-small', hx + drift * 30, hy - 5, 'v', drift < 0 ? 'end' : 'start', color);
      arrow(layer, hx, hy + 8, hx, hy + 28, COLORS.force, 3);
      rich(layer, 'he-small', hx + 6, hy + 26, 'F_{B}', 'start', COLORS.force);
      arrow(layer, hx, hy - 8, hx, hy - 28, COLORS.electric, 3);
      rich(layer, 'he-small', hx + 6, hy - 22, 'F_{E}', 'start', COLORS.electric);

      // current leads
      layer.append(svgEl('line', { x1: 14, x2: x, y1: y + height / 2, y2: y + height / 2, stroke: COLORS.current, 'stroke-width': 3 }));
      arrow(layer, 16, y + height / 2, 52, y + height / 2, COLORS.current, 3);
      rich(layer, 'he-text', 14, y + height / 2 - 8, `I = ${values.current} mA`, 'start', COLORS.current);
      layer.append(svgEl('line', { x1: right, x2: right + 24, y1: y + height / 2, y2: y + height / 2, stroke: COLORS.current, 'stroke-width': 3 }));
      arrow(layer, right, y + height / 2, right + 26, y + height / 2, COLORS.current, 3);

      // Hall contacts and the voltmeter
      const cx = x + width / 2 + 8;
      const vmX = 336;
      const vmY = y + height / 2;
      layer.append(
        svgEl('polyline', { class: 'he-wire', points: `${px(cx)},${y} ${px(cx)},${y - 14} ${vmX},${y - 14} ${vmX},${vmY - 22}` }),
        svgEl('polyline', { class: 'he-wire', points: `${px(cx)},${bottom} ${px(cx)},${bottom + 14} ${vmX},${bottom + 14} ${vmX},${vmY + 22}` }),
        svgEl('rect', { x: px(cx - 5), y: y - 3, width: 10, height: 6, fill: '#e2e8f0' }),
        svgEl('rect', { x: px(cx - 5), y: bottom - 3, width: 10, height: 6, fill: '#e2e8f0' }),
        svgEl('circle', { cx: vmX, cy: vmY, r: 22, fill: '#1e293b', stroke: '#e2e8f0', 'stroke-width': 1.8 }),
      );
      rich(layer, 'he-strong', vmX, vmY + 4.5, 'V', 'middle');
      rich(layer, 'he-small', cx + 6, y - 18, 'atas (+y)');
      rich(layer, 'he-small', cx + 6, bottom + 24, 'bawah (−y)');
      // polarity marks at the voltmeter terminals: the top contact is higher for electrons, lower for holes
      rich(layer, 'he-strong', vmX + 12, vmY - 26, sign < 0 ? '+' : '−', 'start', sign < 0 ? COLORS.hole : COLORS.electron);
      rich(layer, 'he-strong', vmX + 12, vmY + 34, sign < 0 ? '−' : '+', 'start', sign < 0 ? COLORS.electron : COLORS.hole);

      // result
      rich(layer, 'he-text', 200, 216, 'V_{H} = V_{atas} − V_{bawah} =', 'end');
      rich(layer, 'he-big', 206, 217, vhText, 'start', COLORS.curve);
      rich(
        layer,
        'he-text',
        200,
        236,
        sign < 0
          ? 'V_{H} positif: tepi bawah bermuatan negatif, jadi pembawanya elektron'
          : 'V_{H} negatif: tepi bawah bermuatan positif, jadi pembawanya lubang',
        'middle',
      );
      rich(layer, 'he-small', 200, 254, `tebal keping t = ${DASAR_THICKNESS_UM} μm (tetap), lebar w = ${WIDTH_TEXT}; jumlah tanda muatan hanya ilustrasi`, 'middle');
      if (m.id === 'copper') {
        rich(layer, 'he-small', 200, 270, COPPER_STAGE_LINES[0], 'middle');
        rich(layer, 'he-small', 200, 282, COPPER_STAGE_LINES[1], 'middle');
      } else {
        rich(layer, 'he-small', 200, 270, 'Model satu pembawa muatan; nilai bahan dibulatkan', 'middle');
        rich(layer, 'he-small', 200, 282, 'dan ilustratif. Gaya listrik F_{E} mengimbangi gaya magnet F_{B}.', 'middle');
      }

      const parts = hallParts(vh);
      const nText = sci3(m.density);
      const magnitude = hallText(Math.abs(vh), false);
      const formulaHtml =
        `R<sub>H</sub> = 1 / (n q) = 1 / (${nText} m<sup>−3</sup> × (${sign < 0 ? '−' : '+'}e)) = <b>${hallCoefficientText(rh)} m<sup>3</sup>/C</b>` +
        `<br>|V<sub>H</sub>| = I B / (n e t) = ${values.current} mA × ${values.field} mT / (${nText} m<sup>−3</sup> × e × ${DASAR_THICKNESS_UM} μm) = ${magnitude}` +
        `<br>V<sub>H</sub> = V<sub>atas</sub> − V<sub>bawah</sub> = −R<sub>H</sub> I B / t = <b>${vhText}</b>` +
        `<br>${sign < 0 ? 'V<sub>H</sub> &gt; 0 → pembawa muatan negatif (elektron)' : 'V<sub>H</sub> &lt; 0 → pembawa muatan positif (lubang)'}`;

      readout = {
        formulaHtml,
        items: [
          { label: 'Bahan', value: m.name },
          { label: 'Arus (I)', value: values.current, unit: 'mA' },
          { label: 'Medan magnet (B)', value: values.field, unit: 'mT' },
          { label: 'Tebal keping (t, tetap)', value: DASAR_THICKNESS_UM, unit: 'μm' },
          { label: 'Konsentrasi pembawa (n)', value: nText, unit: 'm⁻³' },
          { label: 'Tegangan Hall (V_H = V_atas − V_bawah)', value: parts.value, unit: parts.unit },
          { label: 'Koefisien Hall (R_H)', value: hallCoefficientText(rh), unit: 'm³/C' },
          { label: 'Jenis pembawa dari tanda V_H', value: sign < 0 ? 'elektron (negatif)' : 'lubang (positif)' },
        ],
        note: `${m.id === 'copper' ? `${COPPER_NOTE} ` : ''}${MODEL_NOTE} Jumlah tanda muatan di gambar hanya ilustrasi. Pada tegangan Hall yang tetap, gaya listrik dari muatan di tepi mengimbangi gaya magnet, sehingga pembawa berikutnya bergerak lurus.`,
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
