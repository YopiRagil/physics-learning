// Lanjut level: thin film of index n and thickness t in air, light at normal incidence. The graph shows the relative
// reflection sin^2(2 pi n t / lambda) across the visible spectrum (idealisation: both reflected beams equally strong, only the
// top reflection flips phase). Reinforced wavelengths 4 n t / (2m + 1) are listed and marked. The film is filled with a rough
// estimate of the reflected color. The ray drawing is tilted only so the two beams can be seen. Static scene that can be turned.
import { lightRgb } from '../../../core/color';
import { formatFixed, formatNumber } from '../../../core/format';
import { filmBrightWavelengths, filmReflection } from '../../../core/physics/diffraction';
import { createPicture3d } from '../../../core/picture3d';
import { svgEl } from '../../../core/svg';
import type { Readout, Scene } from '../../../core/types';
import type { Vec3 } from '../../../core/view3d';
import { colorName, lightCss, mountSvg, nmText, spectrumStrip } from './view';

const NM_MIN = 380;
const NM_MAX = 750;
const SAMPLE_NM = [450, 550, 600, 650];
const SLAB = { half: 78, depth: 28, topY: 61 }; // px: half length, half width, height of the top face on the stage
const GRAPH = { x0: 40, x1: 380, top: 170, base: 236 };
const INFO_X = 205;
const MAX_LISTED = 5;

const graphX = (nm: number): number => GRAPH.x0 + ((nm - NM_MIN) / (NM_MAX - NM_MIN)) * (GRAPH.x1 - GRAPH.x0);

export interface FilmValues {
  /** film thickness, nm */
  thickness: number;
  /** refractive index of the film, as a string choice '1.33' | '1.40' | '1.50' */
  index: string;
}

/**
 * Rough display color of the reflected light: each channel of the approximate display color of every visible wavelength,
 * weighted by the relative reflection and divided by the same sum for full reflection (so full reflection is white).
 */
function reflectedColor(reflect: (nm: number) => number): [number, number, number] {
  const sum = [0, 0, 0];
  const white = [0, 0, 0];
  for (let nm = NM_MIN; nm <= NM_MAX; nm += 5) {
    const rgb = lightRgb(nm);
    const r = reflect(nm);
    for (let c = 0; c < 3; c += 1) { sum[c] += rgb[c] * r; white[c] += rgb[c]; }
  }
  return [0, 1, 2].map((c) => Math.round((255 * sum[c]) / white[c])) as [number, number, number];
}

/** Pure physics for this scene: lengths in nm, reflection 0 to 1. */
export function computeFilm({ thickness, index }: FilmValues) {
  const n = Number(index);
  const t = thickness * 1e-9;
  const reflect = (nm: number): number => filmReflection(nm * 1e-9, n, t);
  const bright = filmBrightWavelengths(n, t, NM_MIN * 1e-9).map((w, m) => ({ m, nm: w * 1e9 }));
  return {
    n,
    pathNm: 2 * n * thickness,
    fourNt: 4 * n * thickness,
    bright,
    visible: bright.filter((b) => b.nm <= NM_MAX),
    samples: SAMPLE_NM.map((nm) => ({ nm, r: reflect(nm) })),
    reflect,
    rgb: reflectedColor(reflect),
  };
}

