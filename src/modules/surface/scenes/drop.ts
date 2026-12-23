// Menengah level: the extra pressure inside a liquid drop (one surface, 2 gamma / R) or a soap bubble (two surfaces,
// 4 gamma / R). For the bubble the tension of the chosen liquid is used schematically. Static scene: it redraws when a slider
// changes. The drop is drawn magnified at one fixed scale (10 px per mm); a graph shows the extra pressure against R, and for
// the bubble a sliding-wire frame illustrates the film force F = 2 gamma L with L = 0.1 m.
import { formatFixed, formatNumber } from '../../../core/format';
import { bubblePressure, dropPressure, filmForce } from '../../../core/physics/surface';
import { arc, createPicture3d } from '../../../core/picture3d';
import { svgEl } from '../../../core/svg';
import type { Readout, Scene } from '../../../core/types';
import type { Vec3 } from '../../../core/view3d';
import { COLORS, LIQUID_COLORS, addText, findLiquid, mountSvg, pointsAttr, sampleRange, sig, sig3, stageSpace } from './view';

const PX_PER_MM = 10;
const CENTER = { x: 112, y: 134 };
const BENCH_Y = 206; // top of the slab under the drop
const R_MIN = 0.5;
const R_MAX = 5;
const WIRE_LENGTH = 0.1; // m, the sliding wire of the illustration
const GRAPH = { x0: 276, x1: 384, y0: 44, y1: 140 };
const FRAME = { x0: 240, x1: 360, top: 208, bottom: 262, wire: 322 };

export interface DropValues {
  /** 'drop' | 'bubble' */
  kind: string;
  /** id of a liquid in LIQUIDS */
  liquid: string;
  /** mm */
  radius: number;
}

/** Pure physics for this scene: pressures in Pa, film force in N. */
export function computeDrop({ kind, liquid, radius }: DropValues) {
  const data = findLiquid(liquid);
  const bubble = kind === 'bubble';
  const pressureAt = (rMm: number) => (bubble ? bubblePressure(data.tension, rMm / 1000) : dropPressure(data.tension, rMm / 1000));
  return {
    data,
    bubble,
    pressureAt,
    pressure: pressureAt(radius),
    dropPressure: dropPressure(data.tension, radius / 1000),
    bubblePressure: bubblePressure(data.tension, radius / 1000),
    force: filmForce(data.tension, WIRE_LENGTH),
  };
}

const fmt = (v: number) => v.toFixed(1);

