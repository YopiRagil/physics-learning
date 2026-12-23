// Dasar level: a thin clean glass tube stands in a wide dish of liquid. The liquid in the tube rises (water, ethanol: contact
// angle 0°) or is pushed down (mercury: 140°) by h = 2 gamma cos(theta) / (rho g r). Static scene: it redraws when a slider
// changes. Heights are drawn at one fixed scale for every setting (2 px per mm); the tube width and the meniscus are not to
// scale. A small graph on the right shows h against r for the chosen liquid (h is proportional to 1/r).
import { formatFixed, formatNumber } from '../../../core/format';
import { STANDARD_GRAVITY } from '../../../core/physics/constants';
import { capillaryHeight } from '../../../core/physics/surface';
import { createPicture3d } from '../../../core/picture3d';
import { svgEl } from '../../../core/svg';
import type { Readout, Scene } from '../../../core/types';
import { LIQUID_COLORS, addText, findLiquid, mountSvg, pointsAttr, sampleRange, sig3, stageSpace } from './view';

const PX_PER_MM = 2;
const SURFACE_Y = 215;
const DISH = { radius: 84, bottom: 276, rim: 192 };
const TUBE_X = 112;
const TUBE_TOP = 40;
const TUBE_BOTTOM = 266;
const MARK = '#94a3b8';
const DIM = '#facc15';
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

  const space = stageSpace(TUBE_X, 170, 0, 0.16);
  let shown: { color: string; radius: number; hMm: number; rising: boolean } | null = null;
  const picture = createPicture3d(svg, space.camera, (view) => {
    if (!shown) return;
    const { column, glass, mark, text } = space;
    const { color, hMm, rising } = shown;
    const w = 3 + shown.radius * 4; // inner radius, px (not to scale)
    const level = SURFACE_Y - hMm * PX_PER_MM;
    const m = w * 0.5; // meniscus depth, px (schematic)

    // dish with liquid, then the tube: its inside is dark where the liquid stands lower than outside
    column(view, TUBE_X, DISH.bottom, SURFACE_Y, DISH.radius, color, { opacity: 0.5, bias: -500 });
    column(view, TUBE_X, TUBE_BOTTOM, SURFACE_Y, w, '#1e293b', { bias: -300 });
    if (rising) {
      // the middle of the surface sits at the level; the liquid climbs a little higher along the glass
      column(view, TUBE_X, TUBE_BOTTOM, level, w, color, { bias: -200 });
      column(view, TUBE_X, level, level - m, w, color, { opacity: 0.45, bias: -190 });
    } else {
      // a dome whose top sits at the level
      const steps = 4;
      column(view, TUBE_X, TUBE_BOTTOM, level + m, w, color, { bias: -200 });
      for (let i = 1; i <= steps; i += 1) {
        const [low, high] = [(i - 1) / steps, i / steps];
        column(view, TUBE_X, level + m * (1 - low), level + m * (1 - high), w * Math.sqrt(1 - high * high * 0.9), color, { bias: -200 + i });
      }
    }
    glass(view, TUBE_X, TUBE_BOTTOM, TUBE_TOP, w, 0);
    glass(view, TUBE_X, DISH.bottom, DISH.rim, DISH.radius);
    mark(view, TUBE_X - DISH.radius, SURFACE_Y, TUBE_X + DISH.radius, SURFACE_Y, MARK, 1, '3 3');
    text(view, 'sf-muted', TUBE_X - DISH.radius + 4, SURFACE_Y - 5, 'permukaan luar');

    // height scale bar: 1 cm
    mark(view, 36, 60, 36, 60 + 10 * PX_PER_MM, MARK);
    for (const y of [60, 60 + 10 * PX_PER_MM]) mark(view, 32, y, 40, y, MARK);
    text(view, 'sf-muted', 44, 74, '1 cm');
    text(view, 'sf-muted', 10, 46, 'skala tinggi:');

    const dimX = TUBE_X + w + 12;
    mark(view, dimX, SURFACE_Y, dimX, level, DIM, 1.5);
    for (const y of [SURFACE_Y, level]) mark(view, dimX - 4, y, dimX + 4, y, DIM, 1.5);
    const mid = (SURFACE_Y + level) / 2;
    const labelY = rising ? Math.min(mid, SURFACE_Y - 22) : Math.max(mid, SURFACE_Y + 18);
    text(view, 'sf-strong', dimX + 8, labelY, `h = ${sig3(hMm)} mm`);
    text(view, 'sf-text', dimX + 8, labelY + 14, rising ? 'naik' : 'turun');
  }, 'sf-halo', { yaw: 0.5, pitch: [0.1, 0.35] });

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
    const rising = Math.cos((data.contactAngle * Math.PI) / 180) > 0;
    shown = { color, radius: values.radius, hMm, rising };
    picture.redraw();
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
    reset() {
      picture.resetView();
      picture.redraw();
    },
    destroy() {
      root.remove();
    },
  };
}
