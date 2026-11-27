// Menengah level: electric field of two fixed point charges at (-1, 0) and (+1, 0) m and a test point P. The field of
// each charge (E1, E2) and their vector sum (E) are drawn at P with one common scale, over a grid of small arrows
// that show the field direction everywhere (more opaque = stronger). Static scene: it redraws when a slider changes.
import { COULOMB_CONSTANT } from '../../../core/physics/constants';
import { fieldAt, type PointCharge, type PointField } from '../../../core/physics/electric';
import { formatFixed, formatNumber, formatSci } from '../../../core/format';
import { arrowPoints, svgEl } from '../../../core/svg';
import type { Readout, Scene } from '../../../core/types';
import { COLORS, chargeColor, chargeSign, chargeText, mountSvg } from './view';

const MICRO = 1e-6;
const CHARGE_X = 1; // m, charges sit at x = -1 and x = +1
const CX = 200;
const CY = 150;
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

const px = (x: number): number => CX + x * PX_PER_M;
const py = (y: number): number => CY - y * PX_PER_M;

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

  const gridArrows: { x: number; y: number; arrow: SVGPolygonElement }[] = [];
  const grid = svgEl('g');
  for (const x of GRID_X) {
    for (const y of GRID_Y) {
      const arrow = svgEl('polygon', { fill: 'var(--c-stage-text)' });
      gridArrows.push({ x, y, arrow });
      grid.append(arrow);
    }
  }

  const sumGuide1 = svgEl('line', { class: 'es-dim' });
  const sumGuide2 = svgEl('line', { class: 'es-dim' });
  const arrow1 = svgEl('polygon', { fill: COLORS.field1 });
  const arrow2 = svgEl('polygon', { fill: COLORS.field2 });
  const arrowTotal = svgEl('polygon', { fill: COLORS.total, stroke: '#78350f', 'stroke-width': 0.5 });
  // Colored labels set their own fill (a CSS class such as es-strong would override the fill attribute).
  const coloredLabel = (color: string, text: string): SVGTextElement => svgEl('text', { class: 'es-halo', fill: color, 'font-weight': 700, 'font-size': 12, 'text-anchor': 'middle' }, text);
  const label1 = coloredLabel(COLORS.field1, 'E₁');
  const label2 = coloredLabel(COLORS.field2, 'E₂');
  const labelTotal = coloredLabel(COLORS.total, 'E');
  const probe = svgEl('circle', { r: 4.5, fill: '#ffffff', stroke: '#0b1220', 'stroke-width': 1.5 });
  const probeLabel = svgEl('text', { class: 'es-strong es-halo', 'text-anchor': 'end' }, 'P');

  const charges = [0, 1].map((i) => ({
    body: svgEl('circle', { cx: px(i === 0 ? -CHARGE_X : CHARGE_X), cy: CY, r: CHARGE_R }),
    sign: svgEl('text', { class: 'es-sign', x: px(i === 0 ? -CHARGE_X : CHARGE_X), y: CY + 6, 'text-anchor': 'middle' }),
    name: svgEl('text', { class: 'es-strong es-halo', x: px(i === 0 ? -CHARGE_X : CHARGE_X), y: CY + 32, 'text-anchor': 'middle' }),
  }));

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

  svg.append(
    grid,
    sumGuide1, sumGuide2,
    ...charges.flatMap((c) => [c.body, c.sign, c.name]),
    arrow1, arrow2, arrowTotal, label1, label2, labelTotal,
    probe, probeLabel,
    legend,
  );

  // Both are set by the first update() call, before any draw or readout runs.
  let values!: FieldValues;
  let calc!: FieldCalc;

  function drawGrid(): void {
    const sources = chargesOf(values);
    for (const { x, y, arrow } of gridArrows) {
      const nearCharge = sources.some((c) => c.q !== 0 && Math.hypot(x - c.x, y - c.y) < GRID_CLEARANCE);
      // Keep the charge captions (just below each charge) readable: no grid arrow under them.
      const underCaption = Math.abs(y - CAPTION_Y_M) < 0.2 && Math.min(Math.abs(x + CHARGE_X), Math.abs(x - CHARGE_X)) < 0.8;
      const field = nearCharge || underCaption ? null : fieldAt(sources, x, y);
      if (!field || field.magnitude === 0) {
        arrow.setAttribute('points', '');
        continue;
      }
      // Field y points up in the physics frame, but screen y points down.
      const ux = field.x / field.magnitude;
      const uy = -field.y / field.magnitude;
      const half = GRID_ARROW_PX / 2;
      arrow.setAttribute('points', arrowPoints(px(x) - ux * half, py(y) - uy * half, px(x) + ux * half, py(y) + uy * half, 2));
      const level = (Math.log10(field.magnitude) - OPACITY_LOW) / (OPACITY_HIGH - OPACITY_LOW);
      arrow.setAttribute('fill-opacity', (0.2 + 0.8 * Math.min(1, Math.max(0, level))).toFixed(2));
    }
  }

  function drawProbe(): void {
    probe.setAttribute('cx', String(px(values.x)));
    probe.setAttribute('cy', String(py(values.y)));
    probeLabel.setAttribute('x', String(px(values.x) - 8));
    probeLabel.setAttribute('y', String(py(values.y) - 7));

    const live = calc.coincident ? null : calc;
    const vectors: FieldVector[] = live ? [live.parts[0], live.parts[1], { x: live.ex, y: live.ey, magnitude: live.magnitude }] : [];
    const longest = Math.max(0, ...vectors.map((v) => v.magnitude));
    const targets: [SVGPolygonElement, SVGTextElement, FieldVector | undefined][] = [
      [arrow1, label1, vectors[0]],
      [arrow2, label2, vectors[1]],
      [arrowTotal, labelTotal, vectors[2]],
    ];
    const tips: ([number, number] | null)[] = [];
    for (const [arrow, label, vector] of targets) {
      if (!vector || longest === 0 || vector.magnitude === 0) {
        arrow.setAttribute('points', '');
        label.style.display = 'none';
        tips.push(null);
        continue;
      }
      const scale = MAX_ARROW_PX / longest;
      const tipX = px(values.x) + vector.x * scale;
      const tipY = py(values.y) - vector.y * scale;
      arrow.setAttribute('points', arrowPoints(px(values.x), py(values.y), tipX, tipY, 4));
      const length = Math.hypot(tipX - px(values.x), tipY - py(values.y));
      label.style.display = length < 14 ? 'none' : '';
      label.setAttribute('x', String(Math.min(392, Math.max(8, tipX + (vector.x >= 0 ? 8 : -8)))));
      label.setAttribute('y', String(Math.min(278, Math.max(14, tipY + (vector.y >= 0 ? -6 : 14)))));
      tips.push([tipX, tipY]);
    }
    const showGuides = tips.every(Boolean);
    const [tip1, tip2, tipSum] = tips;
    const guides: [SVGLineElement, [number, number] | null][] = [[sumGuide1, tip1], [sumGuide2, tip2]];
    for (const [line, from] of guides) {
      line.style.display = showGuides ? '' : 'none';
      if (!showGuides || !from || !tipSum) continue; // the tips are all set when showGuides is true
      line.setAttribute('x1', String(from[0]));
      line.setAttribute('y1', String(from[1]));
      line.setAttribute('x2', String(tipSum[0]));
      line.setAttribute('y2', String(tipSum[1]));
    }
  }

  function drawCharges(): void {
    [values.q1, values.q2].forEach((q, i) => {
      const { body, sign, name } = charges[i];
      body.setAttribute('fill', chargeColor(q));
      sign.textContent = chargeSign(q);
      name.textContent = `q${i === 0 ? '₁' : '₂'} = ${chargeText(q, 'µC')}`;
      // Put the caption above the charge when the probe P would land on it.
      const chargeX = i === 0 ? -CHARGE_X : CHARGE_X;
      const probeOnCaption = Math.abs(values.y - CAPTION_Y_M) < 0.3 && Math.abs(values.x - chargeX) < 0.9;
      name.setAttribute('y', String(CY + (probeOnCaption ? -22 : 32)));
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
      drawCharges();
      drawGrid();
      drawProbe();
      return readout();
    },
    tick(): Readout {
      return readout();
    },
    reset(): void {},
    destroy(): void {
      root.remove();
    },
  };
}
