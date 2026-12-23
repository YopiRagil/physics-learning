// Dasar level: the orbit is an ellipse and the line to the Sun sweeps equal areas in equal times.
import { ellipseArea, periodOf, placeAt, speedAt } from '../../../core/physics/kepler';
import { formatFixed, formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera, type Vec3 } from '../../../core/view3d';
import { axes, COLORS, niceMax, stage } from './view';

interface Values {
  a: number; // au
  e: number;
  place: number; // % of the period since the nearest point
}

const PLAY = 12;
const PARTS = 12;
const GRAPH = { x: 276, y: 66, width: 108, height: 130 };

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 124, cy: 150, scale: 1, yaw: 0.2, pitch: 0.85 };
  const { kit, view, svg } = stage(host, 'Planet pada orbit elips dengan tiga juring yang luasnya sama, dan grafik kelajuan terhadap waktu', camera);
  const orbit = attachOrbit(svg, camera, () => draw());
  let v: Values = { a: 1, e: 0.5, place: 15 };
  let played: number | null = null;

  const draw = (): Readout => {
    const share = (v.place / 100 + (played ?? 0) / PLAY) % 1;
    const now = placeAt(v.a, v.e, share);
    const speed = speedAt(now.r, v.a);
    const period = periodOf(v.a);
    const [nearest, farthest] = [v.a * (1 - v.e), v.a * (1 + v.e)];
    const piece = ellipseArea(v.a, v.e) / PARTS;

    kit.clear();
    const px = 92 / v.a;
    const at = (x: number, y: number): Vec3 => [(x + v.a * v.e) * px, 0, -y * px];
    const on = (s: number) => {
      const p = placeAt(v.a, v.e, s);
      return at(p.x, p.y);
    };
    const wedge = (from: number) => [at(0, 0), ...Array.from({ length: 25 }, (_, i) => on(from + i / 24 / PARTS))];
    view.line(Array.from({ length: 121 }, (_, i) => on(i / 120)), COLORS.orbit, 1.6, { bias: -100 });
    view.line([at(nearest, 0), at(-farthest, 0)], COLORS.muted, 0.8, { dash: '3 4', bias: -120 });
    // the same time, one twelfth of a turn, near and far
    view.face(wedge(-0.5 / PARTS), COLORS.near, { opacity: 0.55, bias: -80 });
    view.face(wedge(0.5 - 0.5 / PARTS), COLORS.far, { opacity: 0.55, bias: -80 });
    view.face(wedge(share - 1 / PARTS), COLORS.sweep, { opacity: 0.6, bias: -70 });
    view.ball(at(0, 0), 7, COLORS.sun, { bias: 10 });
    view.ball(at(-2 * v.a * v.e, 0), 1.6, COLORS.muted, { bias: 0 });
    const next = on(share + 0.002);
    const here = at(now.x, now.y);
    const step = Math.hypot(next[0] - here[0], next[2] - here[2]);
    const long = 12 + (22 * speed) / speedAt(nearest, v.a);
    view.arrow(here, [here[0] + ((next[0] - here[0]) / step) * long, 0, here[2] + ((next[2] - here[2]) / step) * long], COLORS.arrow, 2.6, { bias: 30 });
    view.ball(here, 5, COLORS.planet, { bias: 40 });
    view.paint(kit.layer);

    const top = niceMax(speedAt(nearest, v.a));
    const { X, Y } = axes(kit, GRAPH, 100, top, 'waktu (% periode)', 'laju (km/s)');
    kit.path(`M ${Array.from({ length: 101 }, (_, i) => `${X(i).toFixed(1)} ${Y(speedAt(placeAt(v.a, v.e, i / 100).r, v.a)).toFixed(1)}`).join(' L ')}`, COLORS.planet, 2.2);
    kit.circle(X(share * 100), Y(speed), 4.5, '#ffffff', '#0f172a');

    kit.text(12, 18, `Laju ${formatFixed(speed, 1)} km/s`, 'k-strong', 'start', COLORS.planet);
    kit.text(388, 18, `periode ${formatNumber(period, 2)} tahun`, 'k-strong', 'end');
    kit.text(12, 34, `${formatFixed(now.r, 2)} au dari Matahari`, 'k-text');
    kit.text(200, 256, `Tiap juring: ${formatNumber(piece, 3)} au² dalam 1/${PARTS} periode`, 'k-text', 'middle', COLORS.sweep);
    kit.text(200, 272, v.e < 0.02 ? 'Orbit bundar: lajunya selalu sama' : now.r < v.a ? 'Dekat Matahari: planet bergerak lebih cepat' : 'Jauh dari Matahari: planet bergerak lebih lambat', 'k-strong', 'middle', COLORS.good);
    kit.text(200, 288, 'Jingga, ungu, dan hijau: luas sama, waktu sama.', 'k-muted', 'middle');
    return {
      formulaHtml: `luas juring = π a b / ${PARTS} = π × ${formatNumber(v.a, 2)} × ${formatNumber(v.a * Math.sqrt(1 - v.e * v.e), 3)} / ${PARTS} = <b>${formatNumber(piece, 3)} au²</b>`,
      items: [
        { label: 'Laju di titik terdekat', value: formatFixed(speedAt(nearest, v.a), 1), unit: 'km/s' },
        { label: 'Laju di titik terjauh', value: formatFixed(speedAt(farthest, v.a), 1), unit: 'km/s' },
        { label: 'Jarak terdekat / terjauh', value: `${formatNumber(nearest, 2)} / ${formatNumber(farthest, 2)}`, unit: 'au' },
      ],
      note: 'Orbit digambar seukuran layar, berapa pun panjangnya. Matahari dan planet diperbesar. Titik kecil adalah fokus kedua elips; di sana tidak ada apa-apa. Tarikan planet lain diabaikan.',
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
