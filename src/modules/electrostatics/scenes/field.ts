// Menengah level: electric field of two fixed point charges at (-1, 0) and (+1, 0) m and a test point P. The field of
// each charge (E1, E2) and their vector sum (E) are drawn at P with one common scale, over a grid of small arrows
// that show the field direction everywhere (more opaque = stronger). The plane of the vectors is a thin
// board that can be turned. Static scene: it redraws when a slider changes.
import { COULOMB_CONSTANT } from '../../../core/physics/constants';
import { fieldAt, type PointCharge, type PointField } from '../../../core/physics/electric';
import { formatFixed, formatNumber, formatSci } from '../../../core/format';
import { createPicture3d } from '../../../core/picture3d';
import { svgEl } from '../../../core/svg';
import type { Readout, Scene } from '../../../core/types';
import type { Vec3, View3d } from '../../../core/view3d';
import { COLORS, chargeColor, chargeSign, chargeText, mountSvg } from './view';

const MICRO = 1e-6;
const CHARGE_X = 1; // m, charges sit at x = -1 and x = +1
const BOARD = { width: 326, height: 262, thickness: 5 }; // px
const PX_PER_M = 60;
const CHARGE_R = 13;
const MAX_ARROW_PX = 36; // longest of E1, E2, E at P
const GRID_X = [-2.5, -2, -1.5, -1, -0.5, 0, 0.5, 1, 1.5, 2, 2.5];
const GRID_Y = [-2, -1.5, -1, -0.5, 0, 0.5, 1, 1.5, 2];
const GRID_ARROW_PX = 14;
const GRID_CLEARANCE = 0.3; // m, no grid arrow this close to a charge
const CAPTION_Y_M = -0.53; // physics y of the charge captions (they are drawn 32 px below the charges)
const OPACITY_LOW = 3; // log10(N/C) mapped to the faintest grid arrow
const OPACITY_HIGH = 6; // and to the strongest

/** Slider values of this level (keys are the slider ids in the manifest). */
export interface FieldValues {
  q1: number;
  q2: number;
  x: number;
  y: number;
}

/** A field vector in N/C (physics frame, y up) with its length. */
interface FieldVector {
  x: number;
  y: number;
  magnitude: number;
}

export type FieldCalc =
  | { coincident: true }
  | {
    coincident: false;
    parts: [PointField, PointField];
    ex: number;
    ey: number;
    magnitude: number;
    angle: number | null;
  };

/** World place just in front of the board for a place in m. */
const at = (x: number, y: number, z = 0): Vec3 => [x * PX_PER_M, y * PX_PER_M, z];

function chargesOf({ q1, q2 }: Pick<FieldValues, 'q1' | 'q2'>): PointCharge[] {
  return [
    { q: q1 * MICRO, x: -CHARGE_X, y: 0 },
    { q: q2 * MICRO, x: CHARGE_X, y: 0 },
  ];
}

/**
 * Pure physics for this scene. q1, q2 in micro-coulomb, x and y (the test point P) in m. When P sits exactly on a
 * nonzero charge the field is undefined and { coincident: true } is returned.
 */
export function computeField(values: FieldValues): FieldCalc {
  const charges = chargesOf(values);
  const coincident = charges.some((c) => c.q !== 0 && Math.hypot(values.x - c.x, values.y - c.y) < 1e-9);
  if (coincident) return { coincident: true };
  const total = fieldAt(charges, values.x, values.y);
  const [p1, p2] = total.parts as [PointField, PointField]; // fieldAt returns one part per charge, and there are two
  // Cancelling components (for example E at the midpoint of two equal charges) can leave rounding noise: snap to zero.
  const noise = 1e-9 * (p1.magnitude + p2.magnitude);
  const ex = Math.abs(total.x) <= noise ? 0 : total.x;
  const ey = Math.abs(total.y) <= noise ? 0 : total.y;
  const magnitude = Math.hypot(ex, ey);
  return {
    coincident: false,
    parts: [p1, p2],
    ex,
    ey,
    magnitude,
    angle: magnitude === 0 ? null : (Math.atan2(ey, ex) * 180) / Math.PI,
  };
}

