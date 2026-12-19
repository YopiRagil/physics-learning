// Dasar level: adding two vectors A and B (forces in N) given by magnitude and direction. A and B are drawn from the
// origin, the dashed copies close the parallelogram (equivalently: B placed at the tip of A), and the resultant R runs from
// the origin to the opposite corner. A table lists the x and y components: R's components are the sums of A's and B's.
// Static scene; the drawing scale adapts so the largest of |A|, |B| and |R| fits the plot.
import { formatFixed } from '../../../core/format';
import { addVectors, components } from '../../../core/physics/measurement';
import { arrowPoints, svgEl } from '../../../core/svg';
import type { Readout, Scene } from '../../../core/types';
import { COLORS, fmt, mountSvg } from './view';

const OX = 135;
const OY = 155;
const HALF = 118; // half side of the square plot, px
const REACH = 110; // px for the longest vector

export interface VectorValues {
  /** N */
  a: number;
  /** degrees */
  angleA: number;
  /** N */
  b: number;
  /** degrees */
  angleB: number;
}

/** Angle in [0, 360) for display: a value that would round to 360,0 is shown as 0. */
function displayAngle(angle: number): number {
  return Number(angle.toFixed(1)) >= 360 ? 0 : angle;
}

/** Pure physics for this scene: components and resultant in N, angle in degrees. */
export function computeVector({ a, angleA, b, angleB }: VectorValues) {
  const u = components(a, angleA);
  const v = components(b, angleB);
  const r = addVectors(a, angleA, b, angleB);
  return { u, v, r, angle: displayAngle(r.angle), defined: r.magnitude > 0, scalarSum: a + b };
}

