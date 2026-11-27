// Dasar level: Coulomb force between two point charges, F = k q1 q2 / r^2, with a force-versus-distance graph.
// Static scene: it only redraws when a slider changes.
import { COULOMB_CONSTANT } from '../../../core/physics/constants';
import { coulombForce, coulombKind } from '../../../core/physics/electric';
import { formatFixed, formatNumber, formatSci } from '../../../core/format';
import { arrowPoints, svgEl } from '../../../core/svg';
import type { Readout, Scene } from '../../../core/types';
import { COLORS, chargeColor, chargeSign, chargeText, mountSvg } from './view';

// Slider units. Keep in sync with the manifest sliders (q in micro-coulomb from -10 to 10, r in m from 0.1 to 1).
const MICRO = 1e-6;
const R_MIN = 0.1;
const R_MAX = 1;
const Q_MAX = 10;

// Drawing geometry (viewBox 0 0 400 300).
const CENTER_X = 200;
const BODY_Y = 100;
const SEP_MIN = 90;
const SEP_MAX = 240;
const ARROW_LENGTH = 34;
const GRAPH = { x0: 96, x1: 380, yTop: 204, yBottom: 270 };

// Weakest and strongest nonzero force the sliders allow (|q| = 1 and 10 micro-coulomb, r = 1 and 0.1 m).
const FORCE_MIN = Math.abs(coulombForce(1 * MICRO, 1 * MICRO, R_MAX));
const FORCE_MAX = Math.abs(coulombForce(Q_MAX * MICRO, Q_MAX * MICRO, R_MIN));

type CoulombKind = 'tolak' | 'tarik' | 'nol';

/** Slider values of this level (keys are the slider ids in the manifest). */
export interface CoulombValues {
  q1: number;
  q2: number;
  r: number;
}

export interface CoulombCalc {
  force: number;
  magnitude: number;
  kind: CoulombKind;
}

const KIND_TEXT: Record<CoulombKind, string> = { tolak: 'Saling menolak', tarik: 'Saling menarik', nol: 'Tidak ada gaya' };

/** Pure physics for this scene. q1, q2 in micro-coulomb (slider units), r in m. */
export function computeCoulomb({ q1, q2, r }: CoulombValues): CoulombCalc {
  const force = coulombForce(q1 * MICRO, q2 * MICRO, r); // signed: positive repels
  return { force, magnitude: Math.abs(force), kind: coulombKind(q1, q2) };
}

/** Arrow thickness in drawing units, on a log scale because the force spans four orders of magnitude. */
function arrowThickness(magnitude: number): number {
  const t = (Math.log10(magnitude) - Math.log10(FORCE_MIN)) / (Math.log10(FORCE_MAX) - Math.log10(FORCE_MIN));
  return 2 + 10 * Math.min(1, Math.max(0, t));
}

const chargeRadius = (q: number): number => 12 + 0.6 * Math.abs(q);

/** Force in newtons for display: plain decimals for everyday sizes, scientific notation for the very small ones. */
function formatForce(value: number): string {
  if (value === 0) return '0';
  if (value >= 100) return formatNumber(value, 0);
  if (value >= 10) return formatNumber(value, 1);
  if (value >= 1) return formatNumber(value, 2);
  if (value >= 0.1) return formatNumber(value, 3);
  if (value >= 0.01) return formatNumber(value, 4);
  return formatSci(value, 2);
}

