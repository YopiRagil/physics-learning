// Dasar level: adding two vectors A and B (forces in N) given by magnitude and direction. A and B are drawn from the
// origin, the dashed copies close the parallelogram (equivalently: B placed at the tip of A), and the resultant R runs from
// the origin to the opposite corner. A table lists the x and y components: R's components are the sums of A's and B's.
// The arrows are solids in front of an upright 3D board. Static scene; the drawing scale adapts so the largest of |A|, |B| and |R| fits the plot.
import { formatFixed } from '../../../core/format';
import { addVectors, components } from '../../../core/physics/measurement';
import { arc, BEHIND, createPicture3d } from '../../../core/picture3d';
import { svgEl } from '../../../core/svg';
import type { Readout, Scene } from '../../../core/types';
import type { Vec3 } from '../../../core/view3d';
import { COLORS, mountSvg, solidArrow } from './view';

const HALF = 118; // half side of the square plot, px
const REACH = 108; // px for the longest vector
const LIFT = 7; // px, the arrows float this far in front of the board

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

/** Grid spacing of 1, 2 or 5 N, so that lines stay at least 8 px apart. */
const gridStep = (scale: number): number => [1, 2, 5].find((s) => s * scale >= 8) ?? 5;

/** Pure physics for this scene: components and resultant in N, angle in degrees. */
export function computeVector({ a, angleA, b, angleB }: VectorValues) {
  const u = components(a, angleA);
  const v = components(b, angleB);
  const r = addVectors(a, angleA, b, angleB);
  return { u, v, r, angle: displayAngle(r.angle), defined: r.magnitude > 0, scalarSum: a + b };
}

export function createScene(host: HTMLElement): Scene<VectorValues> {
  const { root, svg } = mountSvg(host, 'Dua vektor A dan B dijumlahkan dengan metode jajaran genjang; resultan R dan komponennya');
  const scaleText = svgEl('text', { class: 'ms-muted', x: 10, y: 293 });
  svg.append(scaleText, svgEl('text', { class: 'ms-muted', x: 10, y: 14 }, 'Putus-putus: sisi jajaran genjang (B di ujung A)'));

  const picture = createPicture3d(svg, { cx: 135, cy: 153, scale: 1, yaw: 0.2, pitch: 0.16 }, (view) => {
    const c = computeVector(values);
    const scale = Math.min(40, REACH / Math.max(values.a, values.b, c.r.magnitude));
    const on = (x: number, y: number, z = LIFT): Vec3 => [x, y, z];

    // board with a grid every `step` N
    view.box([0, 0, -4], [2 * HALF, 2 * HALF, 8], '#1e293b', { bias: BEHIND });
    const step = gridStep(scale);
    const lines = Math.floor(HALF / (step * scale));
    for (let i = -lines; i <= lines; i += 1) {
      const d = i * step * scale;
      const [color, width] = i === 0 ? ['#94a3b8', 1.2] as const : ['#334155', 0.9] as const;
      const bias = i === 0 ? BEHIND / 3 : BEHIND / 2;
      view.line([on(d, -HALF, 0), on(d, HALF, 0)], color, width, { bias });
      view.line([on(-HALF, d, 0), on(HALF, d, 0)], color, width, { bias });
    }
    view.label(on(HALF, 0, 0), 'ms-muted', 'x', { dx: -7, dy: 13 });
    view.label(on(0, HALF, 0), 'ms-muted', 'y', { dx: 8, dy: 11 });

    const origin = on(0, 0);
    const [tipA, tipB, tipR] = [c.u, c.v, c.r].map(({ x, y }) => on(x * scale, y * scale));
    // projections of R onto the axes, parallelogram sides, angle arc, then the three arrows on top
    if (c.defined) {
      view.line([tipR, on(tipR[0], 0)], COLORS.result, 1, { dash: '4 3' });
      view.line([tipR, on(0, tipR[1])], COLORS.result, 1, { dash: '4 3' });
    }
    view.line([tipA, tipR], COLORS.b, 1.6, { dash: '4 3', bias: 5 });
    view.line([tipB, tipR], COLORS.a, 1.6, { dash: '4 3', bias: 5 });
    const theta = (c.r.angle * Math.PI) / 180;
    if (c.defined && c.r.angle >= 0.5) view.line(arc(origin, 20, 0, theta), COLORS.result, 1.5, { bias: 6 });
    solidArrow(view, origin, tipA, 5, 6, COLORS.a, 100);
    solidArrow(view, origin, tipB, 5, 6, COLORS.b, 200);
    if (c.defined) solidArrow(view, origin, tipR, 5, 6, COLORS.result, 300);
    view.wheel(on(0, 0, LIFT / 2), 6, LIFT + 6, '#94a3b8', { bias: 400 });

    // labels: each tries spots along its arrow (beside the middle, beside three quarters, past the tip) and takes the
    // first that keeps clear of the labels already placed, else the one with the most room
    const placed: number[][] = [];
    const room = (q: number[]) => Math.min(Infinity, ...placed.map((o) => Math.max(Math.abs(q[0] - o[0]) / 12, Math.abs(q[1] - o[1]) / 13)));
    const place = (name: string, [x, y]: Vec3, side: number, fill: string) => {
      const len = Math.hypot(x, y) || 1;
      const ux = x / len, uy = y / len;
      const spot = (f: number, s: number) => [f * x - s * uy * 13, f * y + s * ux * 13];
      const options = [spot(0.5, side), spot(0.5, -side), spot(0.8, side), spot(0.8, -side), [x + ux * 13, y + uy * 13]];
      const chosen = options.find((q) => room(q) >= 1) ?? options.reduce((best, q) => (room(q) > room(best) ? q : best));
      placed.push(chosen);
      view.label(on(chosen[0], chosen[1]), 'ms-strong', name, { dy: 4, fill });
    };
    place('A', tipA, 1, COLORS.a);
    place('B', tipB, -1, COLORS.b);
    if (!c.defined) return;
    place('R', tipR, 1, COLORS.result);
    // theta's label on the bisector of the arc, moved outwards until it clears the A, B and R labels (else hidden)
    const spot = [30, 46, 62]
      .map((rad) => [rad * Math.cos(theta / 2), rad * Math.sin(theta / 2)])
      .find((q) => placed.every((o) => Math.abs(q[0] - o[0]) > 13 || Math.abs(q[1] - o[1]) > 13));
    if (spot && c.r.angle >= 0.5) view.label(on(spot[0], spot[1]), 'ms-text', 'θ', { dy: 4 });
  }, 'ms-halo', { yaw: 0.8, pitch: [0.1, 0.8] });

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

  let values: VectorValues;
  let readout: Readout;

  function update(next: VectorValues): Readout {
    values = next;
    picture.redraw();
    const { a, angleA, b, angleB } = values;
    const c = computeVector(values);
    const scale = Math.min(40, REACH / Math.max(a, b, c.r.magnitude));
    scaleText.textContent = `1 kotak = ${gridStep(scale)} N`;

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
    reset() {
      picture.resetView();
      if (values) picture.redraw();
    },
    destroy() {
      root.remove();
    },
  };
}
