// Dasar level: four rotors push air down; the drone climbs, hovers, sinks, flies ahead or turns.
import { fly, hoverRpm, quadLift, quadThrust, TILT, TOP, type Move } from '../../../core/physics/drone';
import { STANDARD_GRAVITY } from '../../../core/physics/constants';
import { formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera, type Vec3 } from '../../../core/view3d';
import { axes, COLORS, GRAPH, niceMax, placer, quad, ROTORS, round, scatter, stage } from './view';

interface Values {
  move: Move;
  spin: number; // rev/min
  mass: number; // kg
}

const PLAY = 5;
const ARM = 36;
const RADIUS = 21;
const FLOOR = -74;

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 124, cy: 150, scale: 1, yaw: 0.35, pitch: 0.42 };
  const { kit, view, svg } = stage(host, 'Drone dengan empat baling-baling di atas lapangan, dengan panah gaya dan grafik dorongan terhadap putaran', camera);
  const orbit = attachOrbit(svg, camera, () => draw());
  let v: Values = { move: 'level', spin: 6300, mass: 1 };
  let played: number | null = null;

  const draw = (): Readout => {
    const time = played ?? 0;
    const now = fly(v.mass, v.spin, v.move, time);
    const thrust = quadThrust(v.spin);
    const up = quadLift(v.spin, v.move);
    const weight = v.mass * STANDARD_GRAVITY;
    const ratio = up / weight;
    const landed = now.height <= 0;
    const tilt = v.move === 'tilt' && !landed ? TILT : 0;

    kit.clear();
    const y = FLOOR + 14 + (now.height / TOP) * 88;
    const put = placer([0, y, 0], v.move === 'yaw' ? -now.heading : 0, tilt);
    // ground that slides back when the drone flies ahead
    view.face([[-92, FLOOR, -42], [92, FLOOR, -42], [92, FLOOR, 42], [-92, FLOOR, 42]], COLORS.ground, { bias: -900 });
    const slide = now.along * 9;
    for (let i = 0; i < 8; i += 1) {
      const x = ((((i * 23 - slide) % 184) + 184) % 184) - 92;
      view.line([[x, FLOOR, -42], [x, FLOOR, 42]], '#65a30d', 1, { bias: -880, opacity: 0.7 });
      if (i % 2) continue;
      view.line([[x, FLOOR, -38], [x, FLOOR + 9, -38]], '#92400e', 2.5, { bias: -700 });
      view.ball([x, FLOOR + 14, -38], 7, '#4d7c0f', { bias: -690 });
    }
    view.face(Array.from({ length: 20 }, (_, i) => round((i * Math.PI) / 10, 26, FLOOR)), '#1a2e05', { bias: -860, opacity: 0.65 });
    quad(view, put, ARM, RADIUS, landed ? 0 : time * v.spin * 0.0035, [15, 6, 9]);
    // air pushed down below each rotor
    if (!landed) for (let i = 0; i < 32; i += 1) {
      const [a, way] = ROTORS[i % 4];
      const strong = v.move === 'yaw' ? 1 + 0.35 * way : 1;
      const [x, , z] = round(a, ARM);
      const [dx, , dz] = round(scatter(i, 1) * 6.28, RADIUS * 0.75 * Math.sqrt(scatter(i, 2)));
      const drop = 4 + ((scatter(i, 3) * 34 + time * v.spin * 0.012) % 34);
      const long = (3 + 7 * (thrust / STANDARD_GRAVITY)) * strong;
      const [from, to] = [put([x + dx, 4 - drop, z + dz]), put([x + dx, 4 - drop - long, z + dz])];
      if (to[1] > FLOOR) view.line([from, to], COLORS.air, 1.3, { opacity: 0.75 * (1 - drop / 44), bias: 5 });
    }
    const size = (force: number) => 26 * (force / STANDARD_GRAVITY);
    const middle: Vec3 = put([0, 5, 0]);
    if (!landed) {
      const top = put([0, 5 + size(thrust), 0]);
      view.arrow(middle, top, COLORS.lift, 5, { bias: 400 });
    }
    view.arrow([middle[0], middle[1] - 5, middle[2]], [middle[0], middle[1] - 5 - size(weight), middle[2]], COLORS.weight, 5, { bias: 400 });
    view.paint(kit.layer);
    [['dorongan', COLORS.lift], ['berat', COLORS.weight], ['putar kiri', COLORS.left], ['putar kanan', COLORS.right]].forEach(([name, color], i) => {
      kit.circle(16, 49 + i * 13, 4, color);
      kit.text(24, 53 + i * 13, name, 'k-text');
    });

    const most = niceMax(quadThrust(8000));
    const { X, Y } = axes(kit, GRAPH, 8000, most, 'putaran per menit', 'dorong ke atas (N)');
    const list = Array.from({ length: 41 }, (_, i) => i * 200);
    kit.path(`M ${list.map((n) => `${X(n).toFixed(1)} ${Y(quadLift(n, v.move)).toFixed(1)}`).join(' L ')}`, COLORS.lift, 2);
    kit.line(276, Y(weight), 384, Y(weight), COLORS.weight, 1.3, '4 3');
    kit.circle(X(v.spin), Y(up), 4.5, '#ffffff', '#0f172a');
    kit.text(326, 240, 'merah: berat drone', 'k-muted', 'middle');

    const level = Math.abs(ratio - 1) < 0.004;
    const slow = !level && Math.abs(ratio - 1) < 0.03;
    const status = now.height >= TOP ? 'Dorongan menang: drone sampai di batas atas gambar' : landed ? 'Mendarat: dorongannya kalah dari berat'
      : level ? (v.move === 'tilt' ? 'Maju tanpa turun: bagian ke atas masih sama dengan berat' : v.move === 'yaw' ? 'Menoleh di tempat: jumlah dorongannya tetap' : 'Melayang: dorongan ke atas sama dengan berat')
      : slow ? `Hampir seimbang: drone ${ratio > 1 ? 'naik' : 'turun'} sangat pelan`
      : ratio > 1 ? 'Dorongan menang: drone naik' : 'Berat menang: drone turun';
    kit.text(12, 18, `Ke atas ${formatNumber(up, 1)} N`, 'k-strong', 'start', COLORS.lift);
    kit.text(388, 18, `berat ${formatNumber(weight, 1)} N`, 'k-strong', 'end', COLORS.weight);
    kit.text(12, 34, v.move === 'tilt' ? `tinggi ${formatNumber(now.height, 1)} m, maju ${formatNumber(now.ahead, 1)} m/s` : `tinggi ${formatNumber(now.height, 1)} m dari tanah`, 'k-text');
    kit.text(200, 272, status, 'k-strong', 'middle', level ? COLORS.good : COLORS.warn);
    kit.text(200, 288, v.move === 'yaw' ? 'Biru dipercepat, jingga diperlambat: badan berputar ke kanan.' : 'Drone digambar besar. Garis pucat: udara yang didorong ke bawah.', 'k-muted', 'middle');
    return {
      formulaHtml: `F<sub>atas</sub> − W = ${formatNumber(up, 1)} − ${formatNumber(weight, 1)} = <b>${formatNumber(up - weight, 1).replace('-', '−')} N</b>`,
      items: [
        { label: 'Dorongan tiap baling-baling', value: v.move === 'yaw' ? `${formatNumber((thrust / 4) * 1.1, 1)} dan ${formatNumber((thrust / 4) * 0.9, 1)}` : formatNumber(thrust / 4, 1), unit: 'N' },
        { label: 'Putaran untuk melayang', value: formatNumber(hoverRpm(v.mass, v.move), 0), unit: 'per menit' },
      ],
      note: 'Drone contoh: baling-balingnya mengangkat tepat 1 kg pada 6.000 putaran per menit. Gambar berhenti naik di 10 m. Pada tombol Maju, badannya miring 20°. Kiri dan kanan putaran dilihat dari atas.',
      done: played !== null && (played >= PLAY || landed),
    };
  };

  return {
    update(values) {
      v = values;
      played = null;
      return draw();
    },
    tick(dt) {
      if (played === null || played >= PLAY || fly(v.mass, v.spin, v.move, played).height <= 0) played = 0;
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
