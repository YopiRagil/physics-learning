// Dasar level: a simple pendulum released from rest at a small angle. For small angles it swings back and forth with a
// period that depends only on the string length and the gravity of the body it hangs on, T = 2 pi sqrt(L / g), and not on the
// mass of the bob or (for small angles) on the starting angle. The angle comes from theta0 cos(w t) (core/physics/pendulum.ts),
// not from integration; g comes from the mass and radius of the chosen body.
import { formatFixed } from '../../../core/format';
import { BODIES } from '../../../core/physics/constants';
import { smallAngleAngle, smallAnglePeriod, surfaceGravity } from '../../../core/physics/pendulum';
import { createPicture3d } from '../../../core/picture3d';
import { svgEl } from '../../../core/svg';
import type { Scene } from '../../../core/types';
import { COLORS, REAL_SECONDS, createGraph, drawPendulum, mountSvg, niceRange, rateNote, sample } from './view';

const CYCLES = 4;
const PIVOT = { x: 110, y: 42 }; // on the screen
const RAD_TO_DEG = 180 / Math.PI;

interface SmallValues {
  length: number;
  angle: number;
  mass: number;
  body: string;
}

/** Pure physics for this scene: gravity of the body, period, frequency and the length of the run. */
function computeSmall({ length, body }: SmallValues) {
  const gravity = surfaceGravity(body);
  const period = smallAnglePeriod(length, gravity);
  return { gravity, period, frequency: 1 / period, duration: CYCLES * period };
}

