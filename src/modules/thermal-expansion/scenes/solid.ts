// Dasar level: linear expansion of a rod and area expansion of a square plate with a round hole. Top: the rod at 20 deg C and at
// the chosen temperature, on a fixed scale so a longer rod visibly gains more. Bottom: the plate before and after (drawn at a fixed
// size) with the hole growing by the same fraction as the plate. The true change is far too small to see, so every drawn change is
// EXAGGERATION times the true relative change; the numbers are the true ones. Physics from core/physics/thermal-expansion.ts.
import { SOLIDS, areaChange, lengthChange, temperatureChange } from '../../../core/physics/thermal-expansion';
import { arc, createPicture3d } from '../../../core/picture3d';
import { svgEl } from '../../../core/svg';
import type { Readout, Scene } from '../../../core/types';
import { shade, type Vec3, type View3d } from '../../../core/view3d';
import { COLORS, alphaText, changeColor, factor, fixed, mountSvg, rich, signed, stageSpace } from './view';

export interface SolidValues {
  material: string;
  /** L0, cm (at 20 deg C). */
  length: number;
  /** Final temperature, deg C. */
  temperature: number;
}

const EXAGGERATION = 100;
const ROD = { x0: 50, perCm: 2.5, h: 13, yBefore: 26, yAfter: 48 };
const PLATE = { side: 90, xBefore: 62, xAfter: 190, y: 172, depth: 12 };

/** A signed change that keeps its decimals at zero ("0,000"), like the readout. */
const change = (v: number, digits: number): string => (v === 0 ? fixed(v, digits) : signed(v, digits));

/** Upright square plate with a round hole through it, `side` wide around `center`. */
function plate(view: View3d, [x, y, z]: Vec3, side: number, color: string): void {
  const s = side / 2;
  const [front, back] = [z + PLATE.depth / 2, z - PLATE.depth / 2];
  // wall of the hole, seen through the opening
  const near = arc([x, y, front], side / 4);
  const far = arc([x, y, back], side / 4);
  for (let i = 0; i < near.length - 1; i += 4) {
    const angle = (2 * Math.PI * (i + 2)) / (near.length - 1);
    view.face([near[i], near[i + 2], near[i + 4], far[i + 4], far[i + 2], far[i]], shade(color, 0.55 - 0.2 * Math.sin(angle)), { bias: -200 });
  }
  // the box around it, painted before the front face
  const corners: [number, number][] = [[-s, -s], [s, -s], [s, s], [-s, s]];
  corners.forEach(([x0, y0], i) => {
    const [x1, y1] = corners[(i + 1) % 4];
    view.face([[x + x0, y + y0, back], [x + x1, y + y1, back], [x + x1, y + y1, front], [x + x0, y + y0, front]], shade(color, i === 2 ? 1.1 : 0.6), { bias: i === 0 ? -300 : -100 });
  });
  // front face as one outline that runs around the square, along a cut to the hole and around it the other way
  const start: Vec3 = [x + s, y, front];
  view.face([start, [x + s, y + s, front], [x - s, y + s, front], [x - s, y - s, front], [x + s, y - s, front], start, ...near.slice().reverse()], shade(color, 0.85));
}

export function createScene(host: HTMLElement): Scene<SolidValues> {
  const { root, svg } = mountSvg(
    host,
    'Batang sebelum dan sesudah suhunya berubah, serta pelat persegi berlubang sebelum dan sesudah; perubahan ukuran digambar diperbesar dan lubang berubah searah dengan pelat',
  );
  const layer = svgEl('g');
  svg.append(layer);
  const space = stageSpace(130, 150, -0.2, 0.22);
  let paint: (view: View3d) => void = () => {};
  const picture = createPicture3d(svg, space.camera, (view) => paint(view), 'te-halo', { yaw: 0.15, pitch: [0.1, 0.3] });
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
      rich(layer, 'te-strong', ROD.x0, 81, `ΔL = ${change(dL, 3)} mm`, 'start', color);
      rich(layer, 'te-text', ROD.x0 + 112, 81, `L = ${fixed(L0mm + dL, 3)} mm`);
      rich(layer, 'te-muted', 8, 104, `Pelat persegi, sisi ${L0} cm, dengan lubang di tengah`);

      paint = (view) => {
        const { at, text } = space;
        const dashed = (points: Vec3[]) => view.line(points, '#ffffff', 1, { dash: '3 3', bias: 400 });
        const half = ROD.h / 2;
        view.box(at(ROD.x0 + w0 / 2, ROD.yBefore + half), [w0, ROD.h, ROD.h], COLORS.before);
        view.box(at(ROD.x0 + w1 / 2, ROD.yAfter + half), [w1, ROD.h, ROD.h], color, { bias: 10 });
        dashed([at(ROD.x0 + w0, ROD.yBefore - 3, half), at(ROD.x0 + w0, ROD.yAfter + ROD.h + 6, half)]);
        text(view, 'te-muted', ROD.x0 - 6, ROD.yBefore + 10, '20 °C', 'end');
        text(view, 'te-muted', ROD.x0 - 6, ROD.yAfter + 10, tText, 'end', color);

        // ---- plate with a hole, and its size at 20 deg C as a dashed outline on the plate after the change
        plate(view, at(PLATE.xBefore, PLATE.y), PLATE.side, COLORS.before);
        plate(view, at(PLATE.xAfter, PLATE.y), PLATE.side * stretch, color);
        const s = PLATE.side / 2;
        const z = PLATE.depth / 2;
        dashed([[-s, -s], [s, -s], [s, s], [-s, s], [-s, -s]].map(([dx, dy]) => at(PLATE.xAfter + dx, PLATE.y + dy, z)));
        dashed(arc(at(PLATE.xAfter, PLATE.y, z), PLATE.side / 4));
        text(view, 'te-muted', PLATE.xBefore, 246, '20 °C', 'middle');
        text(view, 'te-muted', PLATE.xAfter, 246, tText, 'middle', color);
      };
      picture.redraw();

      const tx = 270;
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
    reset() {
      picture.resetView();
      picture.redraw();
    },
    destroy() {
      root.remove();
    },
  };
}
