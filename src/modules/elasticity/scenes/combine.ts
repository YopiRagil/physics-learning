// Lanjut level: two springs k1 and k2 joined in series (one below the other) or in parallel (side by side) and loaded by a
// total force F. Series: the same force acts on both and the extensions add. Parallel: both stretch the same amount and the
// forces add. Static scene: it redraws when a slider changes. The drawing scale for the extension is chosen per setting (so
// even a 2 m total extension fits) and written on screen; the unloaded spring lengths are not to scale.
import { formatFixed, formatNumber } from '../../../core/format';
import { twoSprings, type Connection } from '../../../core/physics/elasticity';
import { svgEl } from '../../../core/svg';
import type { Readout, Scene } from '../../../core/types';
import { COLORS, ceiling, createDim, mountSvg, niceFloor, short3, sig3, springPoints, withPrefix } from './view';

const CEILING_Y = 26;
const NATURAL_PX = 44; // drawn length of one unloaded spring (not to scale)
const REST_Y = CEILING_Y + 2 * NATURAL_PX; // bottom of the unloaded combination
const MAX_EXT_PX = 50; // largest drawn extension (total for series, common x for parallel)
const BLOCK_W = 50;
const BLOCK_H = 28;
const CENTER_X = 90;
const TABLE_X = 208;
const COLUMNS = { k: 288, force: 336, extension: 388 };

export interface CombineValues {
  /** 'series' or 'parallel' */
  connection: string;
  /** N/m */
  k1: number;
  /** N/m */
  k2: number;
  /** N */
  force: number;
}

/** Pure physics for this scene (core/physics/elasticity.ts): constants in N/m, forces in N, extensions in m, energies in J. */
export function computeCombine({ connection, k1, k2, force }: CombineValues) {
  const kind: Connection = connection === 'parallel' ? 'parallel' : 'series';
  return { kind, ...twoSprings(kind, k1, k2, force) };
}

const fmt = (v: number) => v.toFixed(1);

