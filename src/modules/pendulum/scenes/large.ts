// Menengah level: two pendulums of the same length are released together from rest at the same large angle. The blue one moves
// as the real pendulum does (exact period 4 sqrt(L / g) K(sin(theta0 / 2)), angle by Jacobi functions); the orange one follows
// the small-angle formula theta0 cos(w t), which is only good for small angles. A small plot shows how the period ratio T / T0
// grows with the starting angle. Values come from core/physics/pendulum.ts, not from integration.
import { formatFixed } from '../../../core/format';
import { STANDARD_GRAVITY } from '../../../core/physics/constants';
import { exactAngle, exactPeriod, smallAngleAngle, smallAnglePeriod } from '../../../core/physics/pendulum';
import { createPicture3d } from '../../../core/picture3d';
import { svgEl } from '../../../core/svg';
import type { Scene } from '../../../core/types';
import type { Vec3 } from '../../../core/view3d';
import { COLORS, REAL_SECONDS, createGraph, drawPendulum, mountSvg, rateNote } from './view';

const CYCLES = 3;
const PIVOT_Y = 90;
const STAND = 74; // px, height of the pivot above the foot of its stand
const PIVOT_LEFT_X = 100;
const PIVOT_RIGHT_X = 300;
const BOB_RADIUS = 9;
const RAD_TO_DEG = 180 / Math.PI;
const ANGLE_MIN = 10;
const ANGLE_MAX = 170;
const RATIO_MAX = 2.5; // top of the plot; the ratio at 170 degrees is 2.44

interface LargeValues {
  length: number;
  angle: number;
}

/** Pure physics for this scene: both periods, their ratio, and the length of the run. */
function computeLarge({ length, angle }: LargeValues) {
  const smallPeriod = smallAnglePeriod(length, STANDARD_GRAVITY);
  const period = exactPeriod(length, STANDARD_GRAVITY, angle);
  const ratio = period / smallPeriod;
  return { smallPeriod, period, ratio, difference: (ratio - 1) * 100, drift: (ratio - 1) * 360, duration: CYCLES * period };
}

/** T / T0 for a starting angle in degrees; it does not depend on the length or on g. */
function periodRatio(angle: number): number {
  return exactPeriod(1, STANDARD_GRAVITY, angle) / smallAnglePeriod(1, STANDARD_GRAVITY);
}

