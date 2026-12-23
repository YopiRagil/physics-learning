// Dasar level: a mass hangs from a spring. The weight F = m g stretches the spring by x = F / k (Hooke's law) and the spring
// stores U = (1/2) k x^2. Static scene: it redraws when a slider changes. The extension is drawn at one fixed scale for all
// settings (700 px per m) so the learner sees real differences; the unstretched length of the spring is not to scale.
import { formatFixed } from '../../../core/format';
import { STANDARD_GRAVITY } from '../../../core/physics/constants';
import { springEnergy, springExtension, weight } from '../../../core/physics/elasticity';
import { createPicture3d, spring } from '../../../core/picture3d';
import { svgEl } from '../../../core/svg';
import type { Readout, Scene } from '../../../core/types';
import { COLORS, ceiling, dimension, mountSvg, prefixed, restLine, scaleBar, short3, sig3, withPrefix } from './view';

const NATURAL_PX = 56; // drawn length of the unloaded spring (not to scale)
const PX_PER_M = 700; // drawn extension: 700 px per m, the same for every setting
const BLOCK = { width: 64, height: 34, depth: 40 };
// Axes cover the worst case of the sliders: F = 2.0 kg x 9.80665 = 19.6 N and x = F / 100 N/m = 0.196 m
const X_MAX = 0.2;
const F_MAX = 20;
const GRAPH = { x0: 268, x1: 384, y0: 58, y1: 186 };

export interface SpringValues {
  /** N/m */
  k: number;
  /** kg */
  mass: number;
}

/** Pure physics for this scene: force in N, extension in m, energy in J. */
export function computeSpring({ k, mass }: SpringValues) {
  const force = weight(mass);
  const extension = springExtension(force, k);
  return { force, extension, energy: springEnergy(k, extension) };
}

const px = (x: number) => GRAPH.x0 + (x / X_MAX) * (GRAPH.x1 - GRAPH.x0);
const py = (f: number) => GRAPH.y1 - (f / F_MAX) * (GRAPH.y1 - GRAPH.y0);
const fmt = (v: number) => v.toFixed(1);