export function createScene(host: HTMLElement): Scene<VectorValues> {
  const { root, svg } = mountSvg(host, 'Dua vektor A dan B dijumlahkan dengan metode jajaran genjang; resultan R dan komponennya');
  const grid = svgEl('g');
  svg.append(
    grid,
    svgEl('line', { class: 'ms-axis', x1: OX - HALF, x2: OX + HALF, y1: OY, y2: OY }),
    svgEl('line', { class: 'ms-axis', x1: OX, x2: OX, y1: OY - HALF, y2: OY + HALF }),
    svgEl('text', { class: 'ms-muted', x: OX + HALF - 2, y: OY + 14, 'text-anchor': 'end' }, 'x'),
    svgEl('text', { class: 'ms-muted', x: OX + 6, y: OY - HALF + 9 }, 'y'),
  );
  const scaleText = svgEl('text', { class: 'ms-muted', x: 10, y: 293 });
  svg.append(scaleText, svgEl('text', { class: 'ms-muted', x: 10, y: 14 }, 'Putus-putus: sisi jajaran genjang (B di ujung A)'));

  // projections of R onto the axes, parallelogram sides, angle arc, then the three arrows on top
  const projX = svgEl('line', { class: 'ms-dash', stroke: COLORS.result, 'stroke-width': 1 });
  const projY = svgEl('line', { class: 'ms-dash', stroke: COLORS.result, 'stroke-width': 1 });
  const sideB = svgEl('line', { class: 'ms-dash', stroke: COLORS.b });
  const sideA = svgEl('line', { class: 'ms-dash', stroke: COLORS.a });
  const arc = svgEl('path', { class: 'ms-thin', stroke: COLORS.result });
  const arrowA = svgEl('polygon', { fill: COLORS.a });
  const arrowB = svgEl('polygon', { fill: COLORS.b });
  const arrowR = svgEl('polygon', { fill: COLORS.result });
  const labelA = svgEl('text', { class: 'ms-strong ms-halo', fill: COLORS.a, 'text-anchor': 'middle' }, 'A');
  const labelB = svgEl('text', { class: 'ms-strong ms-halo', fill: COLORS.b, 'text-anchor': 'middle' }, 'B');
  const labelR = svgEl('text', { class: 'ms-strong ms-halo', fill: COLORS.result, 'text-anchor': 'middle' }, 'R');
  const labelTheta = svgEl('text', { class: 'ms-text ms-halo', 'text-anchor': 'middle' }, 'θ');
  for (const el of [labelA, labelB, labelR]) el.style.fill = el.getAttribute('fill') ?? '';
  svg.append(projX, projY, sideB, sideA, arc, arrowA, arrowB, arrowR, labelTheta, labelA, labelB, labelR);

  // right column: component table and the resultant
  const COL = 266;
  const X_END = 336;
  const Y_END = 392;
  svg.append(
    svgEl('text', { class: 'ms-strong', x: COL, y: 40 }, 'Komponen (N)'),
    svgEl('text', { class: 'ms-muted', x: X_END, y: 58, 'text-anchor': 'end' }, 'x'),
    svgEl('text', { class: 'ms-muted', x: Y_END, y: 58, 'text-anchor': 'end' }, 'y'),
    svgEl('line', { class: 'ms-axis', x1: COL, x2: Y_END, y1: 122, y2: 122 }),
    svgEl('text', { class: 'ms-muted', x: COL, y: 196 }, 'Komponen R = jumlah'),
    svgEl('text', { class: 'ms-muted', x: COL, y: 210 }, 'komponen A dan B.'),
  );
  const rows = (['A', 'B', 'R'] as const).map((name, i) => {
    const y = i < 2 ? 78 + 18 * i : 138;
    const color = name === 'A' ? COLORS.a : name === 'B' ? COLORS.b : COLORS.result;
    const label = svgEl('text', { class: 'ms-strong', x: COL, y }, name);
    label.style.fill = color;
    const x = svgEl('text', { class: 'ms-text', x: X_END, y, 'text-anchor': 'end' });
    const yText = svgEl('text', { class: 'ms-text', x: Y_END, y, 'text-anchor': 'end' });
    svg.append(label, x, yText);
    return { x, y: yText };
  });
  const magText = svgEl('text', { class: 'ms-strong', x: COL, y: 164 });
  const angleText = svgEl('text', { class: 'ms-text', x: COL, y: 180 });
  const sumText = svgEl('text', { class: 'ms-muted', x: COL, y: 236 });
  const sumText2 = svgEl('text', { class: 'ms-muted', x: COL, y: 250 });
  svg.append(magText, angleText, sumText, sumText2);

  let readout: Readout;

  function update(values: VectorValues): Readout {
    const { a, angleA, b, angleB } = values;
    const c = computeVector(values);
    const extent = Math.max(a, b, c.r.magnitude);
    const scale = Math.min(40, REACH / extent);
    const px = (x: number) => OX + x * scale;
    const py = (y: number) => OY - y * scale;

    // grid every 1, 2 or 5 N so lines stay at least 8 px apart
    const step = [1, 2, 5].find((s) => s * scale >= 8) ?? 5;
    grid.replaceChildren();
    const lines = Math.floor(HALF / (step * scale));
    for (let i = -lines; i <= lines; i += 1) {
      if (i === 0) continue;
      const d = i * step * scale;
      grid.append(
        svgEl('line', { class: 'ms-grid', x1: OX + d, x2: OX + d, y1: OY - HALF, y2: OY + HALF }),
        svgEl('line', { class: 'ms-grid', x1: OX - HALF, x2: OX + HALF, y1: OY + d, y2: OY + d }),
      );
    }
    scaleText.textContent = `1 kotak = ${step} N`;

    const ax = px(c.u.x), ay = py(c.u.y);
    const bx = px(c.v.x), by = py(c.v.y);
    const rx = px(c.r.x), ry = py(c.r.y);
    arrowA.setAttribute('points', arrowPoints(OX, OY, ax, ay, 4));
    arrowB.setAttribute('points', arrowPoints(OX, OY, bx, by, 4));
    for (const [el, x1, y1] of [[sideB, ax, ay], [sideA, bx, by]] as const) {
      el.setAttribute('x1', fmt(x1));
      el.setAttribute('y1', fmt(y1));
      el.setAttribute('x2', fmt(rx));
      el.setAttribute('y2', fmt(ry));
    }

    // labels: each tries spots along its arrow (beside the middle, beside three quarters, past the tip) and takes the
    // first that keeps clear of the labels already placed, else the one with the most room
    const placed: number[][] = [];
    const room = (q: number[]) => Math.min(Infinity, ...placed.map((o) => Math.max(Math.abs(q[0] - o[0]) / 12, Math.abs(q[1] - o[1]) / 13)));
    const place = (el: SVGTextElement, x: number, y: number, side: number) => {
      const len = Math.hypot(x, y) || 1;
      const ux = x / len, uy = y / len;
      const spot = (f: number, s: number) => [px(f * x) - s * uy * 12, py(f * y) - s * ux * 12];
      const options = [spot(0.5, side), spot(0.5, -side), spot(0.8, side), spot(0.8, -side), [px(x) + ux * 13, py(y) - uy * 13]];
      const chosen = options.find((q) => room(q) >= 1) ?? options.reduce((best, q) => (room(q) > room(best) ? q : best));
      placed.push(chosen);
      el.setAttribute('x', fmt(chosen[0]));
      el.setAttribute('y', fmt(chosen[1] + 4));
    };
    place(labelA, c.u.x, c.u.y, 1);
    place(labelB, c.v.x, c.v.y, -1);

    const visible = c.defined ? 'visible' : 'hidden';
    for (const el of [arrowR, labelR, projX, projY, arc, labelTheta]) el.setAttribute('visibility', visible);
    if (c.defined) {
      arrowR.setAttribute('points', arrowPoints(OX, OY, rx, ry, 5));
      place(labelR, c.r.x, c.r.y, 1);
      projX.setAttribute('x1', fmt(rx));
      projX.setAttribute('y1', fmt(ry));
      projX.setAttribute('x2', fmt(rx));
      projX.setAttribute('y2', fmt(OY));
      projY.setAttribute('x1', fmt(rx));
      projY.setAttribute('y1', fmt(ry));
      projY.setAttribute('x2', fmt(OX));
      projY.setAttribute('y2', fmt(ry));
      const radius = 20;
      const theta = (c.r.angle * Math.PI) / 180;
      const endX = OX + radius * Math.cos(theta);
      const endY = OY - radius * Math.sin(theta);
      const large = c.r.angle > 180 ? 1 : 0;
      arc.setAttribute('d', c.r.angle < 0.5 ? '' : `M ${OX + radius} ${OY} A ${radius} ${radius} 0 ${large} 0 ${fmt(endX)} ${fmt(endY)}`);
      // theta's label on the bisector of the arc, moved outwards until it clears the A, B and R labels (else hidden)
      const mid = theta / 2;
      const taken = [labelA, labelB, labelR].map((el) => [Number(el.getAttribute('x')), Number(el.getAttribute('y')) - 4]);
      const spot = [30, 46, 62]
        .map((rad) => [OX + rad * Math.cos(mid), OY - rad * Math.sin(mid)])
        .find((q) => taken.every((t) => Math.abs(q[0] - t[0]) > 13 || Math.abs(q[1] - t[1]) > 13));
      if (spot) {
        labelTheta.setAttribute('x', fmt(spot[0]));
        labelTheta.setAttribute('y', fmt(spot[1] + 4));
      }
      labelTheta.setAttribute('visibility', c.r.angle < 0.5 || !spot ? 'hidden' : 'visible');
    }

    const comps = [c.u, c.v, c.r];
    rows.forEach((row, i) => {
      row.x.textContent = formatFixed(comps[i].x, 2);
      row.y.textContent = formatFixed(comps[i].y, 2);
    });
    const mag = formatFixed(c.r.magnitude, 2);
    const angle = c.defined ? `${formatFixed(c.angle, 1)}°` : 'tidak terdefinisi';
    magText.textContent = `|R| = ${mag} N`;
    angleText.textContent = c.defined ? `θ = ${angle}` : 'arah tidak terdefinisi';
    sumText.textContent = `|A| + |B| = ${formatFixed(c.scalarSum, 2)} N`;
    sumText2.textContent = Math.abs(c.scalarSum - c.r.magnitude) < 0.005 ? '(sama dengan |R|)' : '(lebih besar dari |R|)';

    readout = {
      formulaHtml:
        `A<sub>x</sub> = A cos θ<sub>A</sub> = ${formatFixed(c.u.x, 2)} N, A<sub>y</sub> = A sin θ<sub>A</sub> = ${formatFixed(c.u.y, 2)} N; ` +
        `B<sub>x</sub> = ${formatFixed(c.v.x, 2)} N, B<sub>y</sub> = ${formatFixed(c.v.y, 2)} N<br>` +
        `R<sub>x</sub> = A<sub>x</sub> + B<sub>x</sub> = <b>${formatFixed(c.r.x, 2)}</b> N, R<sub>y</sub> = A<sub>y</sub> + B<sub>y</sub> = <b>${formatFixed(c.r.y, 2)}</b> N<br>` +
        `|R| = √(R<sub>x</sub>² + R<sub>y</sub>²) = <b>${mag}</b> N, θ = <b>${angle}</b>`,
      items: [
        { label: 'Besar A', value: formatFixed(a, 0), unit: 'N' },
        { label: 'Arah A (θA)', value: formatFixed(angleA, 0), unit: '°' },
        { label: 'Besar B', value: formatFixed(b, 0), unit: 'N' },
        { label: 'Arah B (θB)', value: formatFixed(angleB, 0), unit: '°' },
        { label: 'Komponen x resultan (Rx)', value: formatFixed(c.r.x, 2), unit: 'N' },
        { label: 'Komponen y resultan (Ry)', value: formatFixed(c.r.y, 2), unit: 'N' },
        { label: 'Besar resultan (|R|)', value: mag, unit: 'N' },
        c.defined ? { label: 'Arah resultan (θ)', value: formatFixed(c.angle, 1), unit: '°' } : { label: 'Arah resultan (θ)', value: 'tidak terdefinisi' },
        { label: 'Jumlah besar |A| + |B|', value: formatFixed(c.scalarSum, 2), unit: 'N' },
      ],
      note: c.defined
        ? `Sudut diukur berlawanan arah jarum jam dari sumbu x positif. Besar resultan ${mag} N; jumlah besar |A| + |B| = ${formatFixed(c.scalarSum, 2)} N hanya sama dengan |R| bila A dan B searah. Arah resultan dihitung dari komponennya, bukan dari rata-rata sudut θA dan θB.`
        : 'A dan B sama besar dan berlawanan arah, jadi resultannya nol dan arahnya tidak terdefinisi. Sudut diukur berlawanan arah jarum jam dari sumbu x positif.',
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
