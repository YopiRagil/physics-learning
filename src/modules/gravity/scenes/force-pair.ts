// Menengah level: gravitational force between two bodies, drawn as 3D balls, with a flat force-versus-distance graph.
// Static scene (no animation): it only redraws when a slider changes.
import { G } from '../../../core/physics/constants';
import { gravitationalForce } from '../../../core/physics/gravity';
import { formatFixed, formatSci } from '../../../core/format';
import { createPicture3d } from '../../../core/picture3d';
import { mountSvgRoot, svgEl } from '../../../core/svg';
import type { Readout, Scene } from '../../../core/types';
import type { Camera } from '../../../core/view3d';
import { litBall } from '../../../core/globe3d';

// Slider units. Keep in sync with the manifest sliders (m1, m2 in 1e24 kg, r in 1e8 m, r from 1 to 10).
const MASS_UNIT = 1e24;
const DIST_UNIT = 1e8;
const R_MIN = 1;
const R_MAX = 10;

// Drawing geometry (viewBox 0 0 400 300).
const SEP_MIN = 80;
const SEP_MAX = 300;
const ARROW_LENGTH = 36;
const GRAPH = { x0: 96, x1: 380, yTop: 190, yBottom: 268 };

const STYLE = `
.fp-text { fill: var(--c-stage-text); font: 12px var(--font-body); }
.fp-muted { fill: var(--c-stage-muted); font: 10px var(--font-body); }
.fp-axis { stroke: var(--c-stage-muted); stroke-width: 1; fill: none; }
.fp-curve { stroke: var(--c-trail); stroke-width: 2; fill: none; }
.fp-marker { fill: var(--c-force); }
.fp-halo { paint-order: stroke; stroke: var(--c-stage); stroke-width: 3px; stroke-linejoin: round; }
`;

const FORCE_MIN = gravitationalForce(1 * MASS_UNIT, 1 * MASS_UNIT, R_MAX * DIST_UNIT);
const FORCE_MAX = gravitationalForce(100 * MASS_UNIT, 100 * MASS_UNIT, R_MIN * DIST_UNIT);

/** Slider values of this level (ids from the manifest): m1, m2 in 1e24 kg and r in 1e8 m. */
export interface ForcePairValues {
  m1: number;
  m2: number;
  r: number;
}

/** Pure physics for this scene. m1, m2 in 1e24 kg and r in 1e8 m (slider units); force in N. */
export function computeForcePair({ m1, m2, r }: ForcePairValues): { force: number } {
  return { force: gravitationalForce(m1 * MASS_UNIT, m2 * MASS_UNIT, r * DIST_UNIT) };
}

/** Arrow thickness in drawing units, on a log scale because the force spans six orders of magnitude. */
function arrowThickness(force: number): number {
  const t = (Math.log10(force) - Math.log10(FORCE_MIN)) / (Math.log10(FORCE_MAX) - Math.log10(FORCE_MIN));
  return 2 + 10 * Math.min(1, Math.max(0, t));
}

function planetRadius(mass: number): number {
  return 12 + 18 * Math.cbrt(mass / 100);
}

export function createScene(host: HTMLElement): Scene<ForcePairValues> {
  const { root, svg } = mountSvgRoot(host, 'Dua benda saling menarik, dengan grafik gaya terhadap jarak', STYLE);

  // the world origin is halfway between the centres of the two bodies
  const camera: Camera = { cx: 200, cy: 98, scale: 1, yaw: 0, pitch: 0.2 };
  const picture = createPicture3d(svg, camera, (view) => {
    const half = (SEP_MIN + ((values.r - R_MIN) / (R_MAX - R_MIN)) * (SEP_MAX - SEP_MIN)) / 2;
    const ra = planetRadius(values.m1);
    const rb = planetRadius(values.m2);
    litBall(view, camera, [-half, 0, 0], ra, 'lamp', '#3b82f6');
    litBall(view, camera, [half, 0, 0], rb, 'lamp', '#f97316');
    const height = Math.max(ra, rb) + 14;
    for (const side of [-1, 1]) {
      view.arrow([side * half, height, 0], [side * (half - ARROW_LENGTH), height, 0], '#facc15', arrowThickness(force), { bias: 100 });
      view.label([side * (half - ARROW_LENGTH / 2), height, 0], 'fp-text', 'F', { dy: -13 });
    }
    // distance between the centres, marked below the bodies
    for (const side of [-1, 1]) view.line([[side * half, 0, 0], [side * half, -44, 0]], '#94a3b8', 1, { dash: '2 3', bias: -100 });
    view.line([[-half, -40, 0], [half, -40, 0]], '#94a3b8', 1.2, { dash: '3 3', bias: 100 });
    view.label([0, -40, 0], 'fp-text', `r = ${formatFixed(values.r, 1)} × 10⁸ m`, { dy: 15 });
  }, 'fp-halo', { yaw: 0.5, pitch: [0.1, 0.4] });

  const curve = svgEl('polyline', { class: 'fp-curve' });
  const points: string[] = [];
  for (let r = R_MIN; r <= R_MAX + 1e-9; r += 0.1) {
    const x = GRAPH.x0 + ((r - R_MIN) / (R_MAX - R_MIN)) * (GRAPH.x1 - GRAPH.x0);
    const y = GRAPH.yBottom - (1 / (r * r)) * (GRAPH.yBottom - GRAPH.yTop);
    points.push(`${x.toFixed(1)},${y.toFixed(1)}`);
  }
  curve.setAttribute('points', points.join(' '));

  const marker = svgEl('circle', { class: 'fp-marker', r: 5 });
  const topLabel = svgEl('text', { class: 'fp-muted', x: GRAPH.x0 - 6, y: GRAPH.yTop + 4, 'text-anchor': 'end' });

  svg.append(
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

  let values!: ForcePairValues; // assigned by the first update()
  let force = 0;

  function readout(): Readout {
    const kg = (m: number) => formatSci(m * MASS_UNIT, 1);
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
    picture.redraw();
    const forceAtMin = computeForcePair({ m1: values.m1, m2: values.m2, r: R_MIN }).force;
    topLabel.textContent = formatSci(forceAtMin, 1);
    marker.setAttribute('cx', String(GRAPH.x0 + ((values.r - R_MIN) / (R_MAX - R_MIN)) * (GRAPH.x1 - GRAPH.x0)));
    marker.setAttribute('cy', String(GRAPH.yBottom - (1 / (values.r * values.r)) * (GRAPH.yBottom - GRAPH.yTop)));
  }

  return {
    update(next: ForcePairValues): Readout {
      values = next;
      force = computeForcePair(values).force;
      draw();
      return readout();
    },
    tick(): Readout {
      return readout();
    },
    reset() {
      picture.resetView();
      if (values) draw();
    },
    destroy() {
      root.remove();
    },
  };
}
