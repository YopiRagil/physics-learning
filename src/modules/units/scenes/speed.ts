// Menengah level: the same speed in km/h and in m/s. A flag dropped every second shows the way covered in one second.
import { toMetresPerSecond, wayOf } from '../../../core/physics/units';
import { formatFixed, formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera, type Vec3 } from '../../../core/view3d';
import { axes, COLORS, niceMax, stage } from './view';

interface Values {
  speed: number; // km/h
  minutes: number;
}

const SCALE = 1.7; // px per metre
const [LEFT, RIGHT, CAR] = [112, 112, 34];
const GRAPH = { x: 276, y: 66, width: 108, height: 130 };

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 128, cy: 168, scale: 1, yaw: 0.35, pitch: 0.36 };
  const { kit, view, svg } = stage(host, 'Mobil melaju di jalan dengan patok tiap 10 meter dan bendera tiap detik, serta grafik jarak terhadap waktu', camera);
  const orbit = attachOrbit(svg, camera, () => draw());
  let v: Values = { speed: 72, minutes: 5 };
  let time = 0;

  const draw = (): Readout => {
    const perSecond = toMetresPerSecond(v.speed);
    const way = perSecond * time; // m, in real time
    const total = wayOf(v.speed, v.minutes);

    kit.clear();
    view.face([[-LEFT, 0, -17], [RIGHT, 0, -17], [RIGHT, 0, 17], [-LEFT, 0, 17]], COLORS.road, { bias: -300 });
    const at = (metres: number) => CAR + (metres - way) * SCALE;
    for (let m = Math.max(0, Math.ceil((way - (CAR + LEFT) / SCALE) / 10) * 10); at(m) < RIGHT; m += 10) {
      const x = at(m);
      view.line([[x, 0, -22], [x, m % 50 === 0 ? 20 : 10, -22]], '#e2e8f0', m % 50 === 0 ? 2.6 : 1.6, { bias: -100 });
      if (m % 50 === 0) view.label([x, 20, -22], 'k-muted', `${formatNumber(m, 0)} m`, { dy: -5 });
      if (x + 8 < RIGHT) view.line([[x, 0.2, 0], [x + 7, 0.2, 0]], '#e2e8f0', 1.4, { bias: -250 });
    }
    for (let s = Math.floor(time); s >= 0 && at(s * perSecond) > -LEFT; s -= 1) {
      const x = at(s * perSecond);
      view.line([[x, 0, 22], [x, 24, 22]], '#e2e8f0', 1.4, { bias: 90 });
      view.face([[x, 24, 22], [x + 11, 20, 22], [x, 16, 22]], COLORS.flag, { bias: 91 });
      view.label([x, 0, 22], 'k-muted', `${s} s`, { dy: 13 });
    }
    const bodies: [Vec3, Vec3, string][] = [[[CAR + 16, 7, 0], [26, 8, 14], COLORS.car], [[CAR + 14, 14, 0], [14, 7, 12], '#93c5fd']];
    bodies.forEach(([centre, size, color], i) => view.box(centre, size, color, { bias: 20 + i * 5 }));
    for (const x of [CAR + 8, CAR + 24]) view.wheel([x, 3.5, 7.5], 3.5, 2, '#1e293b', { turn: -(way * SCALE) / 3.5, bias: 40 });
    view.paint(kit.layer);

    const yMax = niceMax(Math.max(total, 1) / 1000);
    const { X, Y } = axes(kit, GRAPH, v.minutes, yMax, 'waktu (menit)', 'jarak (km)');
    kit.line(X(0), Y(0), X(v.minutes), Y(total / 1000), COLORS.big, 2.2);
    kit.circle(X(v.minutes), Y(total / 1000), 4.5, '#ffffff', '#0f172a');

    kit.text(12, 18, `${formatNumber(v.speed, 0)} km/jam = ${formatFixed(perSecond, 1)} m/s`, 'k-strong', 'start', COLORS.small);
    kit.text(388, 18, `${formatFixed(time, 1)} s`, 'k-strong', 'end');
    kit.text(12, 34, `sudah ${formatFixed(way, 0)} m`, 'k-text');
    kit.text(200, 256, `Jarak antarbendera ${formatFixed(perSecond, 1)} m`, 'k-strong', 'middle', COLORS.flag);
    kit.text(200, 272, `${formatNumber(v.minutes, 0)} menit menempuh ${formatNumber(total / 1000, 2)} km`, 'k-strong', 'middle', COLORS.big);
    kit.text(200, 288, 'Satu bendera tiap detik, satu patok tiap 10 m.', 'k-muted', 'middle');
    return {
      formulaHtml: `v = ${formatNumber(v.speed, 0)} km/jam × 1.000 m / 3.600 s = ${formatNumber(v.speed, 0)} / 3,6 = <b>${formatFixed(perSecond, 1)} m/s</b>`,
      items: [
        { label: 'Kelajuan', value: formatFixed(perSecond, 2), unit: 'm/s' },
        { label: `Jarak dalam ${formatNumber(v.minutes, 0)} menit`, value: formatNumber(total / 1000, 2), unit: 'km' },
        { label: 'Waktu untuk 1 km', value: formatFixed(1000 / perSecond, 0), unit: 's' },
      ],
      note: 'Mobil bergerak dengan waktu sebenarnya: satu detik di layar sama dengan satu detik. Mobil digambar lebih besar daripada skala jalan.',
    };
  };

  return {
    update(values) {
      v = values;
      return draw();
    },
    tick(dt) {
      time += dt;
      return draw();
    },
    reset() {
      time = 0;
      orbit.reset();
      draw();
    },
    destroy: kit.destroy,
  };
}
