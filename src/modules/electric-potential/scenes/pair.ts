// Menengah level: two point charges on a line, q1 at x = 0 and q2 at x = d. The potential is the scalar sum of both
// (V = k q1 / r1 + k q2 / r2, zero at infinity). Top: a board with a color map of V in the plane of the charges and the
// V = 0 curve (dashed white) when the charges have opposite signs. Bottom: the graph of V(x) between the charges (from 5 to 95 % of d,
// the probe range), the V = 0 point and the probe P. Static scene: it redraws when a slider changes or the board is turned.
import { formatFixed, formatNumber } from '../../../core/format';
import { pairEnergy, pointPotential, twoChargePotential, zeroPotentialBetween } from '../../../core/physics/potential';
import { BEHIND, createPicture3d } from '../../../core/picture3d';
import { svgEl } from '../../../core/svg';
import type { Readout, Scene } from '../../../core/types';
import type { Vec3, View3d } from '../../../core/view3d';
import { COLORS, NANO, addText, chargeSign, chargeText, mountSvg, niceCeil, num, pointsAttr, signColor } from './view';

/** Slider values of this level (keys are the slider ids in the manifest). */
export interface PairValues {
  q1: number; // nC, at x = 0
  q2: number; // nC, at x = d
  separation: number; // m
  probe: number; // percent of d
}

// Geometry (viewBox 0 0 400 300). The charges always sit at X0 and X1; the meters-per-pixel scale follows d.
const X0 = 80;
const X1 = 320;
const MAP = { left: 20, right: 380, half: 45 }; // px: left and right edge, and half the width of the board across the axis
const AXIS_Y = 63; // stage height of the axis in the first view
const CELL = 15; // px
const CHARGE_R = 10;
const V_REF = 600; // V, potential that gets the strongest map color (sqrt scale below it)
const GRAPH = { left: X0, right: X1, top: 142, bottom: 250 };
const GRAPH_MID = (GRAPH.top + GRAPH.bottom) / 2;
const SAMPLE_FROM = 0.05; // fraction of d: the graph covers the probe range only (V grows without limit at a charge)
const SAMPLE_TO = 0.95;
const SAMPLES = 120;

export interface PairCalc {
  x: number; // m, probe position
  r1: number;
  r2: number;
  v1: number; // V, from q1
  v2: number; // V, from q2
  v: number; // V, total
  zero: number | null; // m, V = 0 point between the charges
  energy: number; // J, potential energy of the pair
}

/** Pure physics for this scene (charges in nC, d in m, probe in % of d). */
export function computePair({ q1, q2, separation, probe }: PairValues): PairCalc {
  const x = (probe / 100) * separation;
  const r1 = x;
  const r2 = separation - x;
  return {
    x,
    r1,
    r2,
    v1: pointPotential(q1 * NANO, r1),
    v2: pointPotential(q2 * NANO, r2),
    v: twoChargePotential(q1 * NANO, q2 * NANO, separation, x),
    zero: zeroPotentialBetween(q1 * NANO, q2 * NANO, separation),
    energy: pairEnergy(q1 * NANO, q2 * NANO, separation),
  };
}

