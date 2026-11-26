// Menengah level: gravitational force between two bodies, with a force-versus-distance graph.
// Static scene (no animation): it only redraws when a slider changes.
import { G } from '../../../core/physics/constants.js';
import { gravitationalForce } from '../../../core/physics/gravity.js';
import { formatFixed, formatSci } from '../../../core/format.js';

const SVG_NS = 'http://www.w3.org/2000/svg';

// Slider units. Keep in sync with the manifest sliders (m1, m2 in 1e24 kg, r in 1e8 m, r from 1 to 10).
const MASS_UNIT = 1e24;
const DIST_UNIT = 1e8;
const R_MIN = 1;
const R_MAX = 10;

// Drawing geometry (viewBox 0 0 400 300).
const CENTER_X = 200;
const BODY_Y = 100;
const SEP_MIN = 80;
const SEP_MAX = 300;
const ARROW_LENGTH = 36;
const HEAD_LENGTH = 14;
const GRAPH = { x0: 96, x1: 380, yTop: 190, yBottom: 268 };

const STYLE = `
.fp-text { fill: var(--c-stage-text); font: 12px var(--font-body); }
.fp-muted { fill: var(--c-stage-muted); font: 10px var(--font-body); }
.fp-body-a { fill: var(--c-body-a); }
.fp-body-b { fill: var(--c-body-b); }
.fp-arrow { fill: var(--c-force); }
.fp-axis { stroke: var(--c-stage-muted); stroke-width: 1; fill: none; }
.fp-dim { stroke: var(--c-stage-muted); stroke-width: 1; stroke-dasharray: 3 3; }
.fp-curve { stroke: var(--c-trail); stroke-width: 2; fill: none; }
.fp-marker { fill: var(--c-force); }
`;

const FORCE_MIN = gravitationalForce(1 * MASS_UNIT, 1 * MASS_UNIT, R_MAX * DIST_UNIT);
const FORCE_MAX = gravitationalForce(100 * MASS_UNIT, 100 * MASS_UNIT, R_MIN * DIST_UNIT);

function svgEl(tag, attrs = {}, text) {
  const el = document.createElementNS(SVG_NS, tag);
  for (const [key, value] of Object.entries(attrs)) el.setAttribute(key, String(value));
  if (text !== undefined) el.textContent = text;
  return el;
}

/** Pure physics for this scene. m1, m2 in 1e24 kg and r in 1e8 m (slider units); force in N. */
export function computeForcePair({ m1, m2, r }) {
  return { force: gravitationalForce(m1 * MASS_UNIT, m2 * MASS_UNIT, r * DIST_UNIT) };
}

/** Arrow thickness in drawing units, on a log scale because the force spans six orders of magnitude. */
function arrowThickness(force) {
  const t = (Math.log10(force) - Math.log10(FORCE_MIN)) / (Math.log10(FORCE_MAX) - Math.log10(FORCE_MIN));
  return 2 + 10 * Math.min(1, Math.max(0, t));
}

/** Polygon points for a horizontal arrow from x0 to x1 (tip) at height y. */
function arrowPoints(x0, x1, y, thickness) {
  const dir = Math.sign(x1 - x0);
  const body = thickness / 2;
  const head = body + 5;
  const neck = x1 - dir * HEAD_LENGTH;
  return [
    [x0, y - body], [neck, y - body], [neck, y - head], [x1, y],
    [neck, y + head], [neck, y + body], [x0, y + body],
  ].map((p) => p.join(',')).join(' ');
}

function planetRadius(mass) {
  return 12 + 18 * Math.cbrt(mass / 100);
}

