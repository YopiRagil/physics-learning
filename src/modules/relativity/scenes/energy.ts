// Lanjut level: energy and momentum of a free particle (electron, muon or proton) at speed beta c. Static scene (redraws when a
// slider changes). Energies are drawn in units of the rest energy mc^2 (E = gamma, Ek = gamma - 1, classical 1/2 beta^2) so that
// every setting fits; the readout gives MeV. The right triangle with legs pc and mc^2 and hypotenuse E shows
// E^2 = (pc)^2 + (mc^2)^2; bars and triangle are solid. The flat graph compares Ek / mc^2 with the classical 1/2 beta^2 (core/physics/relativity.ts).
import { formatFixed, formatNumber, formatSci } from '../../../core/format';
import { PARTICLES, dynamics, gamma, toElectronvolts } from '../../../core/physics/relativity';
import { SPEED_OF_LIGHT } from '../../../core/physics/constants';
import { createPicture3d } from '../../../core/picture3d';
import { svgEl } from '../../../core/svg';
import type { Readout, Scene } from '../../../core/types';
import { COLORS, mountSvg } from './view';

// World origin of the solids: (200, 150) on the stage.
const BAR_X = -180;
const UNIT = 48; // px per mc^2 in the bars (7.5 mc^2 span the stage; gamma at beta = 0.99 is 7.09)
const ROW_ONE_Y = 112;
const ROW_TWO_Y = 88;
const BAR_HEIGHT = 10;
const BAR_DEPTH = 18;
const AXIS_Y = 77;
const TRIANGLE = { x0: -128, yBase: -96, rightLimit: -10, maxLeg: 88, depth: 26 };
const GRAPH = { x: 232, y: 148, width: 154, height: 100, yMax: 7 };
const BETA_MAX = 0.99;
const SAMPLES = 100;

interface EnergyValues {
  particle: string;
  beta: number;
}

interface EnergyCalc {
  name: string;
  mass: number;
  gamma: number;
  speed: number;
  /** All energies in MeV (momentum as pc in MeV). */
  restMeV: number;
  totalMeV: number;
  kineticMeV: number;
  classicalMeV: number;
  momentumMeV: number;
  /** Energies in units of mc^2. */
  totalUnits: number;
  kineticUnits: number;
  classicalUnits: number;
  momentumUnits: number;
}

function computeEnergy({ particle, beta }: EnergyValues): EnergyCalc {
  const { name, mass } = PARTICLES[particle];
  const d = dynamics(mass, beta);
  const toMeV = (joules: number): number => toElectronvolts(joules) / 1e6;
  return {
    name,
    mass,
    gamma: d.gamma,
    speed: d.speed,
    restMeV: toMeV(d.restEnergy),
    totalMeV: toMeV(d.totalEnergy),
    kineticMeV: toMeV(d.kinetic),
    classicalMeV: toMeV(d.classicalKinetic),
    momentumMeV: toMeV(d.momentum * SPEED_OF_LIGHT),
    totalUnits: d.totalEnergy / d.restEnergy,
    kineticUnits: d.kinetic / d.restEnergy,
    classicalUnits: d.classicalKinetic / d.restEnergy,
    momentumUnits: (d.momentum * SPEED_OF_LIGHT) / d.restEnergy,
  };
}

/** A value with about `digits` significant digits (scientific notation for very small or very large values). */
function formatSig(value: number, digits = 4): string {
  if (value === 0) return '0';
  const magnitude = Math.floor(Math.log10(Math.abs(value)));
  if (magnitude < -3 || magnitude >= 7) return formatSci(value, digits - 1);
  return formatNumber(value, Math.max(0, digits - 1 - magnitude));
}