export function createScene(host: HTMLElement): Scene<PairValues> {
  const { root, svg } = mountSvg(host, 'Peta warna potensial dua muatan dan grafik potensial V(x) di antara kedua muatan');
  const layer = svgEl('g');
  const guide = svgEl('polyline', { class: 'ep-probe-ring', 'stroke-width': 1 });
  svg.append(guide, layer);
  let readout: Readout | undefined;
  let values!: PairValues;
  let calc!: PairCalc;

  // The board lies level and is seen from above. With yaw 0 the places along x are straight above those of the graph.
  const picture = createPicture3d(svg, { cx: 200, cy: AXIS_Y, scale: 1, yaw: 0, pitch: 0.75 }, (view) => drawBoard(view), 'ep-halo', { yaw: 0.18, pitch: [0.45, 0.85] });

  function drawBoard(view: View3d): void {
    const { q1, q2, separation: d } = values;
    const scale = (X1 - X0) / d; // px per m
    /** World place for a stage x and px across the axis (positive toward the viewer). */
    const at = (px: number, across: number, up = 0): Vec3 => [px - 200, up, across];
    const sx = (x: number): number => X0 + x * scale;
    view.box(at(200, 0, -4.2), [MAP.right - MAP.left + 6, 8, 2 * MAP.half + 6], '#334155', { bias: BEHIND });
    view.face([at(MAP.left, -MAP.half), at(MAP.right, -MAP.half), at(MAP.right, MAP.half), at(MAP.left, MAP.half)], '#050a14', { bias: BEHIND + 500 });
    // Color map; no cell center lies on the axis, so no distance is ever zero.
    for (let px = MAP.left; px < MAP.right; px += CELL) {
      for (let across = -MAP.half; across < MAP.half; across += CELL) {
        const x = (px + CELL / 2 - X0) / scale;
        const y = (across + CELL / 2) / scale;
        const v = pointPotential(q1 * NANO, Math.hypot(x, y)) + pointPotential(q2 * NANO, Math.hypot(x - d, y));
        const opacity = v === 0 ? 0 : 0.8 * Math.min(1, Math.sqrt(Math.abs(v) / V_REF));
        if (opacity < 0.02) continue;
        view.face([at(px, across), at(px + CELL, across), at(px + CELL, across + CELL), at(px, across + CELL)], signColor(v), { opacity: Number(opacity.toFixed(2)), bias: BEHIND + 1000, stroke: 'none' });
      }
    }
    view.line([at(MAP.left, 0), at(MAP.right, 0)], 'var(--c-stage-muted)', 1, { dash: '3 3', bias: -500 });

    // V = 0 curve in the plane (opposite signs only): the points where |q1| / r1 = |q2| / r2. For equal magnitudes it is the
    // perpendicular bisector; otherwise a circle through the zero point between the charges and the one outside them.
    if (calc.zero !== null) {
      const ratio = Math.abs(q1) / Math.abs(q2);
      const zeroLine = (path: Vec3[]) => view.line(path, '#ffffff', 1.6, { dash: '5 3', bias: -400 });
      if (ratio === 1) {
        zeroLine([at(sx(calc.zero), -MAP.half), at(sx(calc.zero), MAP.half)]);
      } else {
        const outside = (ratio * d) / (ratio - 1);
        const center = (calc.zero + outside) / 2;
        const radius = Math.abs(outside - calc.zero) / 2;
        let path: Vec3[] = [];
        for (let i = 0; i <= 240; i += 1) {
          const angle = (i / 240) * 2 * Math.PI;
          const px = sx(center + radius * Math.cos(angle));
          const across = radius * Math.sin(angle) * scale;
          if (px >= MAP.left && px <= MAP.right && Math.abs(across) <= MAP.half) {
            path.push(at(px, across));
          } else {
            zeroLine(path);
            path = [];
          }
        }
        zeroLine(path);
      }
      view.label(at(sx(calc.zero), -MAP.half), 'ep-strong', 'V = 0', { dx: 6, dy: 12, anchor: 'start' });
    }

    [q1, q2].forEach((q, i) => {
      const x = i === 0 ? X0 : X1;
      view.ball(at(x, 0), CHARGE_R, signColor(q));
      view.label(at(x, 0), 'ep-sign', chargeSign(q), { dy: 5 });
      view.label(at(x, MAP.half), 'ep-strong', `q${i === 0 ? '₁' : '₂'} = ${chargeText(q)}`, { dy: 19, fill: signColor(q) });
    });
    view.label(at((X0 + X1) / 2, MAP.half), 'ep-text', `d = ${formatFixed(d, 1)} m`, { dy: 19 });

    // Probe, with a guide from its place on the board to its place in the graph
    const probe = at(sx(calc.x), 0);
    view.ball(probe, 4.5, '#ffffff', { bias: 20 });
    view.label(probe, 'ep-strong', 'P', { dy: 18 });
    const from = view.at(probe);
    guide.setAttribute('points', pointsAttr([[from.x, from.y], [sx(calc.x), GRAPH.top], [sx(calc.x), GRAPH.bottom]]));
  }

  function draw(): void {
    picture.redraw();
    layer.replaceChildren();
    const { q1, q2, separation: d } = values;
    const scale = (X1 - X0) / d; // px per m
    const sx = (x: number): number => X0 + x * scale;
    const probeX = sx(calc.x);
    addText(layer, 'ep-muted', MAP.left, 13, 'Peta potensial di sekitar muatan (merah V > 0, biru V < 0)');

    // Graph of V(x) between the charges, symmetric about V = 0.
    const samples: [number, number][] = [];
    for (let i = 0; i <= SAMPLES; i += 1) {
      const f = SAMPLE_FROM + ((SAMPLE_TO - SAMPLE_FROM) * i) / SAMPLES;
      samples.push([f * d, twoChargePotential(q1 * NANO, q2 * NANO, d, f * d)]);
    }
    const peak = Math.max(...samples.map(([, v]) => Math.abs(v)));
    const top = peak > 0 ? niceCeil(peak) : 100;
    const gy = (v: number): number => GRAPH_MID - (v / top) * ((GRAPH.bottom - GRAPH.top) / 2);
    layer.append(svgEl('rect', { class: 'ep-box', x: GRAPH.left, y: GRAPH.top, width: GRAPH.right - GRAPH.left, height: GRAPH.bottom - GRAPH.top }));
    for (const [v, label] of [[top, `+${num(top, 0)} V`], [0, '0 V'], [-top, `−${num(top, 0)} V`]] as [number, string][]) {
      layer.append(svgEl('line', { class: v === 0 ? 'ep-axis' : 'ep-grid', x1: GRAPH.left, y1: gy(v), x2: GRAPH.right, y2: gy(v) }));
      addText(layer, 'ep-muted', GRAPH.left - 4, gy(v) + 3.5, label, 'end');
    }
    addText(layer, 'ep-muted', GRAPH.right + 4, GRAPH.top + 10, 'V(x)', 'start');
    layer.append(svgEl('polyline', { class: 'ep-curve', stroke: COLORS.curveV, points: pointsAttr(samples.map(([x, v]) => [sx(x), gy(v)])) }));
    addText(layer, 'ep-muted', GRAPH.left, 264, 'x = 0', 'middle');
    addText(layer, 'ep-muted', GRAPH.right, 264, 'x = d', 'middle');

    // V = 0 point on the graph.
    if (calc.zero !== null) {
      layer.append(svgEl('circle', { cx: sx(calc.zero), cy: GRAPH_MID, r: 4, fill: '#ffffff', stroke: '#0f172a', 'stroke-width': 1.5 }));
      addText(layer, 'ep-text', 200, 280, `V = 0 di x = ${formatFixed(calc.zero, 3)} m (${formatNumber((calc.zero / d) * 100, 1)} % dari d)`, 'middle');
    } else {
      addText(layer, 'ep-text', 200, 280, q1 === 0 && q2 === 0 ? 'Tanpa muatan: V = 0 di mana-mana.' : 'Tidak ada titik V = 0 di antara kedua muatan.', 'middle');
    }
    layer.append(svgEl('circle', { cx: probeX, cy: gy(calc.v), r: 4.5, fill: COLORS.probe, stroke: '#0f172a', 'stroke-width': 1.5 }));

    addText(layer, 'ep-muted', 200, 294, 'Grafik: 5 sampai 95 % dari d; di dekat muatan |V| terus membesar.', 'middle');
  }

  function makeReadout(): Readout {
    const { q1, q2, separation: d } = values;
    const sameSign = q1 * q2 > 0;
    const zeroText = calc.zero === null ? '–' : formatFixed(calc.zero, 3);
    const notes: string[] = [];
    if (q1 === 0 && q2 === 0) notes.push('Kedua muatan nol, jadi V = 0 di mana-mana dan energi pasangan juga nol.');
    else if (q1 === 0 || q2 === 0) notes.push('Salah satu muatan nol: potensial hanya berasal dari muatan yang lain, sehingga tidak ada titik V = 0 di antara keduanya (hanya di jauh tak hingga). Energi pasangan nol.');
    else if (sameSign) notes.push('Kedua muatan sejenis: potensialnya bertanda sama dan saling menguatkan, jadi tidak ada titik V = 0 di antara keduanya.');
    else notes.push('Muatan berlawanan tanda: di satu titik di antara keduanya potensial positif dan negatif saling meniadakan (V = 0). Garis putus-putus putih di peta menunjukkan semua titik V = 0 di bidang yang terlihat. Di titik V = 0 medan listrik tidak harus nol.');
    notes.push('Potensial dijumlahkan sebagai skalar (dengan tandanya), tidak seperti medan yang dijumlahkan sebagai vektor. Acuan V = 0 di jauh tak hingga.');
    return {
      formulaHtml:
        `V = k q<sub>1</sub> / r<sub>1</sub> + k q<sub>2</sub> / r<sub>2</sub> = ${num(calc.v1, 1)} V + (${num(calc.v2, 1)} V) = <b>${num(calc.v, 1)} V</b><br>` +
        `U<sub>pasangan</sub> = k q<sub>1</sub> q<sub>2</sub> / d = <b>${num(calc.energy / NANO, 1)} nJ</b>`,
      items: [
        { label: 'Posisi P (x)', value: `${formatFixed(calc.x, 3)} m (${formatNumber(values.probe, 0)} % dari d)` },
        { label: 'Jarak P ke q₁ (r₁)', value: formatFixed(calc.r1, 3), unit: 'm' },
        { label: 'Jarak P ke q₂ (r₂)', value: formatFixed(calc.r2, 3), unit: 'm' },
        { label: 'Potensial dari q₁ (V₁)', value: num(calc.v1, 1), unit: 'V' },
        { label: 'Potensial dari q₂ (V₂)', value: num(calc.v2, 1), unit: 'V' },
        { label: 'Potensial total di P (V)', value: num(calc.v, 1), unit: 'V' },
        { label: 'Titik V = 0 di antara muatan', value: zeroText, unit: calc.zero === null ? '' : 'm' },
        { label: `Energi potensial pasangan (U), d = ${formatFixed(d, 1)} m`, value: num(calc.energy / NANO, 1), unit: 'nJ' },
      ],
      note: notes.join(' '),
      done: true,
    };
  }

  return {
    update(next: PairValues): Readout {
      values = next;
      calc = computePair(values);
      draw();
      readout = makeReadout();
      return readout;
    },
    tick(): Readout {
      return readout ?? makeReadout();
    },
    reset(): void {
      picture.resetView();
      if (readout) picture.redraw();
    },
    destroy(): void {
      root.remove();
    },
  };
}
