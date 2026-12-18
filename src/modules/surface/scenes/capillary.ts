// Dasar level: a thin clean glass tube stands in a wide dish of liquid. The liquid in the tube rises (water, ethanol: contact
// angle 0°) or is pushed down (mercury: 140°) by h = 2 gamma cos(theta) / (rho g r). Static scene: it redraws when a slider
// changes. Heights are drawn at one fixed scale for every setting (2 px per mm); the tube width and the meniscus are not to
// scale. A small graph on the right shows h against r for the chosen liquid (h is proportional to 1/r).
import { formatFixed, formatNumber } from '../../../core/format';
import { STANDARD_GRAVITY } from '../../../core/physics/constants';
import { capillaryHeight } from '../../../core/physics/surface';
import { svgEl } from '../../../core/svg';
import type { Readout, Scene } from '../../../core/types';
import { LIQUID_COLORS, addText, createDim, findLiquid, mountSvg, pointsAttr, sampleRange, sig3 } from './view';

const PX_PER_MM = 2;
const SURFACE_Y = 215;
const DISH = { x0: 24, x1: 216, bottom: 286 };
const TUBE_X = 112;
const TUBE_TOP = 40;
const TUBE_BOTTOM = 278;
// slider range of r in mm, and the graph axes (h from -30 to 80 mm covers every setting: -28.0 to 74.4 mm)
const R_MIN = 0.2;
const R_MAX = 2;
const H_MIN = -30;
const H_MAX = 80;
const GRAPH = { x0: 272, x1: 384, y0: 44, y1: 190 };

export interface CapillaryValues {
  /** id of a liquid in LIQUIDS */
  liquid: string;
  /** mm */
  radius: number;
}

/** Pure physics for this scene: the liquid data and the height in m (negative = pushed down). */
export function computeCapillary({ liquid, radius }: CapillaryValues) {
  const data = findLiquid(liquid);
  return { data, height: capillaryHeight(data.tension, data.contactAngle, data.density, radius / 1000) };
}

const gx = (rMm: number) => GRAPH.x0 + ((rMm - R_MIN) / (R_MAX - R_MIN)) * (GRAPH.x1 - GRAPH.x0);
const gy = (hMm: number) => GRAPH.y1 - ((hMm - H_MIN) / (H_MAX - H_MIN)) * (GRAPH.y1 - GRAPH.y0);
const fmt = (v: number) => v.toFixed(1);

