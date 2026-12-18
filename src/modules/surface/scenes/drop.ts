// Menengah level: the extra pressure inside a liquid drop (one surface, 2 gamma / R) or a soap bubble (two surfaces,
// 4 gamma / R). For the bubble the tension of the chosen liquid is used schematically. Static scene: it redraws when a slider
// changes. The drop is drawn magnified at one fixed scale (10 px per mm); a graph shows the extra pressure against R, and for
// the bubble a sliding-wire frame illustrates the film force F = 2 gamma L with L = 0.1 m.
import { formatFixed, formatNumber } from '../../../core/format';
import { bubblePressure, dropPressure, filmForce } from '../../../core/physics/surface';
import { svgEl } from '../../../core/svg';
import type { Readout, Scene } from '../../../core/types';
import { COLORS, LIQUID_COLORS, addText, createArrow, findLiquid, mountSvg, pointsAttr, sampleRange, sig, sig3 } from './view';

const PX_PER_MM = 10;
const CENTER = { x: 118, y: 150 };
const R_MIN = 0.5;
const R_MAX = 5;
const WIRE_LENGTH = 0.1; // m, the sliding wire of the illustration
const GRAPH = { x0: 276, x1: 384, y0: 44, y1: 140 };
const FRAME = { x0: 240, x1: 360, top: 196, bottom: 262, wire: 322 };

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

  const dropFill = svgEl('circle', { cx: CENTER.x, cy: CENTER.y });
  const outer = svgEl('circle', { cx: CENTER.x, cy: CENTER.y, fill: 'none', 'stroke-width': 1.6 });
  const inner = svgEl('circle', { cx: CENTER.x, cy: CENTER.y, fill: 'none', 'stroke-width': 1.6 });
  const shine = svgEl('ellipse', { fill: '#ffffff', opacity: 0.35 });
  svg.append(dropFill, outer, inner, shine);
  const leader = svgEl('line', { class: 'sf-guide', x1: CENTER.x, y1: CENTER.y, x2: CENTER.x, y2: 222 });
  svg.append(leader, svgEl('circle', { cx: CENTER.x, cy: CENTER.y, r: 2, fill: 'var(--c-stage-text)' }));
  addText(svg, 'sf-text', CENTER.x, 236, 'di dalam: P₀ + ΔP', 'middle');
  const surfaceLabel = addText(svg, 'sf-muted', CENTER.x, 250, '', 'middle');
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

  // lower right: the sliding-wire frame (bubble) or a comparison text (drop)
  const frameLayer = svgEl('g');
  const { x0: fx0, x1: fx1, top, bottom, wire } = FRAME;
  const film = svgEl('rect', { x: fx0, y: top, width: wire - fx0, height: bottom - top, opacity: 0.25 });
  frameLayer.append(
    film,
    svgEl('polyline', { class: 'sf-wire', points: `${fx1},${top} ${fx0},${top} ${fx0},${bottom} ${fx1},${bottom}` }),
    svgEl('line', { class: 'sf-wire', x1: wire, x2: wire, y1: top - 6, y2: bottom + 6, stroke: '#fb923c' }),
  );
  svg.append(frameLayer);
  const setForceArrow = createArrow(frameLayer, COLORS.drag, 4);
  addText(frameLayer, 'sf-muted', fx0, top - 12, 'Kawat geser (ilustrasi)');
  addText(frameLayer, 'sf-text', wire + 6, (top + bottom) / 2 + 4, 'L = 0,1 m');
  const forceLabel = addText(frameLayer, 'sf-strong', fx0, bottom + 24, '');
  const compareLayer = svgEl('g');
  svg.append(compareLayer);
  const compareLines = [0, 1, 2, 3].map((i) => addText(compareLayer, i === 1 ? 'sf-strong' : 'sf-muted', 236, 196 + i * 16, ''));

  let readout: Readout;

  function update(values: DropValues): Readout {
    const result = computeDrop(values);
    const { data, bubble, pressure } = result;
    const color = LIQUID_COLORS[data.id];
    const rPx = values.radius * PX_PER_MM;

    dropFill.setAttribute('r', fmt(rPx));
    dropFill.setAttribute('fill', color);
    dropFill.setAttribute('opacity', bubble ? '0.1' : '0.7');
    outer.setAttribute('r', fmt(rPx));
    outer.setAttribute('stroke', color);
    inner.setAttribute('r', fmt(Math.max(1, rPx - 2.5)));
    inner.setAttribute('stroke', color);
    inner.setAttribute('visibility', bubble ? 'visible' : 'hidden');
    shine.setAttribute('cx', fmt(CENTER.x - rPx * 0.4));
    shine.setAttribute('cy', fmt(CENTER.y - rPx * 0.45));
    shine.setAttribute('rx', fmt(rPx * 0.22));
    shine.setAttribute('ry', fmt(rPx * 0.14));
    leader.setAttribute('y1', fmt(CENTER.y));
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

    // display (not visibility) so the arrow inside, which sets its own visibility, hides with its layer
    frameLayer.setAttribute('display', bubble ? 'inline' : 'none');
    compareLayer.setAttribute('display', bubble ? 'none' : 'inline');
    film.setAttribute('fill', color);
    setForceArrow(wire - 2, (top + bottom) / 2, wire - 44, (top + bottom) / 2);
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
    reset() {},
    destroy() {
      root.remove();
    },
  };
}