export function createScene(host: HTMLElement): Scene<CoulombValues> {
  const { root, svg } = mountSvg(host, 'Dua muatan titik saling menarik atau menolak, dengan grafik gaya terhadap jarak');

  const bodyA = svgEl('circle', { cy: BODY_Y });
  const bodyB = svgEl('circle', { cy: BODY_Y });
  const signA = svgEl('text', { class: 'es-sign', 'text-anchor': 'middle', y: BODY_Y + 6 });
  const signB = svgEl('text', { class: 'es-sign', 'text-anchor': 'middle', y: BODY_Y + 6 });
  const nameA = svgEl('text', { class: 'es-strong', 'text-anchor': 'middle', y: BODY_Y + 40 });
  const nameB = svgEl('text', { class: 'es-strong', 'text-anchor': 'middle', y: BODY_Y + 40 });
  const arrowA = svgEl('polygon', { fill: COLORS.total });
  const arrowB = svgEl('polygon', { fill: COLORS.total });
  const labelA = svgEl('text', { class: 'es-strong', 'text-anchor': 'middle' }, 'F');
  const labelB = svgEl('text', { class: 'es-strong', 'text-anchor': 'middle' }, 'F');
  const kindLabel = svgEl('text', { class: 'es-strong', x: 200, y: 22, 'text-anchor': 'middle' });
  const dimLine = svgEl('line', { class: 'es-dim', y1: 156, y2: 156 });
  const dimLabel = svgEl('text', { class: 'es-text', y: 172, 'text-anchor': 'middle' });

  // The curve shape is F proportional to 1 / r^2, normalised to its value at r = 0.1 m.
  const curve = svgEl('polyline', { fill: 'none', stroke: 'var(--c-trail)', 'stroke-width': 2 });
  const curvePoints: string[] = [];
  for (let r = R_MIN; r <= R_MAX + 1e-9; r += 0.01) {
    const x = GRAPH.x0 + ((r - R_MIN) / (R_MAX - R_MIN)) * (GRAPH.x1 - GRAPH.x0);
    const y = GRAPH.yBottom - ((R_MIN * R_MIN) / (r * r)) * (GRAPH.yBottom - GRAPH.yTop);
    curvePoints.push(`${x.toFixed(1)},${y.toFixed(1)}`);
  }
  curve.setAttribute('points', curvePoints.join(' '));

  const marker = svgEl('circle', { r: 5, fill: COLORS.total });
  const topLabel = svgEl('text', { class: 'es-muted', x: GRAPH.x0 - 6, y: GRAPH.yTop + 4, 'text-anchor': 'end' });

  svg.append(
    svgEl('text', { class: 'es-muted', x: 10, y: 18 }, 'Dua muatan titik'),
    kindLabel,
    bodyA, bodyB, signA, signB, nameA, nameB,
    arrowA, arrowB, labelA, labelB,
    dimLine, dimLabel,
    svgEl('text', { class: 'es-muted', x: GRAPH.x0, y: GRAPH.yTop - 12 }, 'Besar gaya F terhadap jarak r (pada muatan saat ini)'),
    svgEl('path', { class: 'es-axis', d: `M${GRAPH.x0},${GRAPH.yTop - 4} V${GRAPH.yBottom} H${GRAPH.x1}` }),
    svgEl('text', { class: 'es-muted', x: GRAPH.x0 - 6, y: GRAPH.yBottom + 4, 'text-anchor': 'end' }, '0 N'),
    topLabel,
    svgEl('text', { class: 'es-muted', x: GRAPH.x0, y: GRAPH.yBottom + 14, 'text-anchor': 'middle' }, '0,1'),
    svgEl('text', { class: 'es-muted', x: GRAPH.x1, y: GRAPH.yBottom + 14, 'text-anchor': 'middle' }, '1,0'),
    svgEl('text', { class: 'es-muted', x: (GRAPH.x0 + GRAPH.x1) / 2, y: GRAPH.yBottom + 14, 'text-anchor': 'middle' }, 'r (m)'),
    curve,
    marker,
  );

  // Both are set by the first update() call, before any draw or readout runs.
  let values!: CoulombValues;
  let calc!: CoulombCalc;

  const xOfR = (r: number): number => GRAPH.x0 + ((r - R_MIN) / (R_MAX - R_MIN)) * (GRAPH.x1 - GRAPH.x0);

  function draw(): void {
    const sep = SEP_MIN + ((values.r - R_MIN) / (R_MAX - R_MIN)) * (SEP_MAX - SEP_MIN);
    const xa = CENTER_X - sep / 2;
    const xb = CENTER_X + sep / 2;
    const bodies: [SVGCircleElement, SVGTextElement, SVGTextElement, number, number, string][] = [
      [bodyA, signA, nameA, xa, values.q1, 'q₁'],
      [bodyB, signB, nameB, xb, values.q2, 'q₂'],
    ];
    for (const [body, sign, name, x, q, label] of bodies) {
      body.setAttribute('cx', String(x));
      body.setAttribute('r', String(chargeRadius(q)));
      body.setAttribute('fill', chargeColor(q));
      sign.setAttribute('x', String(x));
      sign.textContent = chargeSign(q);
      name.setAttribute('x', String(x));
      name.textContent = `${label} = ${chargeText(q, 'µC')}`;
    }

    kindLabel.textContent = KIND_TEXT[calc.kind];
    const ay = BODY_Y - Math.max(chargeRadius(values.q1), chargeRadius(values.q2)) - 18;
    if (calc.kind === 'nol') {
      arrowA.setAttribute('points', '');
      arrowB.setAttribute('points', '');
      labelA.textContent = '';
      labelB.textContent = '';
    } else {
      // Repulsion: each charge is pushed away from the other. Attraction: each is pulled toward the other.
      const dirA = calc.kind === 'tolak' ? -1 : 1; // direction of the force on the left charge (-1 = left); the right one gets the opposite
      const thickness = arrowThickness(calc.magnitude);
      arrowA.setAttribute('points', arrowPoints(xa, ay, xa + dirA * ARROW_LENGTH, ay, thickness));
      arrowB.setAttribute('points', arrowPoints(xb, ay, xb - dirA * ARROW_LENGTH, ay, thickness));
      labelA.textContent = 'F';
      labelB.textContent = 'F';
      labelA.setAttribute('x', String(xa + (dirA * ARROW_LENGTH) / 2));
      labelB.setAttribute('x', String(xb - (dirA * ARROW_LENGTH) / 2));
      labelA.setAttribute('y', String(ay - 14));
      labelB.setAttribute('y', String(ay - 14));
    }

    dimLine.setAttribute('x1', String(xa));
    dimLine.setAttribute('x2', String(xb));
    dimLabel.setAttribute('x', String(CENTER_X));
    dimLabel.textContent = `r = ${formatFixed(values.r, 2)} m`;

    const atMin = computeCoulomb({ q1: values.q1, q2: values.q2, r: R_MIN }).magnitude;
    topLabel.textContent = `${formatForce(atMin)} N`;
    marker.setAttribute('cx', String(xOfR(values.r)));
    marker.setAttribute('cy', String(GRAPH.yBottom - ((R_MIN * R_MIN) / (values.r * values.r)) * (GRAPH.yBottom - GRAPH.yTop)));
    // With a zero charge there is no force, so the curve and marker (which show the 1 / r^2 shape) are hidden.
    curve.style.display = calc.kind === 'nol' ? 'none' : '';
    marker.style.display = calc.kind === 'nol' ? 'none' : '';
  }

  function readout(): Readout {
    const coulombs = (q: number): string => formatSci(Math.abs(q) * MICRO, 1);
    const note = {
      tolak: 'Muatan sejenis saling menolak: tiap muatan didorong menjauhi yang lain. Kedua gaya sama besar dan berlawanan arah (hukum ketiga Newton).',
      tarik: 'Muatan berlawanan tanda saling menarik: tiap muatan ditarik mendekati yang lain. Kedua gaya sama besar dan berlawanan arah (hukum ketiga Newton).',
      nol: 'Muatan yang bernilai nol tidak mengalami gaya listrik. Atur kedua muatan menjadi tidak nol untuk melihat gaya.',
    }[calc.kind];
    return {
      formulaHtml:
        'F = k · |q<sub>1</sub>| · |q<sub>2</sub>| / r²<br>' +
        `F = ${formatSci(COULOMB_CONSTANT, 2)} · ${coulombs(values.q1)} · ${coulombs(values.q2)} / (${formatFixed(values.r, 2)})² = <b>${formatForce(calc.magnitude)}</b> N`,
      items: [
        { label: 'Besar gaya (F)', value: formatForce(calc.magnitude), unit: 'N' },
        { label: 'Jenis gaya', value: { tolak: 'tolak-menolak', tarik: 'tarik-menarik', nol: 'tidak ada' }[calc.kind], unit: '' },
        { label: 'Muatan 1 (q₁)', value: formatNumber(values.q1, 0), unit: 'µC' },
        { label: 'Muatan 2 (q₂)', value: formatNumber(values.q2, 0), unit: 'µC' },
        { label: 'Jarak (r)', value: formatFixed(values.r, 2), unit: 'm' },
      ],
      note: calc.kind === 'nol' ? note : `${note} Tebal panah memakai skala logaritmik.`,
      done: true,
    };
  }

  return {
    update(next: CoulombValues): Readout {
      values = next;
      calc = computeCoulomb(values);
      draw();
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