export function createScene(host: HTMLElement): Scene<SpringValues> {
  const { root, svg } = mountSvg(host, 'Beban menggantung pada pegas dan grafik gaya terhadap pertambahan panjang');
  svg.append(svgEl('text', { class: 'el-muted', x: 10, y: 12 }, 'Beban digantung pada pegas'));
  svg.append(
    svgEl('text', { class: 'el-muted', x: 10, y: 278 }, 'Batang 0,1 m di kiri: skala x, sama untuk semua pengaturan.'),
    svgEl('text', { class: 'el-muted', x: 10, y: 292 }, 'Panjang pegas tanpa beban tidak berskala.'),
  );

  // F-x graph with fixed axes
  const { x0, x1, y0, y1 } = GRAPH;
  svg.append(
    svgEl('text', { class: 'el-muted', x: x0, y: 46 }, 'F (N)'),
    svgEl('text', { class: 'el-muted', x: x1, y: 216, 'text-anchor': 'end' }, 'x (m)'),
    svgEl('polyline', { class: 'el-axis', points: `${x0},${y0 - 4} ${x0},${y1} ${x1 + 4},${y1}` }),
  );
  for (const f of [0, 10, 20]) {
    svg.append(
      svgEl('line', { class: 'el-axis', x1: x0 - 3, x2: x0, y1: py(f), y2: py(f) }),
      svgEl('text', { class: 'el-muted', x: x0 - 6, y: py(f) + 3.5, 'text-anchor': 'end' }, String(f)),
    );
  }
  for (const [x, text] of [[0, '0'], [0.1, '0,1'], [0.2, '0,2']] as const) {
    svg.append(
      svgEl('line', { class: 'el-axis', x1: px(x), x2: px(x), y1: y1, y2: y1 + 3 }),
      svgEl('text', { class: 'el-muted', x: px(x), y: y1 + 14, 'text-anchor': 'middle' }, text),
    );
  }
  const area = svgEl('polygon', { fill: COLORS.first, opacity: 0.35 });
  const line = svgEl('line', { class: 'el-line', x1: px(0), y1: py(0) });
  const guideX = svgEl('line', { class: 'el-guide' });
  const guideF = svgEl('line', { class: 'el-guide' });
  const dot = svgEl('circle', { r: 4.5, fill: COLORS.second, stroke: '#7c2d12', 'stroke-width': 1 });
  svg.append(
    area,
    line,
    guideX,
    guideF,
    dot,
    svgEl('text', { class: 'el-muted', x: x0, y: 236 }, 'Kemiringan garis = k.'),
    svgEl('text', { class: 'el-muted', x: x0, y: 250 }, 'Luas biru = ½ k x² = U.'),
  );

  let values: SpringValues;

  // the origin is where the spring hangs from the ceiling
  const picture = createPicture3d(svg, { cx: 90, cy: 37, scale: 1, yaw: 0.25, pitch: 0.16 }, (view) => {
    const { extension } = computeSpring(values);
    const end = -NATURAL_PX - extension * PX_PER_M;
    ceiling(view, 100);
    restLine(view, -60, 38, -NATURAL_PX);
    view.label([-22, -NATURAL_PX, 0], 'el-muted', 'tanpa beban', { dy: -4, anchor: 'end' });
    view.label([-22, 0, 0], 'el-text', `k = ${formatFixed(values.k, 0)} N/m`, { dy: 26, anchor: 'end' });
    spring(view, [0, 0, 0], [0, end, 0], 10, 8, COLORS.plain);
    view.box([0, end - BLOCK.height / 2, 0], [BLOCK.width, BLOCK.height, BLOCK.depth], COLORS.block, { bias: 50 });
    view.label([0, end - BLOCK.height / 2, BLOCK.depth / 2], 'el-strong', `m = ${formatFixed(values.mass, 1)} kg`, { dy: 4 });
    dimension(view, 44, -NATURAL_PX, end);
    view.label([44, (end - NATURAL_PX) / 2, 0], 'el-strong', `x = ${short3(extension)} m`, { dx: 7, dy: 4, anchor: 'start' });
    scaleBar(view, [-66, -156, 0], 0.1 * PX_PER_M);
    view.label([-66, -156, 0], 'el-muted', '0,1 m', { dy: -5 });
  }, 'el-halo', { yaw: 0.3, pitch: [0.1, 0.3] });

  let readout: Readout;

  function setLine(el: SVGLineElement, ax: number, ay: number, bx: number, by: number) {
    el.setAttribute('x1', fmt(ax));
    el.setAttribute('y1', fmt(ay));
    el.setAttribute('x2', fmt(bx));
    el.setAttribute('y2', fmt(by));
  }

  function update(next: SpringValues): Readout {
    values = next;
    const { k, mass } = values;
    const { force, extension, energy } = computeSpring(values);
    picture.redraw();

    const lineEnd = Math.min(X_MAX, F_MAX / k);
    setLine(line, px(0), py(0), px(lineEnd), py(k * lineEnd));
    area.setAttribute('points', `${fmt(px(0))},${fmt(py(0))} ${fmt(px(extension))},${fmt(py(0))} ${fmt(px(extension))},${fmt(py(force))}`);
    setLine(guideX, px(extension), py(0), px(extension), py(force));
    setLine(guideF, px(0), py(force), px(extension), py(force));
    dot.setAttribute('cx', fmt(px(extension)));
    dot.setAttribute('cy', fmt(py(force)));

    const energyText = withPrefix(energy, 'J');
    readout = {
      formulaHtml:
        `F = m g = ${formatFixed(mass, 1)} × ${formatFixed(STANDARD_GRAVITY, 5)} = <b>${sig3(force)}</b> N<br>` +
        `x = F / k = ${sig3(force)} / ${formatFixed(k, 0)} = <b>${sig3(extension)}</b> m<br>` +
        `U = ½ k x² = ½ × ${formatFixed(k, 0)} × ${sig3(extension)}² = <b>${prefixed(energy, 'J')}</b>`,
      items: [
        { label: 'Tetapan pegas (k)', value: formatFixed(k, 0), unit: 'N/m' },
        { label: 'Massa beban (m)', value: formatFixed(mass, 1), unit: 'kg' },
        { label: 'Gaya berat (F = m g)', value: sig3(force), unit: 'N' },
        { label: 'Pertambahan panjang (x = F / k)', value: sig3(extension), unit: 'm' },
        { label: 'Energi pegas (U = ½ k x²)', value: energyText.value, unit: energyText.unit },
      ],
      note:
        'Garis F terhadap x lurus: gaya dua kali berarti pertambahan panjang dua kali (hukum Hooke), dan kemiringannya adalah k. Untuk pegas yang sama (k tetap), energi sebanding dengan x², bukan x: x dua kali membuat U empat kali, karena gaya naik dari nol dan energinya adalah luas segitiga di bawah garis, bukan F × x. Hukum Hooke hanya berlaku sampai batas elastis pegas; simulasi ini menganggap pegas masih di bawahnya.',
    };
    return readout;
  }

  return {
    update,
    tick: () => readout,
    reset() {
      picture.resetView();
      if (values) picture.redraw();
    },
    destroy() {
      root.remove();
    },
  };
}
