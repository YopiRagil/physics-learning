// Lanjut level: a thrown ball with and without air, side by side. With drag the path is lopsided, shorter, and 45 degrees is no longer best.
import { bestAngle, circleArea, flight, flightRange, GRAVITY, SPHERE_CD, terminalSpeed, vacuumRange, type FlightPoint } from '../../../core/physics/air-drag';
import { formatFixed, formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera, type Vec3 } from '../../../core/view3d';
import { COLORS, niceMax, stage } from './view';

interface Values {
  speed: number;
  angle: number;
  ball: 'pingpong' | 'football' | 'shot';
}

const BALLS = {
  pingpong: { name: 'Bola tenis meja', mass: 0.0027, diameter: 0.04, color: '#f8fafc', size: 3.5 },
  football: { name: 'Sepak bola', mass: 0.43, diameter: 0.22, color: '#f97316', size: 6 },
  shot: { name: 'Peluru tolak peluru', mass: 7.26, diameter: 0.12, color: '#94a3b8', size: 5 },
};
const DEG = Math.PI / 180;
const FIELD = { width: 300, height: 165, depth: 34 };

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 200, cy: 218, scale: 1, yaw: 0.12, pitch: 0.22 };
  const { kit, view, svg } = stage(host, 'Lintasan bola dengan hambatan udara dan lintasan tanpa udara di atas lapangan', camera);
  const orbit = attachOrbit(svg, camera, () => draw());
  let v: Values = { speed: 25, angle: 45, ball: 'football' };
  let path: FlightPoint[] = [];
  let terminal = 1;
  let best = 0;
  let time: number | null = null; // null: the finished picture

  const vacuumEnd = () => (2 * v.speed * Math.sin(v.angle * DEG)) / GRAVITY;

  const draw = (): Readout => {
    const ball = BALLS[v.ball];
    const range = flightRange(path);
    const free = vacuumRange(v.speed, v.angle * DEG);
    const end = path[path.length - 1];
    const top = Math.max(...path.map((p) => p.y));
    const freeTop = (v.speed * Math.sin(v.angle * DEG)) ** 2 / (2 * GRAVITY);
    const now = time ?? vacuumEnd();
    const field = niceMax(free);
    const scale = Math.min(FIELD.width / field, FIELD.height / freeTop);
    const left = (-field * scale) / 2; // the picture turns about the middle of the field
    const at = (x: number, y: number, z = 0): Vec3 => [left + x * scale, y * scale + 2, z];
    const freeAt = (t: number) => at(v.speed * Math.cos(v.angle * DEG) * t, v.speed * Math.sin(v.angle * DEG) * t - 0.5 * GRAVITY * t * t);

    kit.clear();
    const [z0, z1] = [-FIELD.depth, FIELD.depth];
    view.face([[left - 14, 0, z0], [14 - left, 0, z0], [14 - left, 0, z1], [left - 14, 0, z1]], COLORS.ground, { bias: -500 });
    for (const part of [0, 0.25, 0.5, 0.75, 1]) {
      const x = left + field * part * scale;
      view.line([[x, 0.5, z0], [x, 0.5, z1]], '#4b7a5c', 1, { bias: -400 });
      if (view.at([x, 0, z1]).y < 243) view.label([x, 0, z1], 'k-muted', `${formatNumber(field * part, 1)} m`, { dy: 13 });
    }
    const until = Math.min(now, vacuumEnd());
    view.line(Array.from({ length: 41 }, (_, i) => freeAt((until * i) / 40)), COLORS.vacuum, 1.6, { dash: '5 4' });
    const index = Math.min(path.length - 1, Math.round(now / 0.01));
    const flown = path.slice(0, index + 1).filter((_, i) => i % 4 === 0 || i === index);
    view.line(flown.map((p) => at(p.x, p.y)), COLORS.air, 2.2);
    // shadow on the field
    view.line(flown.map((p): Vec3 => [left + p.x * scale, 0.8, 0]), '#0f172a', 2, { opacity: 0.6, bias: -300 });
    view.ball(freeAt(until), ball.size, COLORS.vacuum, { bias: 50 });
    view.ball(at(path[index].x, path[index].y), ball.size, ball.color, { bias: 60 });
    view.paint(kit.layer);

    kit.text(12, 18, `${ball.name}, ${v.speed} m/s, ${v.angle}°`, 'k-strong');
    kit.text(388, 18, `t = ${formatFixed(Math.min(now, vacuumEnd()), 2)} s`, 'k-text', 'end');
    kit.line(12, 32, 32, 32, COLORS.air, 2.2);
    kit.text(38, 36, `di udara: ${formatFixed(range, 1)} m`, 'k-text');
    kit.line(200, 32, 220, 32, COLORS.vacuum, 1.6, '5 4');
    kit.text(226, 36, `tanpa udara: ${formatFixed(free, 1)} m`, 'k-text');
    kit.text(200, 272, `Udara memangkas jarak ${formatNumber(100 * (1 - range / free), 0)}%. Sudut terbaik di udara ${formatFixed(best / DEG, 1)}°`, 'k-strong', 'middle');
    kit.text(200, 288, 'Geser gambar untuk memutar. Ukuran bola tidak berskala.', 'k-muted', 'middle');
    return {
      formulaHtml: `a = g − (g / v<sub>t</sub>²) v v⃗, v<sub>t</sub> = √(2 m g / (ρ C<sub>d</sub> A)) = <b>${formatFixed(terminal, 2)} m/s</b>`,
      items: [
        { label: 'Jarak di udara', value: formatFixed(range, 2), unit: 'm' },
        { label: 'Jarak tanpa udara', value: formatFixed(free, 2), unit: 'm' },
        { label: 'Tinggi maksimum di udara; tanpa udara', value: `${formatFixed(top, 2)}; ${formatFixed(freeTop, 2)}`, unit: 'm' },
        { label: 'Lama terbang di udara; tanpa udara', value: `${formatFixed(end.time, 2)}; ${formatFixed(vacuumEnd(), 2)}`, unit: 's' },
        { label: 'Sudut dengan jarak terjauh di udara', value: formatFixed(best / DEG, 1), unit: '°' },
      ],
      note: `Bola tidak berputar, dilempar dari permukaan tanah, tanpa angin. Koefisien hambat ${formatNumber(SPHERE_CD)} dianggap tetap; pada bola sungguhan nilainya bisa turun pada kelajuan tinggi.`,
      done: time !== null && time >= vacuumEnd(),
    };
  };

  return {
    update(values) {
      v = values;
      const { mass, diameter } = BALLS[v.ball];
      terminal = terminalSpeed(mass, SPHERE_CD * circleArea(diameter));
      path = flight(v.speed, v.angle * DEG, terminal);
      best = bestAngle(v.speed, terminal);
      time = null;
      return draw();
    },
    tick(dt) {
      if (time === null || time >= vacuumEnd()) time = 0;
      time = Math.min(vacuumEnd(), time + dt);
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
