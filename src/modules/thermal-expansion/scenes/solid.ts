// Dasar level: linear expansion of a rod and area expansion of a square plate with a round hole. Top: the rod at 20 deg C and at
// the chosen temperature, on a fixed scale so a longer rod visibly gains more. Bottom: the plate before and after (drawn at a fixed
// size) with the hole growing by the same fraction as the plate. The true change is far too small to see, so every drawn change is
// EXAGGERATION times the true relative change; the numbers are the true ones. Physics from core/physics/thermal-expansion.ts.
import { SOLIDS, areaChange, lengthChange, temperatureChange } from '../../../core/physics/thermal-expansion';
import { svgEl } from '../../../core/svg';
import type { Readout, Scene } from '../../../core/types';
import { COLORS, alphaText, changeColor, factor, fixed, mountSvg, px, rich, signed } from './view';

export interface SolidValues {
  material: string;
  /** L0, cm (at 20 deg C). */
  length: number;
  /** Final temperature, deg C. */
  temperature: number;
}

const EXAGGERATION = 100;
const ROD = { x0: 50, perCm: 2.5, h: 13, yBefore: 26, yAfter: 48 };
const PLATE = { side: 90, xBefore: 62, xAfter: 193, y: 172 };

/** A signed change that keeps its decimals at zero ("0,000"), like the readout. */
const change = (v: number, digits: number): string => (v === 0 ? fixed(v, digits) : signed(v, digits));

function plate(layer: SVGElement, cx: number, cy: number, side: number, color: string): void {
  const s = side / 2;
  const r = side / 4;
  const d =
    `M${px(cx - s)} ${px(cy - s)}h${px(side)}v${px(side)}h${px(-side)}Z` +
    `M${px(cx + r)} ${px(cy)}a${px(r)} ${px(r)} 0 1 0 ${px(-2 * r)} 0a${px(r)} ${px(r)} 0 1 0 ${px(2 * r)} 0Z`;
  layer.append(svgEl('path', { d, fill: color, 'fill-opacity': 0.75, 'fill-rule': 'evenodd', stroke: color }));
}

