// Dasar level: a ball slides down a frictionless 30 degree ramp. Ep = m g h drops while Ek grows; their sum stays
// m g h. The ball's position follows s = a t^2 / 2 exactly (a = g sin(angle)).
import { STANDARD_GRAVITY } from '../../../core/physics/constants';
import { potentialEnergy, slideOnRamp } from '../../../core/physics/energy';
import { formatFixed, formatNumber } from '../../../core/format';
import { createPicture3d, floor } from '../../../core/picture3d';
import { svgEl } from '../../../core/svg';
import type { Scene } from '../../../core/types';
import { COLORS, mountSvg } from './view';

const ANGLE = 30;
const MAX_RAMP_PX = 140; // drawn ramp height never exceeds this
const MAX_SCALE = 40; // px per m for low ramps, so a 1 m ramp is still clearly bigger than the ball
const GROUND_Y = 260; // screen height of the ground
const TOP_X = -160; // top of the ramp, px from the middle
const DEPTH = 56; // px, ramp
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

  const barPotential = svgEl('rect', { x: BAR.x, y: BAR.y, height: BAR.height, fill: COLORS.potential });
  const barKinetic = svgEl('rect', { y: BAR.y, height: BAR.height, fill: COLORS.kinetic });
  const potentialLabel = svgEl('text', { class: 'en-strong', x: BAR.x, y: BAR.y + BAR.height + 16 });
  const kineticLabel = svgEl('text', { class: 'en-strong', x: BAR.x + BAR.width, y: BAR.y + BAR.height + 16, 'text-anchor': 'end' });
  const totalLabel = svgEl('text', { class: 'en-text', x: BAR.x, y: BAR.y - 8 });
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
  );
  const picture = createPicture3d(svg, { cx: 200, cy: GROUND_Y, scale: 1, yaw: 0.2, pitch: 0.25 }, (view) => {
    const { s } = stateAt();
    const theta = (ANGLE * Math.PI) / 180;
    const scale = Math.min(MAX_SCALE, MAX_RAMP_PX / values.height); // px per m, changes with the chosen height
    const top = values.height * scale;
    floor(view, -180, 186, 0, 90, COLORS.ground);
    view.prism([[TOP_X, 0], [TOP_X + top / Math.tan(theta), 0], [TOP_X, top]], 0, DEPTH, COLORS.solid, { bias: -500 });
    view.line([[TOP_X + 8, 0, DEPTH / 2], [TOP_X + 8, top - 5, DEPTH / 2]], '#e2e8f0', 1.2, { dash: '3 3' });
    view.label([TOP_X + 13, top * 0.35, DEPTH / 2], 'en-muted', `h = ${formatFixed(values.height, 1)} m`, { anchor: 'start', dy: 4, fill: '#e2e8f0' });
    view.label([184, 0, 45], 'en-muted', 'h = 0 (acuan)', { anchor: 'end', dy: -6 });
    const along = s * scale;
    view.ball([TOP_X + along * Math.cos(theta) + Math.sin(theta) * RADIUS, top - along * Math.sin(theta) + Math.cos(theta) * RADIUS, 0], RADIUS, COLORS.body, { bias: 100 });
  }, 'en-halo', { yaw: 0.25, pitch: [0.1, 0.45] });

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
    const { time, kinetic, potential } = stateAt();
    picture.redraw();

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
      picture.resetView();
      if (calc) draw();
    },
    destroy() {
      root.remove();
    },
  };
}
