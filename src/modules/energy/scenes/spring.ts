// Lanjut level: a mass on a frictionless horizontal spring, released from rest at x = amplitude.
// x(t) = A cos(w t), w = sqrt(k / m). Ep = k x^2 / 2 and Ek = m v^2 / 2 trade places; their sum stays k A^2 / 2.
// The lower diagram plots Ep(x) as a parabola with the (flat) total energy line. The clock runs in real time.
import { springOscillator, springState } from '../../../core/physics/energy';
import { formatFixed, formatNumber } from '../../../core/format';
import { createPicture3d, floor, spring } from '../../../core/picture3d';
import { svgEl } from '../../../core/svg';
import type { Scene } from '../../../core/types';
import { COLORS, mountSvg } from './view';

const PX_PER_M = 240;
const WALL_X = -170; // px from the middle, where the block is at x = 0
const BLOCK = { width: 40, height: 40 };
const FLOOR_Y = 122; // screen height of the floor
const DIAGRAM = { baseline: 278, top: 192, left: 50, right: 350 }; // energy diagram frame (px)
const COILS = 10;

/** Pure physics for this scene: k in N/m, mass in kg, amplitude in m. */
export function computeSpring(values: { k: number; mass: number; amplitude: number }) {
  return springOscillator({ k: values.k, mass: values.mass, amplitude: values.amplitude });
}

export interface SpringValues {
  k: number;
  mass: number;
  amplitude: number;
}