export function createScene(host: HTMLElement): Scene<FieldValues> {
  const { root, svg } = mountSvg(host, 'Medan listrik dua muatan titik dengan kisi arah medan dan penjumlahan vektor di titik uji P');

  // Legend along the bottom edge.
  const legend = svgEl('g');
  const legendItems: [string, string, number][] = [
    [COLORS.field1, 'E₁ dari q₁', 10],
    [COLORS.field2, 'E₂ dari q₂', 112],
    [COLORS.total, 'E = E₁ + E₂ (jumlah vektor)', 214],
  ];
  legendItems.forEach(([color, text, x]) => {
    legend.append(
      svgEl('rect', { x, y: 285, width: 12, height: 6, fill: color }),
      svgEl('text', { class: 'es-muted', x: x + 17, y: 292 }, text),
    );
  });

  svg.append(legend);

  // Both are set by the first update() call, before any draw or readout runs.
  let values!: FieldValues;
  let calc!: FieldCalc;

  const picture = createPicture3d(svg, { cx: 200, cy: 144, scale: 0.96, yaw: 0.16, pitch: 0.14 }, (view) => {
    view.box([0, 0, -10], [BOARD.width, BOARD.height, BOARD.thickness], '#1e293b', { bias: -1000 });
    drawGrid(view);
    drawCharges(view);
    drawProbe(view);
  }, 'es-halo', { yaw: 0.3, pitch: [0.04, 0.22] }); // the board is only seen from the front

  function drawGrid(view: View3d): void {
    const sources = chargesOf(values);
    for (const [x, y] of GRID_X.flatMap((gx) => GRID_Y.map((gy) => [gx, gy]))) {
      const nearCharge = sources.some((c) => c.q !== 0 && Math.hypot(x - c.x, y - c.y) < GRID_CLEARANCE);
      // Keep the charge captions (just below each charge) readable: no grid arrow under them.
      const underCaption = Math.abs(y - CAPTION_Y_M) < 0.2 && Math.min(Math.abs(x + CHARGE_X), Math.abs(x - CHARGE_X)) < 0.8;
      const field = nearCharge || underCaption ? null : fieldAt(sources, x, y);
      if (!field || field.magnitude === 0) continue;
      const half = GRID_ARROW_PX / 2 / PX_PER_M;
      const [dx, dy] = [(field.x / field.magnitude) * half, (field.y / field.magnitude) * half];
      const level = (Math.log10(field.magnitude) - OPACITY_LOW) / (OPACITY_HIGH - OPACITY_LOW);
      view.arrow(at(x - dx, y - dy), at(x + dx, y + dy), 'var(--c-stage-text)', 2, { opacity: Number((0.2 + 0.8 * Math.min(1, Math.max(0, level))).toFixed(2)) });
    }
  }

  function drawProbe(view: View3d): void {
    const { x, y } = values;
    view.ball(at(x, y, 4), 4.5, '#ffffff', { bias: 120 });
    view.label(at(x, y, 4), 'es-strong', 'P', { dx: -8, dy: -7, anchor: 'end' });
    if (calc.coincident) return;
    const vectors: [FieldVector, string, string][] = [
      [calc.parts[0], COLORS.field1, 'E₁'],
      [calc.parts[1], COLORS.field2, 'E₂'],
      [{ x: calc.ex, y: calc.ey, magnitude: calc.magnitude }, COLORS.total, 'E'],
    ];
    const longest = Math.max(...vectors.map(([v]) => v.magnitude));
    if (longest === 0) return;
    const scale = MAX_ARROW_PX / PX_PER_M / longest;
    const tip = (v: FieldVector): Vec3 => at(x + v.x * scale, y + v.y * scale, 4);
    vectors.forEach(([v, color, name], i) => {
      if (v.magnitude === 0) return;
      view.arrow(at(x, y, 4), tip(v), color, 4, { bias: 100 + i });
      if (v.magnitude * scale * PX_PER_M < 14) return;
      view.label(tip(v), 'es-vector', name, { dx: v.x >= 0 ? 8 : -8, dy: v.y >= 0 ? -6 : 14, fill: color });
    });
    if (vectors.some(([v]) => v.magnitude === 0)) return;
    for (const [v] of vectors.slice(0, 2)) view.line([tip(v), tip(vectors[2][0])], 'var(--c-stage-muted)', 1, { dash: '3 3', bias: 90 });
  }

  function drawCharges(view: View3d): void {
    [values.q1, values.q2].forEach((q, i) => {
      const x = i === 0 ? -CHARGE_X : CHARGE_X;
      view.ball(at(x, 0), CHARGE_R, chargeColor(q), { bias: 20 });
      view.label(at(x, 0), 'es-sign', chargeSign(q), { dy: 6 });
      // Put the caption above the charge when the probe P would land on it.
      const probeOnCaption = Math.abs(values.y - CAPTION_Y_M) < 0.3 && Math.abs(values.x - x) < 0.9;
      view.label(at(x, 0), 'es-strong', `q${i === 0 ? '₁' : '₂'} = ${chargeText(q, 'µC')}`, { dy: probeOnCaption ? -22 : 32 });
    });
  }

  function readout(): Readout {
    const note = calc.coincident
      ? 'Titik P berimpit dengan sebuah muatan. Medan muatan titik di tempat muatan itu sendiri tidak terdefinisi (r = 0), jadi geser P.'
      : `${values.q1 === 0 && values.q2 === 0 ? 'Kedua muatan bernilai nol, jadi tidak ada medan di mana pun. ' : calc.magnitude === 0 ? 'Di titik P kedua medan sama besar dan berlawanan arah sehingga jumlahnya nol. ' : ''}Tiap muatan menciptakan medannya sendiri di P: menjauhi muatan positif dan menuju muatan negatif. Medan total adalah jumlah vektor E₁ + E₂ (jajaran genjang), bukan jumlah besarnya. Ketiga anak panah memakai skala yang sama. Kisi anak panah kecil menunjukkan arah medan di seluruh bidang, dan makin pekat berarti makin kuat.`;
    if (calc.coincident) {
      return {
        formulaHtml: 'E = k q / r²   (tiap muatan),   E = E<sub>1</sub> + E<sub>2</sub><br>Titik P berimpit dengan muatan: E tidak terdefinisi',
        items: [
          { label: 'Posisi P (x; y)', value: `${formatFixed(values.x, 2)} ; ${formatFixed(values.y, 2)}`, unit: 'm' },
          { label: 'Muatan 1 (q₁) di (−1,00 ; 0,00)', value: formatNumber(values.q1, 0), unit: 'µC' },
          { label: 'Muatan 2 (q₂) di (+1,00 ; 0,00)', value: formatNumber(values.q2, 0), unit: 'µC' },
        ],
        note,
        done: true,
      };
    }
    const sci = (v: number): string => (v === 0 ? '0' : formatSci(v, 2));
    const [p1, p2] = calc.parts;
    return {
      formulaHtml:
        'E = k |q| / r²   (tiap muatan),   E = E<sub>1</sub> + E<sub>2</sub> (jumlah vektor)<br>' +
        `k = ${formatSci(COULOMB_CONSTANT, 2)} N·m²/C²<br>` +
        `E<sub>x</sub> = ${sci(calc.ex)} N/C,  E<sub>y</sub> = ${sci(calc.ey)} N/C → <b>E = ${sci(calc.magnitude)}</b> N/C`,
      items: [
        { label: 'Posisi P (x; y)', value: `${formatFixed(values.x, 2)} ; ${formatFixed(values.y, 2)}`, unit: 'm' },
        { label: 'Jarak P ke q₁ (r₁)', value: formatFixed(p1.distance, 2), unit: 'm' },
        { label: 'Jarak P ke q₂ (r₂)', value: formatFixed(p2.distance, 2), unit: 'm' },
        { label: 'Medan dari q₁ (E₁)', value: sci(p1.magnitude), unit: 'N/C' },
        { label: 'Medan dari q₂ (E₂)', value: sci(p2.magnitude), unit: 'N/C' },
        { label: 'Komponen mendatar (Eₓ)', value: sci(calc.ex), unit: 'N/C' },
        { label: 'Komponen tegak (E_y)', value: sci(calc.ey), unit: 'N/C' },
        { label: 'Medan total (E)', value: sci(calc.magnitude), unit: 'N/C' },
        { label: 'Arah E terhadap sumbu x positif', value: calc.angle === null ? '–' : formatFixed(calc.angle, 0), unit: calc.angle === null ? '' : '°' },
      ],
      note,
      done: true,
    };
  }

  return {
    update(next: FieldValues): Readout {
      values = next;
      calc = computeField(values);
      picture.redraw();
      return readout();
    },
    tick(): Readout {
      return readout();
    },
    reset(): void {
      picture.resetView();
      if (calc) picture.redraw();
    },
    destroy(): void {
      root.remove();
    },
  };
}