export function createScene(host: HTMLElement): Scene<EnergyValues> {
  const { root, svg } = mountSvg(host, 'Energi diam, energi kinetik dan energi total sebuah partikel dalam satuan mc kuadrat, segitiga energi dan grafik energi kinetik terhadap laju');

  // Energy bars (units of mc^2) with a ruler.
  const title = svgEl('text', { class: 'rl-strong', x: 20, y: 14 });
  // Graph of Ek / mc^2 against beta.
  const px = (b: number): number => GRAPH.x + b * GRAPH.width;
  const py = (units: number): number => GRAPH.y + GRAPH.height - (units / GRAPH.yMax) * GRAPH.height;
  const graph = svgEl('g');
  for (const v of [0, 2, 4, 6]) {
    graph.append(
      svgEl('line', { class: 'rl-axis', x1: GRAPH.x, y1: py(v), x2: GRAPH.x + GRAPH.width, y2: py(v), 'stroke-opacity': v === 0 ? 1 : 0.25 }),
      svgEl('text', { class: 'rl-muted', x: GRAPH.x - 4, y: py(v) + 3.5, 'text-anchor': 'end' }, String(v)),
    );
  }
  graph.append(
    svgEl('line', { class: 'rl-axis', x1: GRAPH.x, y1: GRAPH.y, x2: GRAPH.x, y2: py(0) }),
    svgEl('line', { class: 'rl-guide', x1: px(1), y1: GRAPH.y, x2: px(1), y2: py(0) }),
    svgEl('text', { class: 'rl-muted', x: GRAPH.x, y: py(0) + 12, 'text-anchor': 'middle' }, '0'),
    svgEl('text', { class: 'rl-muted', x: px(0.5), y: py(0) + 12, 'text-anchor': 'middle' }, '0,5'),
    svgEl('text', { class: 'rl-muted', x: px(1), y: py(0) + 12, 'text-anchor': 'middle' }, '1'),
    svgEl('text', { class: 'rl-muted', x: px(0.5), y: py(0) + 23, 'text-anchor': 'middle' }, 'β = v / c'),
  );
  const relativisticPoints: string[] = [];
  const classicalPoints: string[] = [];
  for (let i = 0; i < SAMPLES; i += 1) {
    const b = (BETA_MAX * i) / (SAMPLES - 1);
    relativisticPoints.push(`${px(b).toFixed(1)},${py(gamma(b) - 1).toFixed(1)}`);
    classicalPoints.push(`${px(b).toFixed(1)},${py(0.5 * b * b).toFixed(1)}`);
  }
  const markerLine = svgEl('line', { class: 'rl-guide', y1: py(0) });
  const relativisticDot = svgEl('circle', { r: 4, fill: COLORS.orange, stroke: '#0f172a', 'stroke-width': 1.5 });
  const classicalDot = svgEl('circle', { r: 4, fill: COLORS.blue, stroke: '#0f172a', 'stroke-width': 1.5 });
  const checkLine = svgEl('text', { class: 'rl-muted', x: 200, y: 292, 'text-anchor': 'middle' });

  svg.append(
    title,
    svgEl('text', { class: 'rl-strong', x: 14, y: 114 }, 'Segitiga energi (satuan mc²)'),
    svgEl('text', { class: 'rl-muted', x: 100, y: 277, 'text-anchor': 'middle' }, 'skala segitiga menyesuaikan diri'),
    svgEl('text', { class: 'rl-strong', x: GRAPH.x, y: 114 }, 'Ek / mc² terhadap β'),
    svgEl('line', { x1: GRAPH.x, y1: 126, x2: GRAPH.x + 12, y2: 126, stroke: COLORS.orange, 'stroke-width': 2.5 }),
    svgEl('text', { class: 'rl-muted', x: GRAPH.x + 17, y: 129.5 }, 'relativistik: γ − 1'),
    svgEl('line', { x1: GRAPH.x, y1: 139, x2: GRAPH.x + 12, y2: 139, stroke: COLORS.blue, 'stroke-width': 2.5 }),
    svgEl('text', { class: 'rl-muted', x: GRAPH.x + 17, y: 142.5 }, 'klasik: ½β², tidak melonjak'),
    graph,
    svgEl('polyline', { fill: 'none', stroke: COLORS.blue, 'stroke-width': 2.5, 'stroke-linejoin': 'round', points: classicalPoints.join(' ') }),
    svgEl('polyline', { fill: 'none', stroke: COLORS.orange, 'stroke-width': 2.5, 'stroke-linejoin': 'round', points: relativisticPoints.join(' ') }),
    markerLine,
    classicalDot,
    relativisticDot,
    checkLine,
  );

  // Both are set by the first update() call, before any draw or readout runs.
  let values!: EnergyValues;
  let calc!: EnergyCalc;

  const picture = createPicture3d(svg, { cx: 200, cy: 150, scale: 1, yaw: 0, pitch: 0.2 }, (view) => {
    // Energy bars (units of mc^2) with a ruler.
    const front = BAR_DEPTH / 2;
    const bar = (from: number, units: number, y: number, color: string) => {
      if (units * UNIT > 0.05) view.box([BAR_X + (from + units / 2) * UNIT, y, 0], [units * UNIT, BAR_HEIGHT, BAR_DEPTH], color, { bias: from });
    };
    bar(0, 1, ROW_ONE_Y, COLORS.grey);
    bar(1, calc.kineticUnits, ROW_ONE_Y, COLORS.orange);
    bar(0, calc.classicalUnits, ROW_TWO_Y, COLORS.blue);
    view.label([BAR_X + UNIT / 2, ROW_ONE_Y, front], 'rl-onbar', 'E₀', { dy: 4 });
    if (calc.kineticUnits * UNIT >= 24) view.label([BAR_X + UNIT * (1 + calc.kineticUnits / 2), ROW_ONE_Y, front], 'rl-onbar', 'Ek', { dy: 4 });
    view.label([BAR_X, ROW_ONE_Y + BAR_HEIGHT / 2, -front], 'rl-text', `E = E₀ + Ek = γ mc² = ${formatFixed(calc.totalUnits, 3)} mc²`, { dy: -5, anchor: 'start' });
    view.label([BAR_X + calc.classicalUnits * UNIT, ROW_TWO_Y, 0], 'rl-text', `Klasik: ½ m v² = ½ β² mc² = ${formatSig(calc.classicalUnits, 3)} mc²`, { dx: 9, dy: 4, anchor: 'start' });
    view.box([BAR_X + 3.75 * UNIT, AXIS_Y, 0], [7.5 * UNIT, 2, BAR_DEPTH], '#475569', { bias: -200 });
    for (let k = 0; k <= 7; k += 1) {
      const x = BAR_X + k * UNIT;
      view.line([[x, AXIS_Y + 1, -front], [x, AXIS_Y + 1, front], [x, AXIS_Y - 4, front]], '#94a3b8', 1, { bias: -100 });
      view.label([x, AXIS_Y - 4, front], 'rl-muted', k === 7 ? '7 mc²' : String(k), { dy: 10 });
    }

    // Triangle: right angle at the lower left, pc along the bottom, mc^2 up the left side (units of mc^2, scaled to fit).
    const { x0, yBase, depth } = TRIANGLE;
    const scale = Math.min(TRIANGLE.maxLeg, (TRIANGLE.rightLimit - x0) / calc.momentumUnits);
    const pcPx = calc.momentumUnits * scale;
    const near = depth / 2;
    view.prism([[x0, yBase], [x0 + pcPx, yBase], [x0, yBase + scale]], 0, depth, '#9a5b2c');
    view.line([[x0, yBase, near], [x0 + pcPx, yBase, near]], COLORS.blue, 3, { bias: 100 });
    view.line([[x0, yBase, near], [x0, yBase + scale, near]], COLORS.grey, 3, { bias: 100 });
    view.line([[x0 + pcPx, yBase, near], [x0, yBase + scale, near]], COLORS.orange, 3, { bias: 101 });
    view.label([x0 + pcPx / 2, yBase, near], 'rl-text', `pc = ${formatFixed(calc.momentumUnits, 3)} mc²`, { dy: 14 });
    view.label([x0, yBase + scale / 2, near], 'rl-text', 'mc² = 1', { dx: -5, dy: 4, anchor: 'end' });
    // E sits just outside the hypotenuse, on the side away from the right angle.
    const length = Math.hypot(pcPx, scale);
    view.label([x0 + pcPx / 2, yBase + scale / 2, -near], 'rl-strong', `E = ${formatFixed(calc.totalUnits, 3)} mc²`, { dx: (scale / length) * 9, dy: 2 - (pcPx / length) * 7, anchor: 'start' });
  }, 'rl-halo', { yaw: 0.06, pitch: [0.12, 0.28] });

  function draw(): void {
    const { beta } = values;
    title.textContent = `${calc.name}, β = ${formatFixed(beta, 2)} (v = ${formatSci(calc.speed, 3)} m/s)`;
    picture.redraw();

    markerLine.setAttribute('x1', px(beta).toFixed(1));
    markerLine.setAttribute('x2', px(beta).toFixed(1));
    markerLine.setAttribute('y2', py(0).toFixed(1));
    markerLine.setAttribute('y1', py(calc.kineticUnits).toFixed(1));
    relativisticDot.setAttribute('cx', px(beta).toFixed(1));
    relativisticDot.setAttribute('cy', py(calc.kineticUnits).toFixed(1));
    classicalDot.setAttribute('cx', px(beta).toFixed(1));
    classicalDot.setAttribute('cy', py(calc.classicalUnits).toFixed(1));

    checkLine.textContent = `E² = ${formatNumber(calc.totalUnits ** 2, 4)} = (pc)² + (mc²)² = ${formatNumber(calc.momentumUnits ** 2, 4)} + 1 (satuan (mc²)²)`;
  }

  function readout(): Readout {
    const { beta } = values;
    const ratio = calc.kineticMeV / calc.classicalMeV;
    const energySquared = calc.totalMeV ** 2;
    const rebuilt = calc.momentumMeV ** 2 + calc.restMeV ** 2;
    const lowSpeed = beta <= 0.1;
    const note =
      `Massa m di sini adalah massa diam dan tidak berubah; yang bertambah adalah energi dan momentum. ${
        lowSpeed
          ? `Pada laju serendah ini Ek relativistik hampir sama dengan ½mv² (perbandingan ${formatFixed(ratio, 4)}), jadi rumus klasik cukup baik; selisihnya kecil tetapi ada.`
          : `Ek relativistik ${formatFixed(ratio, 2)} kali ½mv²: rumus klasik sudah meleset jauh. Bila β mendekati 1, Ek relativistik naik tanpa batas, sedangkan ½β² tidak pernah melonjak.`
      } Hanya energi gerak partikel bebas yang dihitung (tanpa energi potensial).`;
    return {
      formulaHtml:
        'E = γ m c², E<sub>k</sub> = (γ − 1) m c², E² = (pc)² + (mc²)²<br>' +
        `γ = <b>${formatFixed(calc.gamma, 4)}</b>, E = <b>${formatSig(calc.totalMeV)}</b> MeV, E<sub>k</sub> = <b>${formatSig(calc.kineticMeV)}</b> MeV`,
      items: [
        { label: 'Partikel', value: calc.name, unit: '' },
        { label: 'Laju (β = v / c)', value: formatFixed(beta, 2), unit: '' },
        { label: 'Laju (v)', value: formatSci(calc.speed, 3), unit: 'm/s' },
        { label: 'Faktor γ', value: formatFixed(calc.gamma, 4), unit: '' },
        { label: 'Massa diam (m)', value: formatSci(calc.mass, 4), unit: 'kg' },
        { label: 'Energi diam (E₀ = mc²)', value: formatSig(calc.restMeV), unit: 'MeV' },
        { label: 'Energi total (E = γ mc²)', value: formatSig(calc.totalMeV), unit: 'MeV' },
        { label: 'Energi kinetik (Ek = (γ − 1) mc²)', value: formatSig(calc.kineticMeV), unit: 'MeV' },
        { label: 'Energi kinetik klasik (½ m v²)', value: formatSig(calc.classicalMeV), unit: 'MeV' },
        { label: 'Perbandingan Ek ÷ ½ m v²', value: formatFixed(ratio, 4), unit: '' },
        { label: 'Momentum (p = γ m v)', value: formatSig(calc.momentumMeV), unit: 'MeV/c' },
        { label: 'Cek: E²', value: formatSig(energySquared), unit: 'MeV²' },
        { label: 'Cek: (pc)² + (mc²)²', value: formatSig(rebuilt), unit: 'MeV²' },
      ],
      note,
      done: true,
    };
  }

  return {
    update(next: EnergyValues): Readout {
      values = next;
      calc = computeEnergy(values);
      draw();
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
