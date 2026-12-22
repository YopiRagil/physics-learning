// Lanjut level: a toy top with its tip fixed, from the full equations of motion. Released at rest it nods (nutation) while it precesses;
// released at the right rate it precesses smoothly; below a minimum spin it falls.
import { rpmToRad, TOP, TOP_FALLEN, TOP_SPIN_INERTIA, topMinimumSpin, topMotion, topPrecession, topSteadyRate, type TopSample } from '../../../core/physics/gyroscope';
import { formatFixed, formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, shade, type Camera, type Vec3 } from '../../../core/view3d';
import { along, axes, circle, COLORS, rimPoint, stage } from './spinner';

interface Values {
  spin: number;
  tilt: number;
  start: 'rest' | 'steady';
}

const DEG = Math.PI / 180;
/** Pixels per metre. */
const SCALE = 1800;
const STEM = 128;
const DURATION = 2;
const SLOW_MOTION = 0.2;
const TIP: Vec3 = [0, 0, 0];
const GRAPH = { x: 282, y: 78, width: 106, height: 92, max: 60 };
const SECTORS = 12;

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 132, cy: 218, scale: 1, yaw: 0.4, pitch: 0.5 };
  const { kit, view, svg } = stage(host, 'Gasing miring yang berputar dengan jejak ujung atasnya, dan grafik kemiringan terhadap waktu', camera);
  const orbit = attachOrbit(svg, camera, () => draw());
  let v: Values = { spin: 2400, tilt: 20, start: 'rest' };
  let motion: TopSample[] = [];
  let time: number | null = null; // s of real motion; null: the finished picture

  const last = () => motion[motion.length - 1];

  const drawTop = (now: TopSample): void => {
    const frame = axes(now.tilt, now.azimuth);
    const centre = along(TIP, frame.axle, TOP.length * SCALE);
    const radius = TOP.radius * SCALE;
    // the disc hides the cone or the other way round, depending on which side the camera sees
    const above = view.at(along(TIP, frame.axle, 1)).depth > view.at(TIP).depth ? 1 : -1;
    for (let i = 0; i < SECTORS; i += 1) {
      const a = rimPoint(centre, frame, radius, now.turn + (2 * Math.PI * i) / SECTORS);
      const b = rimPoint(centre, frame, radius, now.turn + (2 * Math.PI * (i + 1)) / SECTORS);
      const near = (view.at(a).depth - view.at(centre).depth) / radius;
      view.face([TIP, a, b], shade('#7c3aed', 0.75 + 0.3 * near));
      view.face([centre, a, b], i === 0 ? '#facc15' : i % 2 ? '#a78bfa' : '#8b5cf6', { bias: 200 * above });
    }
    view.line([centre, along(TIP, frame.axle, STEM)], COLORS.axle, 4, { bias: 400 * above });
  };

  const draw = (): Readout => {
    const end = last();
    const index = time === null ? motion.length - 1 : Math.min(motion.length - 1, Math.round((time / end.time) * (motion.length - 1)));
    const now = motion[index];
    const omega = rpmToRad(v.spin);
    const steady = topSteadyRate(omega, v.tilt * DEG);
    const fallen = end.tilt >= TOP_FALLEN;
    const most = Math.max(...motion.map((sample) => sample.tilt)) / DEG;
    const least = Math.min(...motion.map((sample) => sample.tilt)) / DEG;
    const mean = end.azimuth / end.time;
    const minimum = (topMinimumSpin(v.tilt * DEG) * 60) / (2 * Math.PI);

    kit.clear();
    const floor = circle([0, -2, 0], 96);
    view.face(floor, '#1e293b', { bias: -900, stroke: '#475569' });
    const trace = motion.slice(0, index + 1).filter((_, i) => i % 4 === 0 || i === index);
    view.line(trace.map((sample) => along(TIP, axes(sample.tilt, sample.azimuth).axle, STEM)), COLORS.trace, 1.6, { bias: 900 });
    drawTop(now);
    view.ball(along(TIP, axes(now.tilt, now.azimuth).axle, STEM), 3, COLORS.trace, { bias: 950 });
    view.paint(kit.layer);

    const gx = (t: number) => GRAPH.x + (t / DURATION) * GRAPH.width;
    const gy = (degrees: number) => GRAPH.y + GRAPH.height * (1 - degrees / GRAPH.max);
    kit.text(GRAPH.x - 18, GRAPH.y - 22, 'Kemiringan (°)', 'k-strong');
    for (const mark of [0, 20, 40, 60]) {
      kit.line(GRAPH.x, gy(mark), GRAPH.x + GRAPH.width, gy(mark), '#334155', 1);
      kit.text(GRAPH.x - 5, gy(mark) + 3.5, String(mark), 'k-muted', 'end');
    }
    kit.line(GRAPH.x, gy(TOP_FALLEN / DEG), GRAPH.x + GRAPH.width, gy(TOP_FALLEN / DEG), COLORS.weight, 1, '3 3');
    kit.text(GRAPH.x + GRAPH.width, gy(TOP_FALLEN / DEG) + 12, 'menyentuh lantai', 'k-muted', 'end');
    for (const mark of [0, 1, 2]) kit.text(gx(mark), GRAPH.y + GRAPH.height + 14, String(mark), 'k-muted', 'middle');
    kit.text(GRAPH.x + GRAPH.width / 2, GRAPH.y + GRAPH.height + 27, 'waktu (s)', 'k-muted', 'middle');
    const curve = motion.slice(0, index + 1).map((sample) => `${gx(sample.time).toFixed(1)} ${gy(sample.tilt / DEG).toFixed(1)}`);
    if (curve.length > 1) kit.path(`M ${curve.join(' L ')}`, COLORS.trace, 1.6);
    kit.circle(gx(now.time), gy(now.tilt / DEG), 3.5, '#ffffff', '#0f172a');

    kit.text(12, 18, `Gasing ${formatNumber(v.spin, 0)} putaran/menit`, 'k-strong');
    kit.text(388, 18, `t = ${formatFixed(now.time, 2)} s (diperlambat 5×)`, 'k-text', 'end');
    const status = fallen ? 'Terlalu lambat: gasing jatuh' : most - least < 0.05 ? 'Presesi mulus tanpa nutasi' : `Nutasi: miring ${formatFixed(least, 1)}° sampai ${formatFixed(most, 1)}°`;
    kit.text(200, 270, status, 'k-strong', 'middle', fallen ? COLORS.weight : COLORS.trace);
    kit.text(200, 287, 'Geser gambar untuk memutar. Garis kuning: jejak ujung atas gasing.', 'k-muted', 'middle');
    return {
      formulaHtml: `Ω ≈ m g l / (I₃ ω) = <b>${formatFixed(topPrecession(omega), 2)} rad/s</b>; hasil simulasi rata-rata <b>${fallen ? 'jatuh' : `${formatFixed(mean, 2)} rad/s`}</b>`,
      items: [
        { label: 'Momentum sudut putaran (I₃ ω)', value: formatFixed(TOP_SPIN_INERTIA * omega * 1000, 2), unit: 'g·m²/s' },
        { label: 'Presesi mulus pada kemiringan ini', value: steady === null ? 'tidak mungkin' : formatFixed(steady, 2), unit: steady === null ? '' : 'rad/s' },
        { label: 'Putaran minimum untuk presesi mulus', value: formatNumber(minimum, 0), unit: 'putaran/menit' },
        { label: fallen ? 'Menyentuh lantai setelah' : 'Rentang kemiringan', value: fallen ? formatFixed(end.time, 2) : `${formatFixed(least, 1)}–${formatFixed(most, 1)}`, unit: fallen ? 's' : '°' },
      ],
      note: `Gasing contoh: cakram 100 g berjari-jari 3 cm, 4 cm dari ujungnya. Ujung dianggap tidak bergeser dan tidak ada gesekan.${v.start === 'steady' && steady === null ? ' Pada putaran ini tidak ada laju presesi yang mulus, jadi gasing dilepas dari diam.' : ''}`,
      done: time !== null && time >= end.time,
    };
  };

  return {
    update(values) {
      v = values;
      const omega = rpmToRad(v.spin);
      motion = topMotion(omega, v.tilt * DEG, v.start === 'steady' ? (topSteadyRate(omega, v.tilt * DEG) ?? 0) : 0, DURATION);
      time = null;
      return draw();
    },
    tick(dt) {
      if (time === null || time >= last().time) time = 0;
      time = Math.min(last().time, time + dt * SLOW_MOTION);
      return draw();
    },
    reset() {
      time = null;
      orbit.reset();
      draw();
    },
    destroy: kit.destroy,
  };
}