export function createScene(host: HTMLElement): Scene<FilmValues> {
  const { root, svg } = mountSvg(host, 'Lapisan tipis di udara: dua berkas pantul berinterferensi, dengan grafik pantulan relatif sepanjang spektrum tampak');
  svg.append(svgEl('text', { class: 'df-muted', x: 10, y: 14 }, 'Lapisan tipis di udara (tidak berskala)'));

  const picture = createPicture3d(svg, { cx: 102, cy: SLAB.topY, scale: 1, yaw: 0.26, pitch: 0.3 }, (view) => {
    const { thickness } = values;
    const r = computeFilm(values);
    const { half, depth } = SLAB;
    const height = 8 + thickness * 0.05; // grows with t (not to scale)
    drawFilm(`rgb(${r.rgb[0]},${r.rgb[1]},${r.rgb[2]})`, height);
    const ray = (points: [number, number][], dash?: string) => view.line(points.map(([x, y]): Vec3 => [x, y, 0]), '#fde68a', 1.7, { bias: 100, dash });
    ray([[-72, 40], [-50, 0]]);
    ray([[-50, 0], [-28, 40]]);
    ray([[-50, 0], [-42, -height], [-34, 0], [-12, 40]], '3 2');
    view.label([-28, 40, 0], 'df-muted', '1', { dx: -3, dy: 12, anchor: 'end' });
    view.label([-12, 40, 0], 'df-muted', '2', { dx: 6, dy: 8 });
    const under: Vec3 = [-half, -height, depth];
    view.label(under, 'df-muted', `lapisan: n = ${formatFixed(r.n, 2)}, t = ${formatNumber(thickness, 0)} nm`, { dy: 12, anchor: 'start' });
    view.label(under, 'df-muted', 'berkas 1 membalik fase', { dy: 23, anchor: 'start' });
    view.label(under, 'df-muted', 'udara di atas dan di bawah', { dy: 34, anchor: 'start' });

    /** The film keeps the exact estimated colour on every side; light edges show its shape. */
    function drawFilm(color: string, thick: number): void {
      const [origin, right] = [view.at([0, 0, 0]), view.at([1, 0, 0])];
      const near = right.x > origin.x ? depth : -depth;
      const side = right.depth < origin.depth ? -half : half;
      const look = { stroke: '#cbd5e1' };
      view.face([[side, 0, -depth], [side, 0, depth], [side, -thick, depth], [side, -thick, -depth]], color, look);
      view.face([[-half, 0, near], [half, 0, near], [half, -thick, near], [-half, -thick, near]], color, look);
      view.face([[-half, 0, -depth], [half, 0, -depth], [half, 0, depth], [-half, 0, depth]], color, look);
    }
  }, 'df-halo', { yaw: 0.16, pitch: [0.15, 0.36] });

  const infoLines = Array.from({ length: 9 }, (_, i) => svgEl('text', { class: 'df-text', x: INFO_X, y: 32 + i * 15 }));
  const swatch = svgEl('rect', { width: 26, height: 11, rx: 2, stroke: '#cbd5e1', 'stroke-width': 0.8 });
  svg.append(...infoLines, swatch);

  // graph: relative reflection across the visible spectrum, over a faint spectrum background
  svg.append(spectrumStrip(GRAPH.x0, GRAPH.x1, GRAPH.top, GRAPH.base - GRAPH.top, 0.22));
  const axes = svgEl('g');
  axes.append(
    svgEl('line', { class: 'df-axis', x1: GRAPH.x0, x2: GRAPH.x1, y1: GRAPH.base, y2: GRAPH.base }),
    svgEl('line', { class: 'df-axis', x1: GRAPH.x0, x2: GRAPH.x0, y1: GRAPH.top, y2: GRAPH.base }),
    svgEl('text', { class: 'df-muted', x: GRAPH.x0 - 4, y: GRAPH.top + 4, 'text-anchor': 'end' }, '1'),
    svgEl('text', { class: 'df-muted', x: GRAPH.x0 - 4, y: GRAPH.base + 3, 'text-anchor': 'end' }, '0'),
    svgEl('text', { class: 'df-muted', x: GRAPH.x0, y: GRAPH.top - 5 }, 'Pantulan relatif sepanjang spektrum tampak'),
  );
  for (const nm of [400, 450, 500, 550, 600, 650, 700, 750]) {
    const x = graphX(nm);
    axes.append(
      svgEl('line', { class: 'df-axis', x1: x, x2: x, y1: GRAPH.base, y2: GRAPH.base + 4 }),
      svgEl('text', { class: 'df-muted', x, y: GRAPH.base + 14, 'text-anchor': nm === 750 ? 'end' : 'middle' }, formatNumber(nm, 0)),
    );
  }
  axes.append(svgEl('text', { class: 'df-muted', x: 210, y: GRAPH.base + 27, 'text-anchor': 'middle' }, 'panjang gelombang di udara (nm)'));
  const marks = svgEl('g');
  const curve = svgEl('polyline', { class: 'df-curve', stroke: '#f8fafc' });
  svg.append(axes, marks, curve);
  svg.append(
    svgEl('text', { class: 'df-muted', x: 10, y: 280 }, 'Idealisasi: dua berkas pantul dianggap sama kuat. Sinar digambar'),
    svgEl('text', { class: 'df-muted', x: 10, y: 294 }, 'miring agar terlihat; cahaya datang tegak lurus. Warna perkiraan.'),
  );

  let readout: Readout;
  let values: FilmValues;

  function describe(): Readout {
    const { thickness } = values;
    const r = computeFilm(values);
    const filmCss = `rgb(${r.rgb[0]},${r.rgb[1]},${r.rgb[2]})`;

    const listed = r.bright.slice(0, MAX_LISTED).map((b) => `m = ${b.m}: ${nmText(b.nm)} nm (${colorName(b.nm)})`);
    const info = [
      `2nt = ${nmText(r.pathNm)} nm`,
      'Terang: 2nt = (m + ½) λ',
      'λ diperkuat = 4nt / (2m + 1):',
      ...(listed.length ? listed : ['tidak ada di atas 380 nm']),
      'Warna pantulan ≈',
    ];
    infoLines.forEach((line, i) => { line.textContent = info[i] ?? ''; });
    const swatchY = 32 + (info.length - 1) * 15 - 9;
    swatch.setAttribute('x', String(INFO_X + 104));
    swatch.setAttribute('y', String(swatchY));
    swatch.setAttribute('fill', filmCss);

    const points: string[] = [];
    for (let nm = NM_MIN; nm <= NM_MAX; nm += 1) points.push(`${graphX(nm).toFixed(1)},${(GRAPH.base - r.reflect(nm) * (GRAPH.base - GRAPH.top)).toFixed(1)}`);
    curve.setAttribute('points', points.join(' '));
    marks.replaceChildren(...r.visible.map((b) => svgEl('line', { x1: graphX(b.nm).toFixed(1), x2: graphX(b.nm).toFixed(1), y1: GRAPH.top, y2: GRAPH.base, stroke: lightCss(b.nm), 'stroke-width': 1.5, 'stroke-dasharray': '4 3' })));

    const visibleText = r.visible.length ? r.visible.map((b) => `${nmText(b.nm)} nm (${colorName(b.nm)})`).join(', ') : 'tidak ada';
    const sample600 = r.samples.find((s) => s.nm === 600)!;
    return {
      formulaHtml:
        'R<sub>rel</sub> = sin²(2π n t / λ),   terang bila 2 n t = (m + ½) λ → λ = 4 n t / (2m + 1)<br>' +
        `4 n t = 4 × ${formatFixed(r.n, 2)} × ${formatNumber(thickness, 0)} nm = <b>${nmText(r.fourNt)}</b> nm;   ` +
        `pada 600 nm: sin²(2π × ${formatFixed(r.n, 2)} × ${formatNumber(thickness, 0)} / 600) = <b>${formatFixed(sample600.r, 2)}</b>`,
      items: [
        { label: 'Tebal lapisan (t)', value: formatNumber(thickness, 0), unit: 'nm' },
        { label: 'Indeks bias (n)', value: formatFixed(r.n, 2) },
        { label: 'Beda lintasan optik (2nt)', value: nmText(r.pathNm), unit: 'nm' },
        { label: '4nt (λ terang untuk m = 0)', value: nmText(r.fourNt), unit: 'nm' },
        { label: 'λ tampak yang diperkuat', value: visibleText },
        ...r.samples.map((s) => ({ label: `Pantulan relatif pada ${s.nm} nm`, value: formatFixed(s.r, 2) })),
      ],
      note:
        (r.visible.length
          ? `Lapisan ini paling kuat memantulkan ${visibleText}, sehingga warnanya tampak berbeda dari cahaya putih. `
          : 'Tidak ada panjang gelombang tampak yang diperkuat penuh; semua warna dipantulkan sebagian. ') +
        'Warna berasal dari interferensi dua berkas pantul, bukan dari pigmen. Idealisasi: kedua berkas dianggap sama kuat (aslinya berkas kedua sedikit lebih lemah) dan hanya pantulan atas yang membalik fase. Warna lapisan di gambar hanya perkiraan kasar.',
      done: true,
    };
  }

  return {
    update(next) {
      values = next;
      readout = describe();
      picture.redraw();
      return readout;
    },
    tick: () => readout,
    reset() {
      picture.resetView();
      if (readout) picture.redraw();
    },
    destroy() {
      root.remove();
    },
  };
}