export function createScene(host: HTMLElement): Scene<SpringValues> {
  const { root, svg } = mountSvg(host, 'Massa pada pegas dengan diagram energi potensial dan energi total');

  const timeLabel = svgEl('text', { class: 'en-strong', x: 390, y: 18, 'text-anchor': 'end' });
  const info = svgEl('text', { class: 'en-muted', x: 10, y: 18 });

  const parabola = svgEl('polyline', { fill: 'none', stroke: COLORS.potential, 'stroke-width': 2 });
  const totalLine = svgEl('line', { stroke: 'var(--c-stage-text)', 'stroke-width': 1.5, 'stroke-dasharray': '6 3', x1: DIAGRAM.left, x2: DIAGRAM.right });
  const potentialSegment = svgEl('line', { stroke: COLORS.potential, 'stroke-width': 6 });
  const kineticSegment = svgEl('line', { stroke: COLORS.kinetic, 'stroke-width': 6 });
  const dot = svgEl('circle', { r: 5, fill: 'var(--c-stage-text)' });
  const totalLabel = svgEl('text', { class: 'en-muted', x: DIAGRAM.right, 'text-anchor': 'end' });
  const axisLabels = [-1, 0, 1].map(() => svgEl('text', { class: 'en-muted', y: DIAGRAM.baseline + 14, 'text-anchor': 'middle' }));
  axisLabels[0].textContent = '−A';
  axisLabels[1].textContent = '0';
  axisLabels[2].textContent = '+A';

  svg.append(
    info,
    timeLabel,
    svgEl('path', { class: 'en-axis', d: `M${DIAGRAM.left},${DIAGRAM.top - 14} V${DIAGRAM.baseline} H${DIAGRAM.right + 10}` }),
    svgEl('text', { class: 'en-muted', x: DIAGRAM.left + 4, y: DIAGRAM.top - 16 }, 'Energi (J) terhadap posisi x'),
    ...axisLabels,
    parabola,
    totalLine,
    totalLabel,
    potentialSegment,
    kineticSegment,
    dot,
    svgEl('rect', { x: 250, y: DIAGRAM.top - 24, width: 9, height: 9, fill: COLORS.potential }),
    svgEl('text', { class: 'en-muted', x: 263, y: DIAGRAM.top - 16 }, 'Ep'),
    svgEl('rect', { x: 295, y: DIAGRAM.top - 24, width: 9, height: 9, fill: COLORS.kinetic }),
    svgEl('text', { class: 'en-muted', x: 308, y: DIAGRAM.top - 16 }, 'Ek'),
  );

  const picture = createPicture3d(svg, { cx: 200, cy: FLOOR_Y, scale: 1, yaw: 0.1, pitch: 0.3 }, (view) => {
    const x = springState(values, t).x * PX_PER_M;
    const middle = BLOCK.height / 2;
    floor(view, WALL_X - 10, 188, 0, 64, COLORS.ground);
    view.box([WALL_X - 5, 36, 0], [10, 72, 64], COLORS.solid, { bias: -500 });
    view.line([[0, 0, -32], [0, 58, -32], [0, 58, 32], [0, 0, 32]], '#cbd5e1', 1.2, { dash: '3 3' });
    view.label([0, -6, 32], 'en-muted', 'x = 0 (pegas tak teregang)', { dy: 13 });
    spring(view, [WALL_X, middle, 0], [x - BLOCK.width / 2, middle, 0], 10, COILS, '#e2e8f0');
    view.box([x, middle, 0], [BLOCK.width, BLOCK.height, 36], COLORS.body);
  }, 'en-halo', { yaw: 0.15, pitch: [0.12, 0.5] });

  let values: SpringValues;
  let calc: ReturnType<typeof computeSpring>;
  let t = 0;

  /** Pixel x of the diagram for a position x (m): -A at the left end, +A at the right end. */
  const diagramX = (x: number) => (DIAGRAM.left + DIAGRAM.right) / 2 + (x / values.amplitude) * ((DIAGRAM.right - DIAGRAM.left) / 2 - 10);
  const diagramY = (energy: number) => DIAGRAM.baseline - (energy / calc.totalEnergy) * (DIAGRAM.baseline - DIAGRAM.top - 18);

  function draw() {
    const state = springState(values, t);
    picture.redraw();

    const curve: string[] = [];
    for (let k = -20; k <= 20; k += 1) {
      const x = (k / 20) * values.amplitude;
      curve.push(`${diagramX(x).toFixed(1)},${diagramY(0.5 * values.k * x * x).toFixed(1)}`);
    }
    parabola.setAttribute('points', curve.join(' '));
    const totalY = diagramY(calc.totalEnergy);
    totalLine.setAttribute('y1', String(totalY));
    totalLine.setAttribute('y2', String(totalY));
    totalLabel.setAttribute('y', String(totalY - 5));
    totalLabel.textContent = `E = ${formatFixed(calc.totalEnergy, 2)} J (tetap)`;
    const px = diagramX(state.x);
    const potentialY = diagramY(state.potential);
    potentialSegment.setAttribute('x1', String(px));
    potentialSegment.setAttribute('x2', String(px));
    potentialSegment.setAttribute('y1', String(DIAGRAM.baseline));
    potentialSegment.setAttribute('y2', String(potentialY));
    kineticSegment.setAttribute('x1', String(px));
    kineticSegment.setAttribute('x2', String(px));
    kineticSegment.setAttribute('y1', String(potentialY));
    kineticSegment.setAttribute('y2', String(totalY));
    axisLabels.forEach((label, i) => label.setAttribute('x', String(diagramX((i - 1) * values.amplitude))));
    dot.setAttribute('cx', String(px));
    dot.setAttribute('cy', String(potentialY));
    info.textContent = `k = ${formatNumber(values.k, 0)} N/m · m = ${formatFixed(values.mass, 1)} kg · A = ${formatFixed(values.amplitude, 2)} m`;
    timeLabel.textContent = `t = ${formatFixed(t, 2)} s`;
  }

  function readout() {
    const state = springState(values, t);
    const f = (n: number) => formatFixed(n, 2);
    return {
      formulaHtml:
        'E = ½ k x² + ½ m v² = ½ k A²<br>' +
        `${f(state.potential)} J + ${f(state.kinetic)} J = <b>${f(calc.totalEnergy)}</b> J`,
      items: [
        { label: 'Posisi (x)', value: f(state.x), unit: 'm' },
        { label: 'Kecepatan (v)', value: f(state.v), unit: 'm/s' },
        { label: 'Energi pegas (Ep = ½ k x²)', value: f(state.potential), unit: 'J' },
        { label: 'Energi kinetik (Ek = ½ m v²)', value: f(state.kinetic), unit: 'J' },
        { label: 'Energi total (½ k A²)', value: f(calc.totalEnergy), unit: 'J' },
        { label: 'Kecepatan maksimum (A ω)', value: f(calc.maxSpeed), unit: 'm/s' },
        { label: 'Periode (T = 2π √(m / k))', value: formatFixed(calc.period, 3), unit: 's' },
        { label: 'Frekuensi (f = 1 / T)', value: f(calc.frequency), unit: 'Hz' },
      ],
      note: t === 0
        ? 'Tekan Mulai untuk melepas massa dari posisi x = A. Saat di ujung, semua energi adalah energi pegas; saat melewati x = 0, semuanya energi kinetik. Tanpa gesekan, gerak ini berulang selamanya.'
        : 'Energi pegas dan energi kinetik saling bertukar, tetapi jumlahnya tetap. Periode hanya bergantung pada k dan m, bukan pada amplitudo.',
    };
  }

  return {
    update(next: SpringValues) {
      values = next;
      calc = computeSpring(values);
      t = 0;
      draw();
      return readout();
    },
    tick(dt: number) {
      t += dt;
      draw();
      return readout();
    },
    reset() {
      t = 0;
      picture.resetView();
      if (calc) draw();
    },
    destroy() {
      root.remove();
    },
  };
}
