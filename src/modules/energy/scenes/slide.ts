// Dasar level: a ball slides down a frictionless 30 degree ramp. Ep = m g h drops while Ek grows; their sum stays
// m g h. The ball's position follows s = a t^2 / 2 exactly (a = g sin(angle)).
import { STANDARD_GRAVITY } from '../../../core/physics/constants';
import { potentialEnergy, slideOnRamp } from '../../../core/physics/energy';
import { formatFixed, formatNumber } from '../../../core/format';
import { svgEl } from '../../../core/svg';
import type { Scene } from '../../../core/types';
import { COLORS, mountSvg } from './view';

const ANGLE = 30;
const MAX_RAMP_PX = 140; // drawn ramp height never exceeds this
const MAX_SCALE = 40; // px per m for low ramps, so a 1 m ramp is still clearly bigger than the ball
const GROUND_Y = 270;
const TOP_X = 40;
const RADIUS = 9;
const BAR = { x: 40, y: 46, width: 320, height: 16 };

/** Pure physics for this scene: mass in kg, height in m. */
export function computeSlide({ mass, height }: { mass: number; height: number }) {
  return { ...slideOnRamp({ height, angleDeg: ANGLE }), total: potentialEnergy(mass, height) };
}

export interface SlideValues {
  mass: number;
  height: number;
}