export function createScene(host: HTMLElement): Scene<SmallValues> {
  const { root, svg } = mountSvg(host, 'Bandul sederhana berayun dengan sudut kecil dan grafik sudutnya terhadap waktu');
  const picture = createPicture3d(svg, { cx: PIVOT.x, cy: PIVOT.y, scale: 1, yaw: 0.2, pitch: 0.24 }, (view) => {
    view.box([0, 3, 0], [64, 6, 44], '#64748b', { bias: 60 });
    const angle = angleAt(Math.min(t, calc.duration));
    drawPendulum(view, [0, 0, 0], { angle, distance: distance(), radius: radius(), amplitude: (values.angle * Math.PI) / 180, color: '#3b82f6' });
  }, 'pn-halo', { pitch: [0.1, 0.4] });
  const graph = createGraph(svg, { x: 52, y: 198, width: 326, height: 62, title: 'θ (°): sudut dari garis tegak, terhadap t (s)' });
  const curve = graph.addCurve(COLORS.motion);
  const periodLine = svgEl('line', { stroke: '#f8fafc', 'stroke-width': 1.5 });
  const periodLabel = svgEl('text', { class: 'pn-strong pn-halo' });
  graph.append(periodLine);
  graph.append(periodLabel);
  const timeLabel = svgEl('text', { class: 'pn-strong', x: 390, y: 18, 'text-anchor': 'end' });
  const bodyLabel = svgEl('text', { class: 'pn-text', x: 200, y: 56 });
  const periodText = svgEl('text', { class: 'pn-strong', x: 200, y: 76 });
  const massLabel = svgEl('text', { class: 'pn-muted', x: 200, y: 98 });
  svg.append(svgEl('text', { class: 'pn-muted', x: 10, y: 18 }, 'Bandul sederhana, sudut kecil'), timeLabel, bodyLabel, periodText, massLabel);

  let values: SmallValues;
  let calc: ReturnType<typeof computeSmall>;
  let rate = 1;
  let t = 0;
  let done = false;

  const angleAt = (time: number) => smallAngleAngle(values.length, calc.gravity, values.angle, time);
  const distance = () => 24 + 40 * values.length; // px from the pivot to the bob center; not to scale
  const radius = () => 6 + 5 * values.mass; // px; not to scale

  function draw() {
    const time = Math.min(t, calc.duration);
    const theta = angleAt(time);
    picture.redraw();
    curve.setSolid(sample((s) => angleAt(s) * RAD_TO_DEG, time, Math.max(1, Math.round((160 * time) / calc.duration))));
    curve.setDot(time, theta * RAD_TO_DEG);
    timeLabel.textContent = `t = ${formatFixed(time, 2)} s`;
  }

  function readout() {
    const time = Math.min(t, calc.duration);
    done = t >= calc.duration;
    const { length, angle, mass, body } = values;
    let note =
      'Periode adalah waktu untuk satu ayunan penuh (pergi dan kembali ke keadaan semula), dan frekuensi adalah banyaknya ayunan tiap detik. Coba ubah massa beban: periodenya tidak berubah. Panjang tali yang lebih besar membuat ayunan lebih lambat, dan benda langit dengan g lebih kecil juga membuatnya lebih lambat. Pada sudut awal yang kecil, sudut awal juga tidak mengubah periode.';
    const rateText = rateNote(rate);
    if (rateText) note = `${note} ${rateText}`;
    if (time === 0) note = `Tekan Mulai untuk melepas bandul dari sudut awal. ${note}`;
    else if (done) note = `Selesai setelah ${CYCLES} ayunan penuh. ${note}`;
    return {
      formulaHtml:
        'T = 2π √(L / g), f = 1 / T<br>' +
        `T = 2π √(${formatFixed(length, 1)} / ${formatFixed(calc.gravity, 3)}) = <b>${formatFixed(calc.period, 3)}</b> s, f = <b>${formatFixed(calc.frequency, 3)}</b> Hz`,
      items: [
        { label: 'Benda langit', value: BODIES[body].name },
        { label: 'Percepatan gravitasi (g)', value: formatFixed(calc.gravity, 2), unit: 'm/s²' },
        { label: 'Panjang tali (L)', value: formatFixed(length, 1), unit: 'm' },
        { label: 'Sudut awal (θ₀)', value: formatFixed(angle, 0), unit: '°' },
        { label: 'Massa beban (m)', value: formatFixed(mass, 1), unit: 'kg' },
        { label: 'Periode (T)', value: formatFixed(calc.period, 3), unit: 's' },
        { label: 'Frekuensi (f)', value: formatFixed(calc.frequency, 3), unit: 'Hz' },
        { label: 'Waktu (t)', value: formatFixed(time, 2), unit: 's' },
        { label: 'Sudut sekarang (θ)', value: formatFixed(angleAt(time) * RAD_TO_DEG, 2), unit: '°' },
      ],
      note,
      done,
    };
  }

  function layout() {
    calc = computeSmall(values);
    rate = calc.duration / REAL_SECONDS;
    graph.setXAxis(0, calc.duration, [0, calc.duration / 2, calc.duration], 1);
    const range = niceRange([-values.angle, values.angle * 1.6], 4); // headroom for the period bar
    graph.setYRange(range.lo, range.hi, range.step);
    curve.setGhost(sample((s) => angleAt(s) * RAD_TO_DEG, calc.duration, 160));
    const y = graph.py(range.hi) + 9;
    periodLine.setAttribute('x1', graph.px(0).toFixed(1));
    periodLine.setAttribute('x2', graph.px(calc.period).toFixed(1));
    periodLine.setAttribute('y1', y.toFixed(1));
    periodLine.setAttribute('y2', y.toFixed(1));
    // Beside the end of the bracket: above it, the label would touch the graph title.
    periodLabel.setAttribute('x', Math.min(316, graph.px(calc.period) + 6).toFixed(1));
    periodLabel.setAttribute('y', (y + 4).toFixed(1));
    periodLabel.textContent = `T = ${formatFixed(calc.period, 2)} s`;
    bodyLabel.textContent = `${BODIES[values.body].name}: g = ${formatFixed(calc.gravity, 2)} m/s²`;
    periodText.textContent = `T = 2π√(L/g) = ${formatFixed(calc.period, 3)} s`;
    massLabel.textContent = `Massa ${formatFixed(values.mass, 1)} kg tidak mengubah T`;
  }

  return {
    update(next: SmallValues) {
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
