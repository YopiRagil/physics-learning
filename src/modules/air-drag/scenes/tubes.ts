// Dasar level: the same ball dropped in a tube with air and in a tube without air. Exact solution for quadratic drag.
import { circleArea, fallDistance, fallSpeed, fallTime, GRAVITY, SPHERE_CD, terminalSpeed, vacuumTime } from '../../../core/physics/air-drag';
import { formatFixed, formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera } from '../../../core/view3d';
import { axes, COLORS, niceMax, stage } from './view';

interface Values {
  mass: number;
  diameter: number;
  height: number;
}

const TUBE = { radius: 30, height: 176, apart: 47 };
const FLASHES = 9;
const GRAPH = { x: 268, y: 62, width: 118, height: 142 };

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 112, cy: 226, scale: 1, yaw: 0.25, pitch: 0.2 };
  const { kit, view, svg } = stage(host, 'Dua tabung tinggi: bola jatuh di udara dan bola yang sama jatuh di ruang hampa, dengan grafik kelajuannya', camera);
  const orbit = attachOrbit(svg, camera, () => draw());
  let v: Values = { mass: 0.45, diameter: 22, height: 50 };
  let time: number | null = null; // s of real motion; null: the finished picture

  const solve = () => {
    const terminal = terminalSpeed(v.mass, SPHERE_CD * circleArea(v.diameter / 100));
    return { terminal, air: fallTime(terminal, v.height), vacuum: vacuumTime(v.height) };
  };
  /** Playback speed: short falls in slow motion, very long ones faster. */
  const pace = (total: number) => (total < 3 ? 0.5 : total > 12 ? Math.ceil(total / 10) : 1);

  const draw = (): Readout => {
    const { terminal, air, vacuum } = solve();
    const now = time ?? air;
    const airNow = Math.min(now, air);
    const vacuumNow = Math.min(now, vacuum);
    const radius = 4 + (v.diameter / 50) * 12;
    const level = (fallen: number) => radius + (TUBE.height - 2 * radius) * (1 - Math.min(1, fallen / v.height));
    const inAir = (t: number) => fallDistance(terminal, t);
    const inVacuum = (t: number) => 0.5 * GRAVITY * t * t;

    kit.clear();
    for (const [x, name, color, fallen, until] of [
      [-TUBE.apart, 'berisi udara', COLORS.air, inAir, airNow],
      [TUBE.apart, 'hampa udara', COLORS.vacuum, inVacuum, vacuumNow],
    ] as const) {
      view.cylinder([x, -5, 0], TUBE.radius + 5, 5, '#475569');
      view.cylinder([x, 0, 0], TUBE.radius, TUBE.height, x < 0 ? '#1e4a6b' : '#334155', { opacity: 0.45 });
      // flashes at equal times: growing gaps mean speeding up, equal gaps mean constant speed
      const flash = air / FLASHES;
      for (let k = 0; k * flash < until - 1e-9; k += 1) view.ball([x, level(fallen(k * flash)), 0], radius, COLORS.ball, { opacity: 0.22, bias: 60 });
      view.ball([x, level(fallen(until)), 0], radius, COLORS.ball, { bias: 120 });
      view.label([x, TUBE.height, 0], 'k-text', name, { dy: -17, fill: color });
    }
    view.paint(kit.layer);

    const { X, Y } = axes(kit, GRAPH, niceMax(air), niceMax(Math.max(fallSpeed(terminal, air), GRAVITY * vacuum)), 'waktu (s)', 'kelajuan (m/s)');
    if (terminal <= niceMax(Math.max(fallSpeed(terminal, air), GRAVITY * vacuum))) kit.line(GRAPH.x, Y(terminal), GRAPH.x + GRAPH.width, Y(terminal), COLORS.air, 1, '3 3');
    kit.line(X(0), Y(0), X(vacuumNow), Y(GRAVITY * vacuumNow), COLORS.vacuum, 2);
    const curve = Array.from({ length: 61 }, (_, i) => (airNow * i) / 60).map((t) => `${X(t).toFixed(1)} ${Y(fallSpeed(terminal, t)).toFixed(1)}`);
    kit.path(`M ${curve.join(' L ')}`, COLORS.air, 2);
    kit.circle(X(vacuumNow), Y(GRAVITY * vacuumNow), 3.5, COLORS.vacuum, '#0f172a');
    kit.circle(X(airNow), Y(fallSpeed(terminal, airNow)), 3.5, COLORS.air, '#0f172a');

    const speed = pace(air);
    kit.text(12, 18, `Jatuh dari ${v.height} m`, 'k-strong');
    kit.text(388, 18, `t = ${formatFixed(now, 2)} s${speed === 1 ? '' : speed < 1 ? ' (diperlambat 2×)' : ` (dipercepat ${speed}×)`}`, 'k-text', 'end');
    kit.text(200, 272, `Di udara ${formatFixed(air, 2)} s, di ruang hampa ${formatFixed(vacuum, 2)} s`, 'k-strong', 'middle');
    kit.text(200, 288, 'Bola pudar: posisi tiap selang waktu yang sama. Geser gambar untuk memutar.', 'k-muted', 'middle');
    return {
      formulaHtml: `v<sub>t</sub> = √(2 m g / (ρ C<sub>d</sub> A)) = <b>${formatFixed(terminal, 2)} m/s</b>`,
      items: [
        { label: 'Kecepatan terminal di udara', value: formatFixed(terminal, 2), unit: 'm/s' },
        { label: 'Kelajuan saat tiba, di udara', value: formatFixed(fallSpeed(terminal, air), 2), unit: 'm/s' },
        { label: 'Kelajuan saat tiba, di ruang hampa', value: formatFixed(GRAVITY * vacuum, 2), unit: 'm/s' },
        { label: 'Terlambat karena udara', value: formatFixed(air - vacuum, 2), unit: 's' },
      ],
      note: `Udara 1,225 kg/m³ dan koefisien hambat bola ${formatNumber(SPHERE_CD)} dianggap tetap. Ukuran bola di gambar tidak berskala dengan tinggi tabung.`,
      done: time !== null && time >= air,
    };
  };

  return {
    update(values) {
      v = values;
      time = null;
      return draw();
    },
    tick(dt) {
      const { air } = solve();
      if (time === null || time >= air) time = 0;
      time = Math.min(air, time + dt * pace(air));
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