export function createScene(host: HTMLElement): Scene<DropValues> {
  const { root, svg } = mountSvg(host, 'Tetes cairan atau gelembung sabun, grafik beda tekanan terhadap jari-jari, dan kawat geser pada selaput');
  const caption = addText(svg, 'sf-muted', 10, 14, '');
  addText(svg, 'sf-text', 14, 46, 'di luar: P₀');

  addText(svg, 'sf-text', CENTER.x, 240, 'di dalam: P₀ + ΔP', 'middle');
  const surfaceLabel = addText(svg, 'sf-muted', CENTER.x, 254, '', 'middle');

  const space = stageSpace(200, 150);
  let shown: { color: string; bubble: boolean; radius: number } | null = null;
  const picture = createPicture3d(svg, space.camera, (view) => {
    if (!shown) return;
    const { at, text } = space;
    const { color, bubble } = shown;
    const r = shown.radius * PX_PER_MM;
    const center = at(CENTER.x, CENTER.y);
    view.box(at(CENTER.x, BENCH_Y + 4), [150, 8, 90], '#334155', { bias: -2000 });
    view.face(arc(at(CENTER.x, BENCH_Y), r, 0, 2 * Math.PI, 'level'), '#0b1220', { opacity: 0.45, bias: -1000 });

    // the drop is one filled ball; the bubble is a film with an outer and an inner surface
    view.ball(center, r, color, { opacity: bubble ? 0.3 : 0.9 });
    if (bubble) view.ball(center, Math.max(1, r - 2.5), color, { opacity: 0.25, bias: 1 });
    const circles: Vec3[][] = [
      arc(center, r, 0, 2 * Math.PI, 'level'),
      arc([0, 0, 0], r).map(([c, s]): Vec3 => [center[0], center[1] + s, center[2] + c]),
      arc(center, r),
    ];
    for (const circle of circles) view.line(circle, '#f8fafc', 0.8, { opacity: 0.4, bias: 10 });
    view.line([center, [center[0] + r, center[1], center[2]]], '#f8fafc', 1.5, { bias: 20 });
    view.ball(center, 2, '#f8fafc', { bias: 30 });
    text(view, 'sf-strong', CENTER.x + r + 6, CENTER.y + 4, 'R');

    // sliding wire on a soap film, only for the bubble
    if (!bubble) return;
    const { x0, x1, top, bottom, wire } = FRAME;
    const middle = (top + bottom) / 2;
    view.face([at(x0, top), at(wire, top), at(wire, bottom), at(x0, bottom)], color, { opacity: 0.3, bias: -100 });
    for (const y of [top, bottom]) view.box(at((x0 + x1) / 2, y), [x1 - x0, 4, 4], '#94a3b8');
    view.box(at(x0, middle), [4, bottom - top + 4, 4], '#94a3b8');
    view.box(at(wire, middle, 4), [4, bottom - top + 14, 4], '#fb923c', { bias: 20 });
    view.arrow(at(wire - 3, middle, 4), at(wire - 45, middle, 4), COLORS.drag, 4, { bias: 100 });
    text(view, 'sf-text', wire + 7, middle + 4, 'L = 0,1 m');
  }, 'sf-halo', { yaw: 0.25, pitch: [0.1, 0.28] });

  // scale bar: 2 mm
  svg.append(
    svgEl('line', { class: 'sf-axis', x1: 20, x2: 20 + 2 * PX_PER_MM, y1: 276, y2: 276 }),
    svgEl('line', { class: 'sf-axis', x1: 20, x2: 20, y1: 272, y2: 280 }),
    svgEl('line', { class: 'sf-axis', x1: 20 + 2 * PX_PER_MM, x2: 20 + 2 * PX_PER_MM, y1: 272, y2: 280 }),
  );
  addText(svg, 'sf-muted', 46, 280, '= 2 mm (gambar diperbesar)');

  // graph of the extra pressure against R
  const { x0, x1, y0, y1 } = GRAPH;
  addText(svg, 'sf-muted', x0 - 4, y0 - 10, 'ΔP (Pa)', 'middle');
  addText(svg, 'sf-muted', x1, y1 + 26, 'R (mm)', 'end');
  svg.append(svgEl('polyline', { class: 'sf-axis', points: `${x0},${y0 - 4} ${x0},${y1} ${x1 + 4},${y1}` }));
  const gx = (rMm: number) => x0 + ((rMm - R_MIN) / (R_MAX - R_MIN)) * (x1 - x0);
  for (const r of [0.5, 2.5, 5]) {
    svg.append(svgEl('line', { class: 'sf-axis', x1: gx(r), x2: gx(r), y1: y1, y2: y1 + 3 }));
    addText(svg, 'sf-muted', gx(r), y1 + 14, formatNumber(r, 1), 'middle');
  }
  const ticks = svgEl('g');
  const curve = svgEl('polyline', { class: 'sf-curve' });
  const dot = svgEl('circle', { r: 4.5, fill: '#fb923c', stroke: '#7c2d12', 'stroke-width': 1 });
  svg.append(ticks, curve, dot);

  // lower right: texts of the sliding-wire frame (bubble) or a comparison text (drop)
  const frameLayer = svgEl('g');
  svg.append(frameLayer);
  addText(frameLayer, 'sf-muted', FRAME.x0, FRAME.top - 14, 'Kawat geser (ilustrasi)');
  const forceLabel = addText(frameLayer, 'sf-strong', FRAME.x0, FRAME.bottom + 24, '');
  const compareLayer = svgEl('g');
  svg.append(compareLayer);
  const compareLines = [0, 1, 2, 3].map((i) => addText(compareLayer, i === 1 ? 'sf-strong' : 'sf-muted', 236, 196 + i * 16, ''));

  let readout: Readout;

  function update(values: DropValues): Readout {
    const result = computeDrop(values);
    const { data, bubble, pressure } = result;
    const color = LIQUID_COLORS[data.id];

    shown = { color, bubble, radius: values.radius };
    picture.redraw();
    surfaceLabel.textContent = bubble ? '(selaput tipis: 2 permukaan)' : '(1 permukaan)';
    caption.textContent = bubble
      ? `Gelembung sabun (γ ${data.name.toLowerCase()} secara skematis), R = ${formatFixed(values.radius, 1)} mm`
      : `Tetes ${data.name.toLowerCase()}, R = ${formatFixed(values.radius, 1)} mm`;

    // graph: the vertical axis runs to the pressure at the smallest radius of the current setting
    const top0 = result.pressureAt(R_MIN);
    const gy = (p: number) => y1 - (p / top0) * (y1 - y0);
    ticks.replaceChildren();
    for (const f of [0, 0.5, 1]) {
      ticks.append(svgEl('line', { class: f === 0 ? 'sf-axis' : 'sf-grid', x1: x0, x2: x1, y1: gy(f * top0), y2: gy(f * top0) }));
      addText(ticks, 'sf-muted', x0 - 5, gy(f * top0) + 3.5, f === 0 ? '0' : sig3(f * top0), 'end');
    }
    curve.setAttribute('stroke', color);
    curve.setAttribute('points', pointsAttr(sampleRange(result.pressureAt, R_MIN, R_MAX), gx, gy));
    dot.setAttribute('cx', fmt(gx(values.radius)));
    dot.setAttribute('cy', fmt(gy(pressure)));

    frameLayer.setAttribute('display', bubble ? 'inline' : 'none');
    compareLayer.setAttribute('display', bubble ? 'none' : 'inline');
    forceLabel.textContent = `F = 2 γ L = ${sig(result.force, 4)} N`;
    compareLines[0].textContent = 'Gelembung sabun, R sama:';
    compareLines[1].textContent = `ΔP = 4 γ / R = ${sig(result.bubblePressure, 4)} Pa`;
    compareLines[2].textContent = 'Dua permukaan, jadi dua kali';
    compareLines[3].textContent = 'beda tekanan tetes.';

    const rM = formatNumber(values.radius / 1000, 4);
    const gamma = formatNumber(data.tension, 4);
    const items: Readout['items'] = [
      { label: 'Jenis', value: bubble ? 'Gelembung sabun (2 permukaan)' : 'Tetes (1 permukaan)' },
      { label: 'Cairan', value: data.name },
      { label: 'Tegangan permukaan (γ)', value: gamma, unit: 'N/m' },
      { label: 'Jari-jari (R)', value: formatFixed(values.radius, 1), unit: 'mm' },
      { label: bubble ? 'Beda tekanan (ΔP = 4γ / R)' : 'Beda tekanan (ΔP = 2γ / R)', value: sig(pressure, 4), unit: 'Pa' },
    ];
    if (bubble) items.push({ label: 'Gaya selaput pada kawat L = 0,1 m (F = 2γL)', value: sig(result.force, 4), unit: 'N' });
    else items.push({ label: 'Gelembung sabun dengan R sama (4γ / R)', value: sig(result.bubblePressure, 4), unit: 'Pa' });
    readout = {
      formulaHtml: bubble
        ? `ΔP = 4 γ / R = 4 × ${gamma} / ${rM} = <b>${sig(pressure, 4)} Pa</b><br>F = 2 γ L = 2 × ${gamma} × 0,1 = <b>${sig(result.force, 4)} N</b>`
        : `ΔP = 2 γ / R = 2 × ${gamma} / ${rM} = <b>${sig(pressure, 4)} Pa</b>`,
      items,
      note: bubble
        ? 'Selaput gelembung sabun punya dua permukaan (luar dan dalam), jadi beda tekanannya 4γ / R, dua kali tetes. Gelembung sabun nyata dibuat dari larutan sabun yang tegangan permukaannya kira-kira sepertiga air (nilai buku teks yang dibulatkan); di sini γ cairan yang dipilih dipakai hanya untuk membandingkan rumus. Kawat geser menunjukkan hal yang sama: selaput menarik kawat dengan F = 2γL karena ada dua permukaan. ΔP sebanding 1/R: gelembung kecil bertekanan lebih besar.'
        : 'Tegangan permukaan membuat permukaan tetes seperti kulit yang menegang dan menekan ke dalam, jadi tekanan di dalam tetes lebih besar daripada di luar sebesar ΔP = 2γ / R. ΔP sebanding 1/R: tetes yang lebih kecil bertekanan lebih besar, bukan lebih kecil. γ adalah nilai buku teks yang dibulatkan (sekitar 20 °C). Gambar tetes diperbesar dengan skala tetap (2 mm ditunjukkan di layar).',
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
