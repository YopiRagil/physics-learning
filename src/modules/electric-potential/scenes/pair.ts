// Menengah level: two point charges on a line, q1 at x = 0 and q2 at x = d. The potential is the scalar sum of both
// (V = k q1 / r1 + k q2 / r2, zero at infinity). Top: a color map of V in the plane around the charges with the V = 0 curve
// (dashed white) when the charges have opposite signs. Bottom: the graph of V(x) between the charges (from 5 to 95 % of d,
// the probe range), the V = 0 point and the probe P. Static scene: it redraws when a slider changes.
import { formatFixed, formatNumber } from '../../../core/format';
import { pairEnergy, pointPotential, twoChargePotential, zeroPotentialBetween } from '../../../core/physics/potential';
import { svgEl } from '../../../core/svg';
import type { Readout, Scene } from '../../../core/types';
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
const MAP = { left: 20, right: 380, top: 20, bottom: 110 };
const AXIS_Y = 65;
const CELL_W = 8;
const CELL_H = 9;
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
  svg.append(layer);
  let readout!: Readout;

  function draw(values: PairValues, calc: PairCalc): void {
    layer.replaceChildren();
    const { q1, q2, separation: d } = values;
    const scale = (X1 - X0) / d; // px per m
    const sx = (x: number): number => X0 + x * scale;
    const sy = (y: number): number => AXIS_Y - y * scale;
    const potentialAt = (x: number, y: number): number => pointPotential(q1 * NANO, Math.hypot(x, y)) + pointPotential(q2 * NANO, Math.hypot(x - d, y));

    addText(layer, 'ep-muted', MAP.left, 13, 'Peta potensial di sekitar muatan (merah V > 0, biru V < 0)');
    // Color map: one cell per 8 x 9 px; no cell center lies on the axis, so no distance is ever zero.
    const cells = svgEl('g');
    for (let px = MAP.left; px < MAP.right; px += CELL_W) {
      for (let py = MAP.top; py < MAP.bottom; py += CELL_H) {
        const x = (px + CELL_W / 2 - X0) / scale;
        const y = (AXIS_Y - (py + CELL_H / 2)) / scale;
        const v = potentialAt(x, y);
        if (v === 0) continue;
        const opacity = 0.8 * Math.min(1, Math.sqrt(Math.abs(v) / V_REF));
        if (opacity < 0.02) continue;
        cells.append(svgEl('rect', { x: px, y: py, width: CELL_W, height: CELL_H, fill: signColor(v), 'fill-opacity': opacity.toFixed(2) }));
      }
    }
    layer.append(cells, svgEl('rect', { class: 'ep-box', x: MAP.left, y: MAP.top, width: MAP.right - MAP.left, height: MAP.bottom - MAP.top }));
    layer.append(svgEl('line', { class: 'ep-dim', x1: MAP.left, y1: AXIS_Y, x2: MAP.right, y2: AXIS_Y }));

    // V = 0 curve in the plane (opposite signs only): the points where |q1| / r1 = |q2| / r2. For equal magnitudes it is the
    // perpendicular bisector; otherwise a circle through the zero point between the charges and the one outside them.
    if (calc.zero !== null) {
      const ratio = Math.abs(q1) / Math.abs(q2);
      let path = '';
      if (ratio === 1) {
        path = `M ${sx(calc.zero).toFixed(1)} ${MAP.top} L ${sx(calc.zero).toFixed(1)} ${MAP.bottom}`;
      } else {
        const outside = (ratio * d) / (ratio - 1);
        const center = (calc.zero + outside) / 2;
        const radius = Math.abs(outside - calc.zero) / 2;
        let pen = false;
        for (let i = 0; i <= 240; i += 1) {
          const angle = (i / 240) * 2 * Math.PI;
          const px = sx(center + radius * Math.cos(angle));
          const py = sy(radius * Math.sin(angle));
          const inside = px >= MAP.left && px <= MAP.right && py >= MAP.top && py <= MAP.bottom;
          if (inside) {
            path += `${pen ? 'L' : 'M'} ${px.toFixed(1)} ${py.toFixed(1)} `;
            pen = true;
          } else {
            pen = false;
          }
        }
      }
      layer.append(svgEl('path', { class: 'ep-zero', d: path.trim() }));
      addText(layer, 'ep-strong', sx(calc.zero) + 4, MAP.top + 12, 'V = 0', 'start');
    }

    // Probe guide through the map and the graph (drawn first so captions sit on top of it).
    const probeX = sx(calc.x);
    layer.append(svgEl('line', { class: 'ep-probe-ring', x1: probeX, y1: AXIS_Y, x2: probeX, y2: GRAPH.bottom, 'stroke-width': 1 }));

    // Charges and their captions.
    [q1, q2].forEach((q, i) => {
      const x = i === 0 ? X0 : X1;
      layer.append(
        svgEl('circle', { cx: x, cy: AXIS_Y, r: CHARGE_R, fill: signColor(q), stroke: '#0b1220', 'stroke-width': 1 }),
        svgEl('text', { class: 'ep-sign', x, y: AXIS_Y + 5, 'text-anchor': 'middle' }, chargeSign(q)),
      );
      addText(layer, 'ep-strong', x, 126, `q${i === 0 ? '₁' : '₂'} = ${chargeText(q)}`, 'middle', signColor(q));
    });
    addText(layer, 'ep-text', (X0 + X1) / 2, 126, `d = ${formatFixed(d, 1)} m`, 'middle');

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

    // Probe: a dot on the axis and on the curve.
    layer.append(svgEl('circle', { cx: probeX, cy: AXIS_Y, r: 4, fill: '#ffffff', stroke: '#0b1220', 'stroke-width': 1.5 }));
    addText(layer, 'ep-strong', probeX, AXIS_Y + 18, 'P', 'middle');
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

  function makeReadout(values: PairValues, calc: PairCalc): Readout {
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
    update(values: PairValues): Readout {
      const calc = computePair(values);
      draw(values, calc);
      readout = makeReadout(values, calc);
      return readout;
    },
    tick(): Readout {
      return readout;
    },
    reset(): void {},
    destroy(): void {
      root.remove();
    },
  };
}