export function createScene(host: HTMLElement): Scene<LargeValues> {
  const { root, svg } = mountSvg(host, 'Dua bandul dilepas bersamaan, satu bergerak sebenarnya dan satu memakai pendekatan sudut kecil, dan kurva periode terhadap sudut awal');
  const picture = createPicture3d(svg, { cx: 200, cy: PIVOT_Y, scale: 1, yaw: 0.08, pitch: 0.2 }, (view) => {
    const time = Math.min(t, calc.duration);
    const amplitude = (values.angle * Math.PI) / 180;
    for (const [x, angle, color] of [[PIVOT_LEFT_X - 200, realAngle(time), COLORS.motion], [PIVOT_RIGHT_X - 200, modelAngle(time), COLORS.model]] as const) {
      const pivot: Vec3 = [x, 0, 0];
      // the stand is behind the pendulum, so the rod can turn past the top
      view.box([x, -STAND + 2, -14], [60, 4, 40], '#475569', { bias: -300 });
      view.box([x, -STAND / 2 + 5, -20], [9, STAND, 7], '#64748b', { bias: -200 });
      view.wheel([x, 0, -8], 5, 16, '#cbd5e1', { turn: angle, bias: -100 });
      drawPendulum(view, pivot, { angle, distance: distance(), radius: BOB_RADIUS, amplitude, color });
    }
  }, 'pn-halo', { yaw: 0.12, pitch: [0.1, 0.32] });
  const graph = createGraph(svg, { x: 52, y: 198, width: 326, height: 66, title: 'T / T₀ terhadap sudut awal θ₀ (°)' });
  const curve = graph.addCurve(COLORS.motion);
  const guideDown = svgEl('line', { class: 'pn-guide' });
  const guideLeft = svgEl('line', { class: 'pn-guide' });
  const ratioLabel = svgEl('text', { class: 'pn-strong pn-halo', x: 60, y: 212 });
  graph.append(guideDown);
  graph.append(guideLeft);
  graph.append(ratioLabel);
  const timeLabel = svgEl('text', { class: 'pn-strong', x: 200, y: 36, 'text-anchor': 'middle' });
  const realAngleLabel = svgEl('text', { class: 'pn-strong', x: PIVOT_LEFT_X, y: 176, 'text-anchor': 'middle' });
  const modelAngleLabel = svgEl('text', { class: 'pn-strong', x: PIVOT_RIGHT_X, y: 176, 'text-anchor': 'middle' });
  svg.append(
    svgEl('text', { class: 'pn-text', x: PIVOT_LEFT_X, y: 14, 'text-anchor': 'middle' }, 'Gerak sebenarnya'),
    svgEl('text', { class: 'pn-text', x: PIVOT_RIGHT_X, y: 14, 'text-anchor': 'middle' }, 'Pendekatan sudut kecil'),
    timeLabel,
    realAngleLabel,
    modelAngleLabel,
  );

  // the curve does not depend on the sliders, so it is drawn once
  const curvePoints: [number, number][] = [];
  for (let angle = ANGLE_MIN; angle <= ANGLE_MAX; angle += 2.5) curvePoints.push([angle, periodRatio(angle)]);
  graph.setXAxis(ANGLE_MIN, ANGLE_MAX, [10, 30, 60, 90, 120, 150, 170], 0);
  graph.setYRange(1, RATIO_MAX, 0.5);
  curve.setSolid(curvePoints);

  let values: LargeValues;
  let calc: ReturnType<typeof computeLarge>;
  let rate = 1;
  let t = 0;
  let done = false;

  const distance = () => 26 + 17 * values.length; // px from the pivot to the bob center; not to scale
  const realAngle = (time: number) => exactAngle(values.length, STANDARD_GRAVITY, values.angle, time);
  const modelAngle = (time: number) => smallAngleAngle(values.length, STANDARD_GRAVITY, values.angle, time);

  function draw() {
    const time = Math.min(t, calc.duration);
    const theta = realAngle(time);
    const thetaModel = modelAngle(time);
    picture.redraw();
    realAngleLabel.textContent = `θ = ${formatFixed(theta * RAD_TO_DEG, 1)}°`;
    modelAngleLabel.textContent = `θ = ${formatFixed(thetaModel * RAD_TO_DEG, 1)}°`;
    timeLabel.textContent = `t = ${formatFixed(time, 2)} s`;
  }

  function readout() {
    const time = Math.min(t, calc.duration);
    done = t >= calc.duration;
    const theta = realAngle(time) * RAD_TO_DEG;
    const thetaModel = modelAngle(time) * RAD_TO_DEG;
    let note =
      'Kedua bandul sama panjang dan dilepas bersamaan dari sudut yang sama. Bandul biru bergerak sebagaimana bandul sebenarnya; bandul oranye memakai rumus sudut kecil. Makin besar sudut awal, makin lama periode bandul sebenarnya, sehingga bandul oranye mendahuluinya dan selisihnya makin besar dari ayunan ke ayunan. Pada 90° periode sebenarnya sekitar 18% lebih panjang.';
    if (values.angle >= 150) note = `${note} Pada sudut sebesar ini bandul sebenarnya melewati bagian atas lintasan dengan sangat lambat.`;
    const rateText = rateNote(rate);
    if (rateText) note = `${note} ${rateText}`;
    if (time === 0) note = `Tekan Mulai untuk melepas kedua bandul. ${note}`;
    else if (done) note = `Selesai setelah ${CYCLES} periode sebenarnya. ${note}`;
    return {
      formulaHtml:
        'T<sub>0</sub> = 2π √(L / g), T = 4 √(L / g) · K(sin(θ₀ / 2))<br>' +
        `T<sub>0</sub> = <b>${formatFixed(calc.smallPeriod, 3)}</b> s, T = <b>${formatFixed(calc.period, 3)}</b> s, T / T<sub>0</sub> = <b>${formatFixed(calc.ratio, 3)}</b>`,
      items: [
        { label: 'Panjang batang (L)', value: formatFixed(values.length, 1), unit: 'm' },
        { label: 'Percepatan gravitasi (g)', value: formatFixed(STANDARD_GRAVITY, 2), unit: 'm/s²' },
        { label: 'Sudut awal (θ₀)', value: formatFixed(values.angle, 0), unit: '°' },
        { label: 'Periode sebenarnya (T)', value: formatFixed(calc.period, 3), unit: 's' },
        { label: 'Periode sudut kecil (T₀)', value: formatFixed(calc.smallPeriod, 3), unit: 's' },
        { label: 'Perbandingan (T / T₀)', value: formatFixed(calc.ratio, 3) },
        { label: 'Periode sebenarnya lebih panjang', value: formatFixed(calc.difference, 1), unit: '%' },
        { label: 'Beda fase terkumpul tiap periode sebenarnya (oranye mendahului; bisa melebihi 360°)', value: formatFixed(calc.drift, 1), unit: '°' },
        { label: 'Waktu (t)', value: formatFixed(time, 2), unit: 's' },
        { label: 'Sudut bandul sebenarnya (θ)', value: formatFixed(theta, 2), unit: '°' },
        { label: 'Sudut menurut sudut kecil', value: formatFixed(thetaModel, 2), unit: '°' },
        { label: 'Selisih sudut', value: formatFixed(thetaModel - theta, 2), unit: '°' },
      ],
      note,
      done,
    };
  }

  function layout() {
    calc = computeLarge(values);
    rate = calc.duration / REAL_SECONDS;
    curve.setDot(values.angle, calc.ratio);
    const x = graph.px(values.angle);
    const y = graph.py(calc.ratio);
    guideDown.setAttribute('x1', x.toFixed(1));
    guideDown.setAttribute('x2', x.toFixed(1));
    guideDown.setAttribute('y1', y.toFixed(1));
    guideDown.setAttribute('y2', graph.py(1).toFixed(1));
    guideLeft.setAttribute('x1', graph.px(ANGLE_MIN).toFixed(1));
    guideLeft.setAttribute('x2', x.toFixed(1));
    guideLeft.setAttribute('y1', y.toFixed(1));
    guideLeft.setAttribute('y2', y.toFixed(1));
    ratioLabel.textContent = `T / T₀ = ${formatFixed(calc.ratio, 3)} (+${formatFixed(calc.difference, 1)}%)`;
  }

  return {
    update(next: LargeValues) {
      values = next;
      t = 0;
      done = false;
      layout();
      draw();
      return readout();
    },
    tick(dt: number) {
      if (!done) {
        t += dt * rate;
        draw();
      }
      return readout();
    },
    reset() {
      t = 0;
      done = false;
      picture.resetView();
      if (values) draw();
    },
    destroy() {
      root.remove();
    },
  };
}