export function createScene(host: HTMLElement): Scene<CapillaryValues> {
  const { root, svg } = mountSvg(host, 'Pipa kapiler kaca dicelupkan ke cairan dan grafik tinggi kapiler terhadap jari-jari pipa');
  const caption = addText(svg, 'sf-muted', 10, 14, '');

  // dish with liquid; the tube interior is redrawn on top
  const pool = svgEl('rect', { x: DISH.x0, y: SURFACE_Y, width: DISH.x1 - DISH.x0, height: DISH.bottom - SURFACE_Y, opacity: 0.55 });
  const tubeAir = svgEl('rect', { class: 'sf-air', y: TUBE_TOP, height: TUBE_BOTTOM - TUBE_TOP });
  const column = svgEl('path', { opacity: 0.75 });
  const tubeWalls = svgEl('path', { class: 'sf-glass' });
  svg.append(
    pool,
    svgEl('polyline', { class: 'sf-glass', points: `${DISH.x0},${SURFACE_Y - 30} ${DISH.x0},${DISH.bottom} ${DISH.x1},${DISH.bottom} ${DISH.x1},${SURFACE_Y - 30}` }),
    tubeAir,
    column,
    tubeWalls,
    svgEl('line', { class: 'sf-guide', x1: DISH.x0, x2: DISH.x1, y1: SURFACE_Y, y2: SURFACE_Y }),
  );
  addText(svg, 'sf-muted', DISH.x0 + 4, SURFACE_Y - 5, 'permukaan luar');

  // height scale bar: 1 cm
  svg.append(
    svgEl('line', { class: 'sf-axis', x1: 36, x2: 36, y1: 60, y2: 60 + 10 * PX_PER_MM }),
    svgEl('line', { class: 'sf-axis', x1: 32, x2: 40, y1: 60, y2: 60 }),
    svgEl('line', { class: 'sf-axis', x1: 32, x2: 40, y1: 60 + 10 * PX_PER_MM, y2: 60 + 10 * PX_PER_MM }),
  );
  addText(svg, 'sf-muted', 44, 74, '1 cm');
  addText(svg, 'sf-muted', 30, 46, 'skala tinggi:');

  const dim = createDim(svg);
  const hLabel = addText(svg, 'sf-strong', 0, 0, '');
  const dirLabel = addText(svg, 'sf-text', 0, 0, '');

  // graph of h against r
  const { x0, x1, y0, y1 } = GRAPH;
  addText(svg, 'sf-muted', x0 - 4, y0 - 10, 'h (mm)', 'middle');
  addText(svg, 'sf-muted', x1, y1 + 26, 'r (mm)', 'end');
  svg.append(svgEl('polyline', { class: 'sf-axis', points: `${x0},${y0 - 4} ${x0},${y1} ${x1 + 4},${y1}` }));
  for (const h of [-25, 0, 25, 50, 75]) {
    svg.append(svgEl('line', { class: h === 0 ? 'sf-axis' : 'sf-grid', x1: x0, x2: x1, y1: gy(h), y2: gy(h) }));
    addText(svg, 'sf-muted', x0 - 5, gy(h) + 3.5, h < 0 ? `−${-h}` : String(h), 'end');
  }
  for (const r of [0.5, 1, 1.5, 2]) {
    svg.append(svgEl('line', { class: 'sf-axis', x1: gx(r), x2: gx(r), y1: y1, y2: y1 + 3 }));
    addText(svg, 'sf-muted', gx(r), y1 + 14, formatNumber(r, 1), 'middle');
  }
  const curve = svgEl('polyline', { class: 'sf-curve' });
  const dot = svgEl('circle', { r: 4.5, fill: '#fb923c', stroke: '#7c2d12', 'stroke-width': 1 });
  svg.append(curve, dot);
  addText(svg, 'sf-muted', x0 - 30, 240, 'Pipa 2× lebih sempit,');
  addText(svg, 'sf-muted', x0 - 30, 254, 'h 2× lebih besar.');

  let readout: Readout;

  function update(values: CapillaryValues): Readout {
    const { data, height } = computeCapillary(values);
    const color = LIQUID_COLORS[data.id];
    const hMm = height * 1000;
    const w = 3 + values.radius * 4; // inner half-width, px (not to scale)
    const level = SURFACE_Y - hMm * PX_PER_MM;
    const xl = TUBE_X - w;
    const xr = TUBE_X + w;
    const m = w * 0.5; // meniscus depth, px (schematic)

    pool.setAttribute('fill', color);
    column.setAttribute('fill', color);
    tubeAir.setAttribute('x', fmt(xl));
    tubeAir.setAttribute('width', fmt(2 * w));
    // the column ends in a meniscus whose lowest (water) or highest (mercury) point sits exactly at the level
    const rising = Math.cos((data.contactAngle * Math.PI) / 180) > 0;
    const edge = rising ? level - m : level + m;
    const control = rising ? level + m : level - m;
    column.setAttribute('d', `M ${fmt(xl)} ${TUBE_BOTTOM} L ${fmt(xl)} ${fmt(edge)} Q ${TUBE_X} ${fmt(control)} ${fmt(xr)} ${fmt(edge)} L ${fmt(xr)} ${TUBE_BOTTOM} Z`);
    tubeWalls.setAttribute('d', `M ${fmt(xl)} ${TUBE_TOP} L ${fmt(xl)} ${TUBE_BOTTOM} M ${fmt(xr)} ${TUBE_TOP} L ${fmt(xr)} ${TUBE_BOTTOM}`);

    const dimX = xr + 12;
    dim.set(dimX, SURFACE_Y, level);
    const mid = (SURFACE_Y + level) / 2;
    const labelY = rising ? Math.min(mid, SURFACE_Y - 22) : Math.max(mid, SURFACE_Y + 18);
    hLabel.setAttribute('x', fmt(dimX + 8));
    hLabel.setAttribute('y', fmt(labelY));
    hLabel.textContent = `h = ${sig3(hMm)} mm`;
    dirLabel.setAttribute('x', fmt(dimX + 8));
    dirLabel.setAttribute('y', fmt(labelY + 14));
    dirLabel.textContent = rising ? 'naik' : 'turun';
    caption.textContent = `Pipa kaca bersih di dalam ${data.name.toLowerCase()} (r = ${formatFixed(values.radius, 1)} mm)`;

    curve.setAttribute('stroke', color);
    curve.setAttribute('points', pointsAttr(sampleRange((r) => capillaryHeight(data.tension, data.contactAngle, data.density, r / 1000) * 1000, R_MIN, R_MAX), gx, gy));
    dot.setAttribute('cx', fmt(gx(values.radius)));
    dot.setAttribute('cy', fmt(gy(hMm)));

    const cos = Math.cos((data.contactAngle * Math.PI) / 180);
    const rM = values.radius / 1000;
    readout = {
      formulaHtml:
        `h = 2 γ cos θ / (ρ g r)<br>` +
        `h = 2 × ${formatNumber(data.tension, 4)} × ${cos < 0 ? `(${formatFixed(cos, 3).replace('-', '−')})` : formatFixed(cos, 3)} / (${formatNumber(data.density, 0)} × ${formatFixed(STANDARD_GRAVITY, 5)} × ${formatNumber(rM, 4)})` +
        ` = <b>${sig3(height)} m = ${sig3(hMm)} mm</b>`,
      items: [
        { label: 'Cairan', value: data.name },
        { label: 'Tegangan permukaan (γ)', value: formatNumber(data.tension, 4), unit: 'N/m' },
        { label: 'Massa jenis (ρ)', value: formatNumber(data.density, 0), unit: 'kg/m³' },
        { label: 'Sudut kontak dengan kaca (θ)', value: formatNumber(data.contactAngle, 0), unit: '°' },
        { label: 'cos θ', value: formatFixed(cos, 3).replace('-', '−') },
        { label: 'Jari-jari pipa (r)', value: formatFixed(values.radius, 1), unit: 'mm' },
        { label: 'Tinggi kapiler (h)', value: sig3(hMm), unit: 'mm' },
        { label: 'Permukaan di dalam pipa', value: rising ? 'naik di atas permukaan luar' : 'turun di bawah permukaan luar' },
      ],
      note:
        (rising
          ? 'Cairan membasahi kaca (sudut kontak lancip, cos θ positif), jadi tegangan permukaan menarik cairan naik sampai berat kolom cairan menyeimbangkannya. '
          : 'Raksa tidak membasahi kaca (sudut kontak tumpul, cos θ negatif), jadi permukaannya di dalam pipa tertekan ke bawah dan h bernilai negatif. ') +
        'h sebanding 1/r: pipa yang lebih sempit memberi beda tinggi yang lebih besar. γ, ρ, dan θ adalah nilai buku teks yang dibulatkan (sekitar 20 °C, kaca bersih). Tinggi digambar dengan skala tetap (1 cm = 20 satuan gambar); lebar pipa dan lengkung meniskus tidak berskala.',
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