export function createScene(host: HTMLElement): Scene<SlideValues> {
  const { root, svg } = mountSvg(host, 'Bola meluncur menuruni bidang miring dengan batang energi potensial dan kinetik');

  const ramp = svgEl('polygon', { class: 'en-surface' });
  const ball = svgEl('circle', { class: 'en-ball', r: RADIUS });
  const barPotential = svgEl('rect', { x: BAR.x, y: BAR.y, height: BAR.height, fill: COLORS.potential });
  const barKinetic = svgEl('rect', { y: BAR.y, height: BAR.height, fill: COLORS.kinetic });
  const potentialLabel = svgEl('text', { class: 'en-strong', x: BAR.x, y: BAR.y + BAR.height + 16 });
  const kineticLabel = svgEl('text', { class: 'en-strong', x: BAR.x + BAR.width, y: BAR.y + BAR.height + 16, 'text-anchor': 'end' });
  const totalLabel = svgEl('text', { class: 'en-text', x: BAR.x, y: BAR.y - 8 });
  const heightLine = svgEl('line', { class: 'en-dim', x1: TOP_X + 8, x2: TOP_X + 8 });
  const heightLabel = svgEl('text', { class: 'en-muted', x: TOP_X + 12 });
  const timeLabel = svgEl('text', { class: 'en-strong', x: 390, y: 18, 'text-anchor': 'end' });

  svg.append(
    svgEl('text', { class: 'en-muted', x: 10, y: 18 }, 'Bidang miring licin 30°'),
    timeLabel,
    totalLabel,
    svgEl('rect', { x: BAR.x, y: BAR.y, width: BAR.width, height: BAR.height, fill: 'none', stroke: 'var(--c-stage-muted)' }),
    barPotential,
    barKinetic,
    potentialLabel,
    kineticLabel,
    svgEl('line', { class: 'en-floor', x1: 20, y1: GROUND_Y, x2: 392, y2: GROUND_Y }),
    ramp,
    heightLine,
    heightLabel,
    svgEl('text', { class: 'en-muted', x: 392, y: GROUND_Y - 6, 'text-anchor': 'end' }, 'h = 0 (acuan)'),
    ball,
  );

  let values: SlideValues;
  let calc: ReturnType<typeof computeSlide>;
  let t = 0;
  let done = false;

  function stateAt() {
    const reached = t >= calc.duration;
    const time = reached ? calc.duration : t;
    const s = reached ? calc.length : 0.5 * calc.acceleration * time * time;
    const dropped = s * Math.sin((ANGLE * Math.PI) / 180);
    const kinetic = values.mass * STANDARD_GRAVITY * dropped;
    return { time, s, reached, speed: reached ? calc.bottomSpeed : calc.acceleration * time, kinetic, potential: calc.total - kinetic, height: values.height - dropped };
  }

  function draw() {
    const { time, s, kinetic, potential } = stateAt();
    const theta = (ANGLE * Math.PI) / 180;
    const scale = Math.min(MAX_SCALE, MAX_RAMP_PX / values.height); // px per m, changes with the chosen height
    const topY = GROUND_Y - values.height * scale;
    const baseX = TOP_X + (values.height / Math.tan(theta)) * scale;
    ramp.setAttribute('points', `${TOP_X},${topY.toFixed(1)} ${baseX.toFixed(1)},${GROUND_Y} ${TOP_X},${GROUND_Y}`);
    const surfaceX = TOP_X + s * Math.cos(theta) * scale;
    const surfaceY = topY + s * Math.sin(theta) * scale;
    ball.setAttribute('cx', (surfaceX + Math.sin(theta) * RADIUS).toFixed(1));
    ball.setAttribute('cy', (surfaceY - Math.cos(theta) * RADIUS).toFixed(1));
    heightLine.setAttribute('y1', String(topY));
    heightLine.setAttribute('y2', String(GROUND_Y));
    heightLabel.setAttribute('y', String((topY + GROUND_Y) / 2 + 4));
    heightLabel.textContent = `h = ${formatFixed(values.height, 1)} m`;

    const widthPotential = BAR.width * (potential / calc.total);
    barPotential.setAttribute('width', String(Math.max(0, widthPotential)));
    barKinetic.setAttribute('x', String(BAR.x + widthPotential));
    barKinetic.setAttribute('width', String(Math.max(0, BAR.width - widthPotential)));
    potentialLabel.textContent = `Ep = ${formatFixed(potential, 2)} J`;
    kineticLabel.textContent = `Ek = ${formatFixed(kinetic, 2)} J`;
    totalLabel.textContent = `Energi total = m g h = ${formatFixed(calc.total, 2)} J (tetap)`;
    timeLabel.textContent = `t = ${formatFixed(time, 2)} s`;
  }

  function readout() {
    const { time, reached, speed, kinetic, potential, height } = stateAt();
    done = reached;
    let note = 'Saat turun, energi potensial berubah menjadi energi kinetik, tetapi jumlahnya tetap karena tidak ada gesekan. Kecepatan di dasar √(2 g h) tidak bergantung pada massa.';
    if (reached) note = `Bola sampai di dasar. ${note}`;
    else if (time === 0) note = `Tekan Mulai untuk melepas bola. ${note}`;
    return {
      formulaHtml:
        'E = E<sub>p</sub> + E<sub>k</sub> = m g h<br>' +
        `${formatFixed(potential, 2)} J + ${formatFixed(kinetic, 2)} J = <b>${formatFixed(calc.total, 2)}</b> J`,
      items: [
        { label: 'Massa (m)', value: formatNumber(values.mass, 1), unit: 'kg' },
        { label: 'Tinggi sekarang (h)', value: formatFixed(height, 2), unit: 'm' },
        { label: 'Energi potensial (Ep)', value: formatFixed(potential, 2), unit: 'J' },
        { label: 'Energi kinetik (Ek)', value: formatFixed(kinetic, 2), unit: 'J' },
        { label: 'Kecepatan (v)', value: formatFixed(speed, 2), unit: 'm/s' },
        { label: 'Kecepatan di dasar (√(2 g h))', value: formatFixed(calc.bottomSpeed, 2), unit: 'm/s' },
      ],
      note,
      done,
    };
  }

  return {
    update(next: SlideValues) {
      values = next;
      calc = computeSlide(values);
      t = 0;
      done = false;
      draw();
      return readout();
    },
    tick(dt: number) {
      if (!done) {
        t += dt;
        draw();
      }
      return readout();
    },
    reset() {
      t = 0;
      done = false;
      if (calc) draw();
    },
    destroy() {
      root.remove();
    },
  };
}