export function createScene(host) {
  const root = document.createElement('div');
  root.style.cssText = 'width:100%;height:100%;';
  const style = document.createElement('style');
  style.textContent = STYLE;

  const svg = svgEl('svg', {
    viewBox: '0 0 400 300',
    preserveAspectRatio: 'xMidYMid meet',
    role: 'img',
    'aria-label': 'Dua benda saling menarik, dengan grafik gaya terhadap jarak',
  });
  svg.style.cssText = 'width:100%;height:100%;display:block;';

  const bodyA = svgEl('circle', { class: 'fp-body-a', cy: BODY_Y });
  const bodyB = svgEl('circle', { class: 'fp-body-b', cy: BODY_Y });
  const arrowA = svgEl('polygon', { class: 'fp-arrow' });
  const arrowB = svgEl('polygon', { class: 'fp-arrow' });
  const labelA = svgEl('text', { class: 'fp-text', 'text-anchor': 'middle' }, 'F');
  const labelB = svgEl('text', { class: 'fp-text', 'text-anchor': 'middle' }, 'F');
  const dimLine = svgEl('line', { class: 'fp-dim', y1: 140, y2: 140 });
  const dimLabel = svgEl('text', { class: 'fp-text', y: 156, 'text-anchor': 'middle' });

  const curve = svgEl('polyline', { class: 'fp-curve' });
  const points = [];
  for (let r = R_MIN; r <= R_MAX + 1e-9; r += 0.1) {
    const x = GRAPH.x0 + ((r - R_MIN) / (R_MAX - R_MIN)) * (GRAPH.x1 - GRAPH.x0);
    const y = GRAPH.yBottom - (1 / (r * r)) * (GRAPH.yBottom - GRAPH.yTop);
    points.push(`${x.toFixed(1)},${y.toFixed(1)}`);
  }
  curve.setAttribute('points', points.join(' '));

  const marker = svgEl('circle', { class: 'fp-marker', r: 5 });
  const topLabel = svgEl('text', { class: 'fp-muted', x: GRAPH.x0 - 6, y: GRAPH.yTop + 4, 'text-anchor': 'end' });

  svg.append(
    bodyA, bodyB, arrowA, arrowB, labelA, labelB, dimLine, dimLabel,
    svgEl('text', { class: 'fp-muted', x: GRAPH.x0, y: GRAPH.yTop - 10 }, 'Gaya F terhadap jarak r (pada massa saat ini)'),
    svgEl('path', { class: 'fp-axis', d: `M${GRAPH.x0},${GRAPH.yTop - 4} V${GRAPH.yBottom} H${GRAPH.x1}` }),
    svgEl('text', { class: 'fp-muted', x: GRAPH.x0 - 6, y: GRAPH.yBottom + 4, 'text-anchor': 'end' }, '0 N'),
    topLabel,
    svgEl('text', { class: 'fp-muted', x: GRAPH.x0, y: GRAPH.yBottom + 14, 'text-anchor': 'middle' }, '1'),
    svgEl('text', { class: 'fp-muted', x: GRAPH.x1, y: GRAPH.yBottom + 14, 'text-anchor': 'middle' }, '10'),
    svgEl('text', { class: 'fp-muted', x: (GRAPH.x0 + GRAPH.x1) / 2, y: GRAPH.yBottom + 14, 'text-anchor': 'middle' }, 'r (× 10⁸ m)'),
    curve,
    marker,
  );
  root.append(style, svg);
  host.append(root);

  let values = null;
  let force = 0;

  function readout() {
    const kg = (m) => formatSci(m * MASS_UNIT, 1);
    return {
      formulaHtml:
        'F = G · m₁ · m₂ / r²<br>' +
        `F = ${formatSci(G, 2)} · ${kg(values.m1)} · ${kg(values.m2)} / (${formatSci(values.r * DIST_UNIT, 1)})² = ` +
        `<b>${formatSci(force, 2)}</b> N`,
      items: [
        { label: 'Gaya gravitasi (F)', value: formatSci(force, 2), unit: 'N' },
        { label: 'Massa 1 (m₁)', value: kg(values.m1), unit: 'kg' },
        { label: 'Massa 2 (m₂)', value: kg(values.m2), unit: 'kg' },
        { label: 'Jarak (r)', value: formatSci(values.r * DIST_UNIT, 1), unit: 'm' },
      ],
      note: 'Kedua benda saling menarik dengan gaya yang sama besar (hukum ketiga Newton). Tebal panah memakai skala logaritmik.',
      done: true,
    };
  }

  function draw() {
    const sep = SEP_MIN + ((values.r - R_MIN) / (R_MAX - R_MIN)) * (SEP_MAX - SEP_MIN);
    const xa = CENTER_X - sep / 2;
    const xb = CENTER_X + sep / 2;
    const ra = planetRadius(values.m1);
    const rb = planetRadius(values.m2);
    bodyA.setAttribute('cx', xa);
    bodyA.setAttribute('r', ra);
    bodyB.setAttribute('cx', xb);
    bodyB.setAttribute('r', rb);

    const thickness = arrowThickness(force);
    const ay = BODY_Y - Math.max(ra, rb) - 18;
    arrowA.setAttribute('points', arrowPoints(xa, xa + ARROW_LENGTH, ay, thickness));
    arrowB.setAttribute('points', arrowPoints(xb, xb - ARROW_LENGTH, ay, thickness));
    labelA.setAttribute('x', xa + ARROW_LENGTH / 2);
    labelA.setAttribute('y', ay - 16);
    labelB.setAttribute('x', xb - ARROW_LENGTH / 2);
    labelB.setAttribute('y', ay - 16);

    dimLine.setAttribute('x1', xa);
    dimLine.setAttribute('x2', xb);
    dimLabel.setAttribute('x', CENTER_X);
    dimLabel.textContent = `r = ${formatFixed(values.r, 1)} × 10⁸ m`;

    const forceAtMin = computeForcePair({ m1: values.m1, m2: values.m2, r: R_MIN }).force;
    topLabel.textContent = formatSci(forceAtMin, 1);
    marker.setAttribute('cx', GRAPH.x0 + ((values.r - R_MIN) / (R_MAX - R_MIN)) * (GRAPH.x1 - GRAPH.x0));
    marker.setAttribute('cy', GRAPH.yBottom - (1 / (values.r * values.r)) * (GRAPH.yBottom - GRAPH.yTop));
  }

  return {
    update(next) {
      values = next;
      force = computeForcePair(values).force;
      draw();
      return readout();
    },
    tick() {
      return readout();
    },
    reset() {},
    destroy() {
      root.remove();
    },
  };
}