export function createScene(host: HTMLElement): Scene<CombineValues> {
  const { root, svg } = mountSvg(host, 'Dua pegas disusun seri atau paralel dan dibebani gaya');
  const title = svgEl('text', { class: 'el-muted', x: 10, y: 12 });
  svg.append(title);
  ceiling(svg, 30, 150, CEILING_Y);

  const restLine = svgEl('line', { class: 'el-guide', x1: 24, x2: 118, y1: REST_Y, y2: REST_Y });
  const restLine1 = svgEl('line', { class: 'el-guide', x1: 24, x2: 118, y1: CEILING_Y + NATURAL_PX, y2: CEILING_Y + NATURAL_PX });
  const spring1 = svgEl('polyline', { class: 'el-spring', stroke: COLORS.first });
  const spring2 = svgEl('polyline', { class: 'el-spring', stroke: COLORS.second });
  const plate = svgEl('line', { x1: 40, x2: 140, stroke: '#e2e8f0', 'stroke-width': 4, 'stroke-linecap': 'round' });
  const block = svgEl('rect', { class: 'el-block', x: CENTER_X - BLOCK_W / 2, width: BLOCK_W, height: BLOCK_H, rx: 3 });
  const forceLabel = svgEl('text', { class: 'el-strong', x: CENTER_X, 'text-anchor': 'middle' });
  const k1Label = svgEl('text', { class: 'el-strong el-halo', style: `fill:${COLORS.first}`, 'text-anchor': 'end' }, 'k₁');
  const k2Label = svgEl('text', { class: 'el-strong el-halo', style: `fill:${COLORS.second}`, 'text-anchor': 'end' }, 'k₂');
  const dim1 = createDim(svg);
  const dim2 = createDim(svg);
  const label1 = svgEl('text', { class: 'el-text el-halo' });
  const label2 = svgEl('text', { class: 'el-text el-halo' });
  svg.append(restLine, restLine1, spring1, spring2, plate, block, forceLabel, k1Label, k2Label, label1, label2);

  // table on the right: one row per spring and one for the combination
  const header = [
    svgEl('text', { class: 'el-muted', x: COLUMNS.k, y: 34, 'text-anchor': 'end' }, 'k (N/m)'),
    svgEl('text', { class: 'el-muted', x: COLUMNS.force, y: 34, 'text-anchor': 'end' }, 'F (N)'),
    svgEl('text', { class: 'el-muted', x: COLUMNS.extension, y: 34, 'text-anchor': 'end' }, 'x (m)'),
  ];
  svg.append(...header, svgEl('line', { class: 'el-axis', x1: TABLE_X, x2: 392, y1: 40, y2: 40 }));
  const row = (y: number, name: string, color?: string) => {
    const style: Record<string, string> = color ? { style: `fill:${color}` } : {};
    const cells = [
      svgEl('text', { class: 'el-strong', x: TABLE_X, y, ...style }, name),
      svgEl('text', { class: 'el-text', x: COLUMNS.k, y, 'text-anchor': 'end' }),
      svgEl('text', { class: 'el-text', x: COLUMNS.force, y, 'text-anchor': 'end' }),
      svgEl('text', { class: 'el-text', x: COLUMNS.extension, y, 'text-anchor': 'end' }),
    ];
    svg.append(...cells);
    return cells.slice(1);
  };
  const row1 = row(58, 'Pegas 1', COLORS.first);
  const row2 = row(76, 'Pegas 2', COLORS.second);
  const rowEq = row(94, 'Setara');
  const setRow = (cells: SVGTextElement[], k: number, f: number, x: number) => {
    cells[0].textContent = formatFixed(k, k % 1 === 0 ? 0 : 1);
    cells[1].textContent = formatFixed(f, 2);
    cells[2].textContent = sig3(x);
  };

  const connectionText = svgEl('text', { class: 'el-strong', x: TABLE_X, y: 156 });
  const scaleBar = svgEl('line', { class: 'el-axis', x1: TABLE_X, y1: 176, y2: 176 });
  const scaleTickA = svgEl('line', { class: 'el-axis', x1: TABLE_X, x2: TABLE_X, y1: 172, y2: 180 });
  const scaleTickB = svgEl('line', { class: 'el-axis', y1: 172, y2: 180 });
  const scaleText = svgEl('text', { class: 'el-text', y: 180 });
  svg.append(
    connectionText,
    scaleBar,
    scaleTickA,
    scaleTickB,
    scaleText,
    svgEl('text', { class: 'el-muted', x: TABLE_X, y: 198 }, 'Skala x menyesuaikan pengaturan.'),
    svgEl('text', { class: 'el-muted', x: TABLE_X, y: 214 }, 'Garis putus-putus: tanpa beban.'),
    svgEl('text', { class: 'el-muted', x: TABLE_X, y: 230 }, 'Panjang awal pegas tidak berskala.'),
  );
  const rule1 = svgEl('text', { class: 'el-strong', x: 10, y: 250 });
  const rule2 = svgEl('text', { class: 'el-strong', x: 10, y: 266 });
  const compare = svgEl('text', { class: 'el-text', x: 10, y: 282 });
  svg.append(rule1, rule2, compare);

  let readout: Readout;

  function update(values: CombineValues): Readout {
    const { k1, k2, force } = values;
    const r = computeCombine(values);
    const series = r.kind === 'series';
    const xMax = series ? r.extension1 + r.extension2 : r.extension;
    const pxPerM = niceFloor(MAX_EXT_PX / xMax);
    const e1 = r.extension1 * pxPerM;
    const e2 = r.extension2 * pxPerM;
    const barMeters = niceFloor(MAX_EXT_PX / pxPerM);
    const barEnd = TABLE_X + barMeters * pxPerM;

    title.textContent = series ? 'Dua pegas seri (satu di bawah yang lain)' : 'Dua pegas paralel (berdampingan)';
    connectionText.textContent = series ? 'Susunan seri' : 'Susunan paralel';

    let endY: number;
    if (series) {
      const y1 = CEILING_Y + NATURAL_PX + e1; // bottom of spring 1
      endY = REST_Y + e1 + e2;
      spring1.setAttribute('points', springPoints(CENTER_X, CEILING_Y, y1, 6, 6, 8));
      spring2.setAttribute('points', springPoints(CENTER_X, y1, endY, 6, 6, 8));
      plate.setAttribute('visibility', 'hidden');
      restLine1.setAttribute('visibility', 'visible');
      dim1.set(104, CEILING_Y + NATURAL_PX, y1);
      dim2.set(104, REST_Y + e1, endY);
      label1.setAttribute('x', '110');
      label1.setAttribute('y', fmt((CEILING_Y + NATURAL_PX + y1) / 2 + 4));
      label1.textContent = `x₁ = ${short3(r.extension1)} m`;
      label2.setAttribute('x', '122');
      label2.setAttribute('y', fmt(Math.min((REST_Y + e1 + endY) / 2 + 4, endY - 6)));
      label2.textContent = `x₂ = ${short3(r.extension2)} m`;
      k1Label.setAttribute('x', '78');
      k1Label.setAttribute('y', fmt((CEILING_Y + y1) / 2 + 4));
      k2Label.setAttribute('x', '78');
      k2Label.setAttribute('y', fmt((y1 + endY) / 2 + 4));
    } else {
      endY = REST_Y + e1;
      const xs = [55, 125];
      spring1.setAttribute('points', springPoints(xs[0], CEILING_Y, endY, 9, 8, 8));
      spring2.setAttribute('points', springPoints(xs[1], CEILING_Y, endY, 9, 8, 8));
      plate.setAttribute('visibility', 'visible');
      plate.setAttribute('y1', fmt(endY));
      plate.setAttribute('y2', fmt(endY));
      restLine1.setAttribute('visibility', 'hidden');
      dim1.set(150, REST_Y, endY);
      dim2.hide();
      label1.setAttribute('x', '156');
      label1.setAttribute('y', fmt((REST_Y + endY) / 2 + 4));
      label1.textContent = `x = ${short3(r.extension)} m`;
      label2.textContent = '';
      k1Label.setAttribute('x', '43');
      k1Label.setAttribute('y', fmt((CEILING_Y + endY) / 2 + 4));
      k2Label.setAttribute('x', '113');
      k2Label.setAttribute('y', fmt((CEILING_Y + endY) / 2 + 4));
    }
    block.setAttribute('y', fmt(endY + (series ? 0 : 2)));
    forceLabel.setAttribute('y', fmt(endY + (series ? 0 : 2) + BLOCK_H + 14));
    forceLabel.textContent = `F = ${formatFixed(force, 0)} N`;

    scaleBar.setAttribute('x2', fmt(barEnd));
    scaleTickB.setAttribute('x1', fmt(barEnd));
    scaleTickB.setAttribute('x2', fmt(barEnd));
    scaleText.setAttribute('x', fmt(barEnd + 6));
    scaleText.textContent = `= ${formatNumber(barMeters, 4)} m`;

    setRow(row1, k1, r.force1, r.extension1);
    setRow(row2, k2, r.force2, r.extension2);
    setRow(rowEq, r.equivalent, force, r.extension);

    rule1.textContent = series ? 'Seri: gaya sama pada tiap pegas (F₁ = F₂ = F).' : 'Paralel: pertambahan panjang sama (x₁ = x₂ = x).';
    rule2.textContent = series ? 'Pertambahan panjang dijumlahkan: x = x₁ + x₂.' : 'Gaya dijumlahkan: F = F₁ + F₂ (terbagi menurut k).';
    compare.textContent = `k setara = ${sig3(r.equivalent)} N/m, lebih ${series ? 'kecil' : 'besar'} dari k₁ (${formatFixed(k1, 0)}) dan k₂ (${formatFixed(k2, 0)}).`;

    const totalEnergy = withPrefix(r.energy1 + r.energy2, 'J');
    const u1 = withPrefix(r.energy1, 'J');
    const u2 = withPrefix(r.energy2, 'J');
    readout = {
      formulaHtml: series
        ? `k<sub>eq</sub> = k<sub>1</sub> k<sub>2</sub> / (k<sub>1</sub> + k<sub>2</sub>) = ${formatFixed(k1, 0)} × ${formatFixed(k2, 0)} / (${formatFixed(k1, 0)} + ${formatFixed(k2, 0)}) = <b>${sig3(r.equivalent)}</b> N/m<br>` +
          `x = x<sub>1</sub> + x<sub>2</sub> = ${sig3(r.extension1)} + ${sig3(r.extension2)} = <b>${sig3(r.extension)}</b> m`
        : `k<sub>eq</sub> = k<sub>1</sub> + k<sub>2</sub> = ${formatFixed(k1, 0)} + ${formatFixed(k2, 0)} = <b>${sig3(r.equivalent)}</b> N/m<br>` +
          `x = F / k<sub>eq</sub> = ${formatFixed(force, 0)} / ${sig3(r.equivalent)} = <b>${sig3(r.extension)}</b> m`,
      items: [
        { label: 'Susunan', value: series ? 'Seri' : 'Paralel' },
        { label: 'Gaya total (F)', value: formatFixed(force, 0), unit: 'N' },
        { label: 'Tetapan setara (k ekivalen)', value: sig3(r.equivalent), unit: 'N/m' },
        { label: 'Pertambahan panjang total (x)', value: sig3(r.extension), unit: 'm' },
        { label: 'Gaya pada pegas 1 (F₁)', value: sig3(r.force1), unit: 'N' },
        { label: 'Gaya pada pegas 2 (F₂)', value: sig3(r.force2), unit: 'N' },
        { label: 'Pertambahan panjang pegas 1 (x₁)', value: sig3(r.extension1), unit: 'm' },
        { label: 'Pertambahan panjang pegas 2 (x₂)', value: sig3(r.extension2), unit: 'm' },
        { label: 'Energi pegas 1 (U₁)', value: u1.value, unit: u1.unit },
        { label: 'Energi pegas 2 (U₂)', value: u2.value, unit: u2.unit },
        { label: 'Energi total (U₁ + U₂ = ½ F x)', value: totalEnergy.value, unit: totalEnergy.unit },
      ],
      note: series
        ? 'Susunan seri: gaya yang sama bekerja pada kedua pegas dan pertambahan panjangnya dijumlahkan, jadi susunan lebih lunak: k ekivalen lebih kecil dari pegas yang paling lunak. Skala gambar untuk pertambahan panjang disesuaikan tiap pengaturan, dan yang berlaku adalah angka di layar. Hukum Hooke dianggap berlaku untuk kedua pegas (di bawah batas elastis).'
        : 'Susunan paralel: kedua pegas bertambah panjang sama banyak dan gayanya dijumlahkan, jadi susunan lebih kaku: k ekivalen adalah jumlah k₁ + k₂. Gaya total terbagi menurut k: pegas yang lebih kaku memikul gaya lebih besar, bukan pertambahan panjang yang lebih kecil. Skala gambar untuk pertambahan panjang disesuaikan tiap pengaturan, dan yang berlaku adalah angka di layar.',
    };
    return readout;
  }

  return {
    update,
    tick: () => readout,
    reset() {},
    destroy() {
      root.remove();
    },
  };
}
