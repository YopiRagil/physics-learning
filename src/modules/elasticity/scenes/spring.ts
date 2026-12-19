// Dasar level: a mass hangs from a spring. The weight F = m g stretches the spring by x = F / k (Hooke's law) and the spring
// stores U = (1/2) k x^2. Static scene: it redraws when a slider changes. The extension is drawn at one fixed scale for all
// settings (700 px per m) so the learner sees real differences; the unstretched length of the spring is not to scale.
import { formatFixed } from '../../../core/format';
import { STANDARD_GRAVITY } from '../../../core/physics/constants';
import { springEnergy, springExtension, weight } from '../../../core/physics/elasticity';
import { svgEl } from '../../../core/svg';
import type { Readout, Scene } from '../../../core/types';
import { COLORS, ceiling, createDim, mountSvg, prefixed, short3, sig3, springPoints, withPrefix } from './view';

const CEILING_Y = 26;
const NATURAL_PX = 56; // drawn length of the unloaded spring (not to scale)
const PX_PER_M = 700; // drawn extension: 700 px per m, the same for every setting
const SPRING_X = 90;
const BLOCK_W = 64;
const BLOCK_H = 34;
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
  ceiling(svg, 40, 140, CEILING_Y);

  // unstretched position and the scale bar
  const restY = CEILING_Y + NATURAL_PX;
  svg.append(
    svgEl('line', { class: 'el-guide', x1: 30, x2: 128, y1: restY, y2: restY }),
    svgEl('text', { class: 'el-muted el-halo', x: 68, y: restY - 4, 'text-anchor': 'end' }, 'tanpa beban'),
    svgEl('line', { class: 'el-axis', x1: 20, x2: 20 + 0.1 * PX_PER_M, y1: 272, y2: 272 }),
    svgEl('line', { class: 'el-axis', x1: 20, x2: 20, y1: 268, y2: 276 }),
    svgEl('line', { class: 'el-axis', x1: 20 + 0.1 * PX_PER_M, x2: 20 + 0.1 * PX_PER_M, y1: 268, y2: 276 }),
    svgEl('text', { class: 'el-muted', x: 20 + 0.1 * PX_PER_M + 6, y: 276 }, '= 0,1 m (skala x, sama untuk semua pengaturan)'),
    svgEl('text', { class: 'el-muted', x: 20, y: 292 }, 'Panjang pegas tanpa beban tidak berskala.'),
  );
  const spring = svgEl('polyline', { class: 'el-spring', stroke: '#e2e8f0' });
  const block = svgEl('rect', { class: 'el-block', x: SPRING_X - BLOCK_W / 2, width: BLOCK_W, height: BLOCK_H, rx: 3 });
  const blockLabel = svgEl('text', { class: 'el-strong', x: SPRING_X, 'text-anchor': 'middle' });
  const kLabel = svgEl('text', { class: 'el-text el-halo', x: 68, y: 48, 'text-anchor': 'end' });
  const dim = createDim(svg);
  const xLabel = svgEl('text', { class: 'el-strong el-halo', x: 140 });
  svg.append(spring, block, blockLabel, kLabel, xLabel);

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

  let readout: Readout;

  function setLine(el: SVGLineElement, ax: number, ay: number, bx: number, by: number) {
    el.setAttribute('x1', fmt(ax));
    el.setAttribute('y1', fmt(ay));
    el.setAttribute('x2', fmt(bx));
    el.setAttribute('y2', fmt(by));
  }

  function update(values: SpringValues): Readout {
    const { k, mass } = values;
    const { force, extension, energy } = computeSpring(values);

    const endY = restY + extension * PX_PER_M;
    spring.setAttribute('points', springPoints(SPRING_X, CEILING_Y, endY, 8, 8, 9));
    block.setAttribute('y', fmt(endY));
    blockLabel.setAttribute('y', fmt(endY + BLOCK_H / 2 + 4));
    blockLabel.textContent = `m = ${formatFixed(mass, 1)} kg`;
    kLabel.textContent = `k = ${formatFixed(k, 0)} N/m`;
    dim.set(134, restY, endY);
    xLabel.setAttribute('y', fmt((restY + endY) / 2 + 4));
    xLabel.textContent = `x = ${short3(extension)} m`;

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
    reset() {},
    destroy() {
      root.remove();
    },
  };
}