export function createScene(host: HTMLElement): Scene<SolidValues> {
  const { root, svg } = mountSvg(
    host,
    'Batang sebelum dan sesudah suhunya berubah, serta pelat persegi berlubang sebelum dan sesudah; perubahan ukuran digambar diperbesar dan lubang berubah searah dengan pelat',
  );
  const layer = svgEl('g');
  svg.append(layer);
  let readout: Readout;

  return {
    update(values: SolidValues) {
      const m = SOLIDS[String(values.material)] ?? SOLIDS.iron;
      const L0 = values.length;
      const T = values.temperature;
      const dT = temperatureChange(T);
      const L0mm = L0 * 10;
      const dL = lengthChange(m.alpha, L0mm, dT);
      const A0 = L0 * L0;
      const dA = areaChange(m.alpha, A0, dT);
      const d0 = L0mm / 2;
      const dD = lengthChange(m.alpha, d0, dT);
      const stretch = 1 + (EXAGGERATION * dL) / L0mm;
      const color = changeColor(dT);
      const tText = `${fixed(T, 0)} °C`;
      layer.replaceChildren();

      // ---- rod
      rich(layer, 'te-muted', 8, 14, `Batang ${m.name.toLowerCase()}, panjang awal L_{0} = ${L0} cm`);
      const w0 = L0 * ROD.perCm;
      const w1 = w0 * stretch;
      layer.append(svgEl('rect', { x: ROD.x0, y: ROD.yBefore, width: px(w0), height: ROD.h, fill: COLORS.before, 'fill-opacity': 0.75 }));
      layer.append(svgEl('rect', { x: ROD.x0, y: ROD.yAfter, width: px(w1), height: ROD.h, fill: color, 'fill-opacity': 0.85 }));
      layer.append(svgEl('line', { class: 'te-guide', x1: px(ROD.x0 + w0), x2: px(ROD.x0 + w0), y1: ROD.yBefore - 3, y2: ROD.yAfter + ROD.h + 6 }));
      rich(layer, 'te-muted', ROD.x0 - 5, ROD.yBefore + 10, '20 °C', 'end');
      rich(layer, 'te-muted', ROD.x0 - 5, ROD.yAfter + 10, tText, 'end', color);
      rich(layer, 'te-strong', ROD.x0, 78, `ΔL = ${change(dL, 3)} mm`, 'start', color);
      rich(layer, 'te-text', ROD.x0 + 112, 78, `L = ${fixed(L0mm + dL, 3)} mm`);

      // ---- plate with a hole
      rich(layer, 'te-muted', 8, 104, `Pelat persegi, sisi ${L0} cm, dengan lubang di tengah`);
      plate(layer, PLATE.xBefore, PLATE.y, PLATE.side, COLORS.before);
      plate(layer, PLATE.xAfter, PLATE.y, PLATE.side * stretch, color);
      const s = PLATE.side / 2;
      layer.append(
        svgEl('rect', { x: px(PLATE.xAfter - s), y: px(PLATE.y - s), width: PLATE.side, height: PLATE.side, fill: 'none', stroke: '#ffffff', 'stroke-dasharray': '3 3' }),
        svgEl('circle', { cx: PLATE.xAfter, cy: PLATE.y, r: PLATE.side / 4, fill: 'none', stroke: '#ffffff', 'stroke-dasharray': '3 3' }),
      );
      rich(layer, 'te-muted', PLATE.xBefore, 243, '20 °C', 'middle');
      rich(layer, 'te-muted', PLATE.xAfter, 243, tText, 'middle', color);

      const tx = 262;
      rich(layer, 'te-muted', tx, 128, 'Luas pelat berubah:');
      rich(layer, 'te-strong', tx, 143, `ΔA = ${change(dA, 3)} cm²`, 'start', color);
      rich(layer, 'te-muted', tx, 167, `Lubang, d_{0} = ${fixed(d0, 0)} mm:`);
      rich(layer, 'te-strong', tx, 182, `Δd = ${change(dD, 4)} mm`, 'start', color);
      const verdict = dT > 0 ? ['Pelat membesar,', 'lubang ikut membesar.'] : dT < 0 ? ['Pelat menyusut,', 'lubang ikut mengecil.'] : ['Suhu tidak berubah,', 'ukuran tetap.'];
      rich(layer, 'te-text', tx, 205, verdict[0]);
      rich(layer, 'te-text', tx, 219, verdict[1]);

      rich(layer, 'te-text', 8, 272, `Perubahan ukuran digambar ${EXAGGERATION} kali lebih besar agar terlihat.`);
      rich(layer, 'te-muted', 8, 288, 'Garis putus-putus: ukuran pada 20 °C. Angka di layar adalah nilai sebenarnya.');

      const dTf = factor(fixed(dT, 0), 'K');
      readout = {
        formulaHtml:
          `ΔT = T − 20 °C = <b>${fixed(dT, 0)} K</b>` +
          `<br>ΔL = α L<sub>0</sub> ΔT = ${alphaText(m.alpha)} /K × ${fixed(L0mm, 0)} mm × ${dTf} = <b>${fixed(dL, 3)} mm</b>` +
          `<br>ΔA = 2α A<sub>0</sub> ΔT = 2 × ${alphaText(m.alpha)} /K × ${fixed(A0, 0)} cm<sup>2</sup> × ${dTf} = <b>${fixed(dA, 3)} cm<sup>2</sup></b>` +
          `<br>Δd = α d<sub>0</sub> ΔT = ${alphaText(m.alpha)} /K × ${fixed(d0, 0)} mm × ${dTf} = <b>${fixed(dD, 4)} mm</b>`,
        items: [
          { label: 'Bahan', value: m.name },
          { label: 'Koefisien muai panjang (α)', value: alphaText(m.alpha), unit: '/K' },
          { label: 'Perubahan suhu (ΔT)', value: fixed(dT, 0), unit: 'K' },
          { label: 'Perubahan panjang batang (ΔL)', value: fixed(dL, 3), unit: 'mm' },
          { label: 'Panjang batang akhir (L)', value: fixed(L0mm + dL, 3), unit: 'mm' },
          { label: 'Luas pelat awal (A₀)', value: fixed(A0, 0), unit: 'cm²' },
          { label: 'Perubahan luas pelat (ΔA)', value: fixed(dA, 3), unit: 'cm²' },
          { label: 'Diameter lubang akhir (d)', value: fixed(d0 + dD, 4), unit: 'mm' },
          { label: 'Perubahan diameter lubang (Δd)', value: fixed(dD, 4), unit: 'mm' },
        ],
        note: 'Ukuran awal diberikan pada 20 °C. Koefisien muai adalah nilai buku teks yang dibulatkan dan dianggap tetap. A₀ adalah luas persegi penuh (sisi × sisi), termasuk daerah lubang. Gambar pelat selalu sama besar di layar, berapa pun panjang sisinya.',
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
