// Dasar level: which wind lifts a kite, and the four forces on it while a person holds the line.
import { kiteForces, lineBalance, minimumWind, TAIL } from '../../../core/physics/kite';
import { formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera, type Vec3 } from '../../../core/view3d';
import { axes, COLORS, drawKite, drawWind, niceMax, scatter, stage } from './view';

interface Values {
  wind: number; // m/s
  run: number; // m/s
  mass: number; // g
  area: number; // m^2
}

const GRAPH = { x: 276, y: 66, width: 108, height: 130 };
const ANGLE = 20; // degrees between the sail and the wind

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 122, cy: 168, scale: 1, yaw: -0.5, pitch: 0.3 };
  const { kit, view, svg } = stage(host, 'Orang memegang tali layang-layang yang terbang ditiup angin, dengan panah gaya angkat, dorongan angin, berat, dan tarikan tali', camera);
  const orbit = attachOrbit(svg, camera, () => draw());
  let v: Values = { wind: 4, run: 0, mass: 100, area: 0.3 };
  let time = 0;

  const draw = (): Readout => {
    const air = v.wind + v.run;
    const f = kiteForces(air, v.area, v.mass / 1000, ANGLE);
    const line = lineBalance(f);
    const least = minimumWind(v.area, v.mass / 1000, ANGLE);

    kit.clear();
    const droop = air > 0 ? Math.atan2(TAIL.mass * 9.8, 0.5 * 1.225 * air * air * TAIL.dragArea) : 1.2;
    const floor = -58;
    view.face([[-96, floor, -48], [96, floor, -48], [96, floor, 48], [-96, floor, 48]], COLORS.ground, { bias: -600 });
    const step = time * v.run * 14;
    for (let i = 0; i < 26; i += 1) {
      const x = -94 + ((scatter(i, 5) * 188 + step) % 188);
      const z = -45 + scatter(i, 6) * 90;
      view.line([[x - 1.5, floor + 5, z], [x, floor, z], [x + 1.5, floor + 5, z]], '#84cc16', 1.1, { bias: -500 });
    }
    // the flyer; when running, the feet swing and the ground slides back
    const px = -70;
    const swing = v.run > 0 ? Math.sin(time * (3 + v.run * 2.5)) * 6 : 2.5;
    view.line([[px - swing, floor, 3], [px, floor + 13, 1]], '#1e3a8a', 4, { bias: 10 });
    view.line([[px + swing, floor, -3], [px, floor + 13, -1]], '#1e40af', 4, { bias: 5 });
    view.cylinder([px, floor + 12, 0], 4.5, 15, '#2563eb', { bias: 12 });
    view.ball([px, floor + 33, 0], 5.5, '#d6a37a', { bias: 14 });
    const hand: Vec3 = [px + 12, floor + 28, 2];
    view.line([[px + 2, floor + 24, 3], hand], '#d6a37a', 3, { bias: 20 });

    const height = 48 + 34 * Math.sqrt(v.area / 0.6); // px, larger than to scale
    const rise = time > 0 ? 1 - Math.exp(-time * 1.2) : 1;
    const flutter = line ? Math.sin(time * 5) * 0.8 : 0;
    const beta = line ? (line.angle * rise * Math.PI) / 180 : 0;
    const knot: Vec3 = line ? [hand[0] + 98 * Math.cos(beta), hand[1] + 98 * Math.sin(beta) + flutter, 0] : [8, floor + 3, 0];
    const on = drawKite(view, { knot, angle: line ? ANGLE : 4, height, at: 0.15, tail: 34, droop: line ? droop : 0.02, time: air > 0 ? time : 0, floor });
    if (line) view.line([hand, knot], COLORS.line, 1.2, { bias: 15 });
    else view.line([hand, [px + 40, floor + 6, 1], knot], COLORS.line, 1.2, { bias: 15 });
    drawWind(view, time * air * 14, air, -44, 92, knot[1], knot[0] + 20, line ? 14 : 0);
    // arrow length grows with the square root of the force, so that a small weight stays visible
    const largest = Math.max(f.lift, f.weight, line?.tension ?? 0);
    const size = (force: number) => 38 * Math.sqrt(force / largest);
    const middle = on(0.3);
    const to = (dx: number, dy: number): Vec3 => [middle[0] + dx, middle[1] + dy, middle[2]];
    if (f.lift > 0) view.arrow(middle, to(0, size(f.lift)), COLORS.lift, 4.5, { bias: 300 });
    if (f.drag > 0) view.arrow(middle, to(size(f.drag), 0), COLORS.drag, 4.5, { bias: 300 });
    view.arrow(middle, to(0, -size(f.weight)), COLORS.weight, 4.5, { bias: 300 });
    if (line) view.arrow(knot, [knot[0] - size(line.tension) * Math.cos(beta), knot[1] - size(line.tension) * Math.sin(beta), knot[2]], COLORS.pull, 4.5, { bias: 300 });
    view.paint(kit.layer);
    [['angkat', COLORS.lift], ['dorong', COLORS.drag], ['berat', COLORS.weight], ['tali', COLORS.pull]].forEach(([name, color], i) => {
      kit.rect(12, 45 + i * 13, 8, 8, color);
      kit.text(24, 53 + i * 13, name, 'k-text');
    });

    const top = niceMax(Math.max(3 * f.weight, 1.25 * f.lift));
    const { X, Y } = axes(kit, GRAPH, 14, top, 'laju udara (m/s)', 'gaya (N)');
    const curve = Array.from({ length: 141 }, (_, i) => i / 10).map((speed) => [speed, kiteForces(speed, v.area, v.mass / 1000, ANGLE).lift]).filter(([, lift]) => lift <= top);
    kit.path(`M ${curve.map(([speed, lift]) => `${X(speed).toFixed(1)} ${Y(lift).toFixed(1)}`).join(' L ')}`, COLORS.lift, 2);
    kit.line(276, Y(f.weight), 384, Y(f.weight), COLORS.weight, 1.5, '4 3');
    kit.circle(X(air), Y(f.lift), 4.5, '#ffffff', '#0f172a');
    kit.text(326, 240, 'hijau: angkat, merah: berat', 'k-muted', 'middle');

    kit.text(12, 18, `Udara lewat ${formatNumber(air, 1)} m/s`, 'k-strong');
    kit.text(388, 18, `perlu lebih dari ${formatNumber(least, 1)} m/s`, 'k-strong', 'end', line ? COLORS.good : COLORS.warn);
    kit.text(12, 34, v.run > 0 ? `angin ${formatNumber(v.wind, 1)} + lari ${formatNumber(v.run, 1)} m/s` : 'pemain berdiri diam', 'k-text');
    kit.text(200, 272, air === 0 ? 'Tidak ada udara yang lewat: layang-layang tetap di tanah' : line ? 'Gaya angkat menang: layang-layang naik, tali menahannya' : 'Gaya angkat belum mengalahkan berat: belum bisa naik', 'k-strong', 'middle', line ? COLORS.good : COLORS.warn);
    kit.text(200, 288, 'Layang-layang digambar besar; panjang panah diringkas.', 'k-muted', 'middle');
    return {
      formulaHtml: `terbang bila gaya angkat &gt; berat: <b>${formatNumber(f.lift, 2)} N</b> ${line ? '&gt;' : '&lt;'} <b>${formatNumber(f.weight, 2)} N</b>`,
      items: [
        { label: 'Gaya angkat', value: formatNumber(f.lift, 2), unit: 'N' },
        { label: 'Berat', value: formatNumber(f.weight, 2), unit: 'N' },
        { label: 'Laju udara paling sedikit', value: formatNumber(least, 1), unit: 'm/s' },
      ],
      note: 'Kemiringan layang-layang dianggap tetap 20°. Bentuk, kemiringan, dan massanya contoh. Naiknya di awal hanya gambaran; tempat akhirnya dihitung.',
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
