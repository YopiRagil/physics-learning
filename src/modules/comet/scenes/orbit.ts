// Dasar level: a comet on its long orbit; it grows a tail and races only near the Sun.
import { orbitOf, placeOf, speedAt } from '../../../core/physics/comet';
import { formatFixed, formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera, type Vec3 } from '../../../core/view3d';
import { axes, COLORS, niceMax, stage } from './view';

interface Values {
  near: number; // au
  far: number; // au
  place: number; // degrees, eccentric anomaly
}

const PLAY = 14;
const GRAPH = { x: 276, y: 66, width: 108, height: 130 };

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 124, cy: 146, scale: 1, yaw: 0.25, pitch: 0.75 };
  const { kit, view, svg } = stage(host, 'Komet bergerak pada orbit lonjong mengelilingi Matahari dengan ekor yang menjauhi Matahari, dan grafik kelajuan terhadap jarak', camera);
  const orbit = attachOrbit(svg, camera, () => draw());
  let v: Values = { near: 0.59, far: 35.1, place: 20 };
  let played: number | null = null;

  const draw = (): Readout => {
    const turn = played === null ? 0 : played / PLAY;
    const anomaly = ((v.place / 360 + turn) % 1) * 2 * Math.PI;
    const orbit = orbitOf(v.near, v.far);
    const now = placeOf(orbit, anomaly);
    const speed = speedAt(now.r, orbit.a);

    kit.clear();
    const px = 98 / orbit.a;
    const shift = orbit.a * orbit.e; // centres the ellipse
    const at = (x: number, y: number): Vec3 => [(x + shift) * px, 0, -y * px];
    const ring = (r: number) => Array.from({ length: 61 }, (_, i) => at(r * Math.cos((i * Math.PI) / 30), r * Math.sin((i * Math.PI) / 30)));
    view.line(ring(1), COLORS.earth, 1.3, { bias: -100 });
    if (5.2 * px < 60) view.line(ring(5.2), COLORS.jupiter, 1.1, { bias: -100 });
    view.line(Array.from({ length: 91 }, (_, i) => placeOf(orbit, (i * Math.PI) / 45)).map((p) => at(p.x, p.y)), COLORS.orbit, 1.4, { dash: '4 3', bias: -90 });
    view.ball(at(0, 0), px < 14 ? 3.4 : 6, COLORS.sun, { bias: 10 });
    const comet = at(now.x, now.y);
    // the tail is drawn far longer than to scale, so it can be seen
    const long = now.r < 3 ? 14 + 42 * (1 - now.r / 3) : 0;
    const [dx, dz] = [now.x / now.r, -now.y / now.r];
    if (long > 0) {
      view.face([[comet[0] - dz * 2, 0, comet[2] + dx * 2], [comet[0] + dx * long - dz * 7, 0, comet[2] + dz * long + dx * 7], [comet[0] + dx * long + dz * 7, 0, comet[2] + dz * long - dx * 7], [comet[0] + dz * 2, 0, comet[2] - dx * 2]], COLORS.ion, { opacity: 0.5, bias: 5 });
    }
    view.ball(comet, 3.4, COLORS.ice, { bias: 20 });
    view.label(at(0, 0), 'k-text', 'Matahari', { dy: 22, fill: COLORS.sun });
    view.paint(kit.layer);

    const yMax = niceMax(speedAt(v.near, orbit.a));
    const { X, Y } = axes(kit, GRAPH, niceMax(v.far), yMax, 'jarak (au)', 'laju (km/s)');
    kit.path(`M ${Array.from({ length: 121 }, (_, i) => v.near + (v.far - v.near) * (i / 120) ** 3).map((r) => `${X(r).toFixed(1)} ${Y(speedAt(r, orbit.a)).toFixed(1)}`).join(' L ')}`, COLORS.sun, 2.2);
    kit.circle(X(now.r), Y(speed), 4.5, '#ffffff', '#0f172a');

    const years = now.years;
    kit.text(12, 18, `Laju ${formatFixed(speed, 1)} km/s`, 'k-strong', 'start', COLORS.sun);
    kit.text(388, 18, `satu putaran ${formatFixed(orbit.period, orbit.period < 20 ? 1 : 0)} tahun`, 'k-strong', 'end');
    kit.text(12, 34, `${formatNumber(now.r, 1)} au dari Matahari`, 'k-text');
    kit.text(200, 256, `${formatFixed(years, 1)} tahun setelah titik terdekat`, 'k-text', 'middle');
    kit.text(200, 272, long > 0 ? 'Dekat Matahari: es menguap dan ekor terbentuk' : 'Jauh dari Matahari: beku, gelap, dan tanpa ekor', 'k-strong', 'middle', long > 0 ? COLORS.good : COLORS.ion);
    kit.text(200, 288, px * 5.2 < 60 ? 'Lingkaran biru: orbit Bumi. Cokelat: orbit Jupiter.' : 'Lingkaran biru: orbit Bumi.', 'k-muted', 'middle');
    return {
      formulaHtml: `a = (${formatNumber(v.near, 2)} + ${formatNumber(v.far, 1)}) / 2 = ${formatNumber(orbit.a, 2)} au, T = a<sup>3/2</sup> = <b>${formatFixed(orbit.period, 1)} tahun</b>`,
      items: [
        { label: 'Laju di titik terdekat', value: formatFixed(speedAt(v.near, orbit.a), 1), unit: 'km/s' },
        { label: 'Laju di titik terjauh', value: formatFixed(speedAt(v.far, orbit.a), 1), unit: 'km/s' },
        { label: 'Eksentrisitas', value: formatFixed(orbit.e, 3) },
      ],
      note: 'Tarikan planet diabaikan. Ekor, Matahari, dan komet digambar jauh lebih besar daripada skala. Animasi diputar lebih lambat di dekat Matahari; lihat tahunnya. Jarak 3 au untuk munculnya ekor adalah patokan kasar.',
      done: played !== null && played >= PLAY,
    };
  };

  return {
    update(values) {
      v = values;
      played = null;
      return draw();
    },
    tick(dt) {
      if (played === null || played >= PLAY) played = 0;
      played = Math.min(PLAY, played + dt);
      return draw();
    },
    reset() {
      played = null;
      orbit.reset();
      draw();
    },
    destroy: kit.destroy,
  };
}
