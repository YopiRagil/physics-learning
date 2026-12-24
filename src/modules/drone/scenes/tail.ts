// Lanjut level: the main rotor of a helicopter turns the body the other way until the tail rotor balances the torque.
import { helicopter, TAIL_RADIUS, turned, turnRate } from '../../../core/physics/drone';
import { formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera, type Vec3 } from '../../../core/view3d';
import { arc, COLORS, GRAPH, niceMax, placer, rotor, round, solid, stage } from './view';

interface Values {
  tail: number; // N
  mass: number; // kg
  radius: number; // m
}

const PLAY = 8;
const SCALE = 11.5; // px per m
const FLOOR = -46;
const MOST = 1200; // N

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 124, cy: 148, scale: 1, yaw: 0.45, pitch: 0.55 };
  const { kit, view, svg } = stage(host, 'Helikopter dengan rotor utama dan rotor ekor; badannya berputar bila torsinya tidak seimbang, dengan grafik torsi terhadap dorongan ekor', camera);
  const orbit = attachOrbit(svg, camera, () => draw());
  let v: Values = { tail: 200, mass: 1000, radius: 5 };
  let played: number | null = null;

  const draw = (): Readout => {
    const time = played ?? 0;
    const now = helicopter(v.mass, v.radius, v.tail);
    const angle = turned(now.turn, time); // against the main rotor
    const rate = turnRate(now.turn, time);
    const near = Math.abs(now.net) / now.torque < 0.021;

    kit.clear();
    const put = placer([0, 0, 0], -angle);
    const R = v.radius * SCALE;
    const L = now.arm * SCALE;
    const pad = (r: number) => Array.from({ length: 33 }, (_, i) => round((i * Math.PI) / 16, r, FLOOR));
    view.face(pad(64).slice(0, -1), '#334155', { bias: -900 });
    view.line(pad(52), '#94a3b8', 1, { bias: -890 });
    view.line([[0, FLOOR, 0], [64, FLOOR, 0]], '#94a3b8', 1.2, { dash: '4 3', bias: -885 });
    // hull, windows, tail boom, fin and skids
    solid(view, put, [[-26, -4], [-18, -15], [16, -15], [28, -7], [22, 3], [8, 9], [-16, 9], [-26, 4]], 9, COLORS.hull, 0);
    solid(view, put, [[10, -5], [27.5, -6], [22, 3], [10, 8]], 9.4, '#bae6fd', 6);
    const parts = 5; // short pieces, so each one is sorted at its own depth
    for (let i = 0; i < parts; i += 1) {
      const [x0, x1] = [-24 - ((L - 24) * i) / parts, -24 - ((L - 24) * (i + 1)) / parts];
      solid(view, put, [[x1, 1], [x0, 1], [x0, 6], [x1, 6]], 2.4, COLORS.hull, -2);
    }
    solid(view, put, [[-L - 3, 5], [-L + 5, 5], [-L - 1, 18], [-L - 7, 18]], 1, '#be123c', -1);
    for (const z of [-10, 10]) {
      view.line([put([-18, -24, z]), put([20, -24, z])], '#cbd5e1', 2, { bias: 2 });
      for (const x of [-10, 12]) view.line([put([x, -14, z * 0.8]), put([x, -24, z])], '#cbd5e1', 1.5, { bias: 1 });
    }
    view.line([put([0, 9, 0]), put([0, 20, 0])], '#94a3b8', 4, { bias: 8 });
    // main rotor: counter-clockwise from above, whatever the body does
    rotor(view, (p) => p, [0, 21, 0], R, 0.6 + time * 5, 1, COLORS.right, 30);
    // tail rotor on the side of the boom; it pushes the tail along +z of the body
    const r = TAIL_RADIUS * SCALE;
    const disc = (a: number, k = 1): Vec3 => put([-L + r * k * Math.cos(a), 6 + r * k * Math.sin(a), 4]);
    const rim = Array.from({ length: 24 }, (_, i) => disc((i * Math.PI) / 12));
    view.face(rim, COLORS.left, { opacity: 0.35, bias: 20 });
    view.line([...rim, rim[0]], COLORS.left, 1, { bias: 21 });
    const spin = v.tail > 0 ? time * 11 : 0;
    view.line([disc(spin), disc(spin + Math.PI)], '#e2e8f0', 2, { bias: 22 });
    if (v.tail > 0) view.arrow(put([-L, 6, 5]), put([-L, 6, 5 + 12 + (v.tail / MOST) * 44]), COLORS.left, 5, { bias: 300 });
    // reaction torque on the body and the way it is really turning, on the ground
    arc(view, (a) => { const p = put(round(-a, 34)); return [p[0], FLOOR + 1, p[2]]; }, -0.5, 1.6, COLORS.torque, 3, -600);
    view.paint(kit.layer);
    [['rotor utama', COLORS.right], ['torsi balik', COLORS.torque], ['dorongan ekor', COLORS.left]].forEach(([name, color], i) => {
      kit.circle(16, 49 + i * 13, 4, color);
      kit.text(24, 53 + i * 13, name, 'k-text');
    });

    // own axes: the torque goes both ways, so zero is halfway up
    const net = (force: number) => (now.torque - force * now.arm) / 1000;
    const range = niceMax(Math.max(Math.abs(net(0)), Math.abs(net(MOST))));
    const X = (force: number) => GRAPH.x + (force / MOST) * GRAPH.width;
    const Y = (t: number) => GRAPH.y + (GRAPH.height / 2) * (1 - t / range);
    kit.path(`M ${GRAPH.x} ${GRAPH.y} V ${GRAPH.y + GRAPH.height} H ${GRAPH.x + GRAPH.width}`, 'var(--c-stage-muted)', 1);
    kit.text(GRAPH.x - 20, GRAPH.y - 12, 'torsi bersih (kN m)', 'k-muted');
    for (const mark of [600, 1200]) kit.text(X(mark), GRAPH.y + GRAPH.height + 14, formatNumber(mark, 0), 'k-muted', 'middle');
    kit.text(GRAPH.x + GRAPH.width / 2, GRAPH.y + GRAPH.height + 28, 'dorongan ekor (N)', 'k-muted', 'middle');
    for (const mark of [range, 0, -range]) kit.text(271, Y(mark) + 3.5, formatNumber(mark, 0).replace('-', '−'), 'k-muted', 'end');
    kit.line(276, Y(0), 384, Y(0), COLORS.muted, 1, '4 3');
    kit.line(X(0), Y(net(0)), X(MOST), Y(net(MOST)), COLORS.torque, 2);
    kit.circle(X(now.needed), Y(0), 5, 'none', COLORS.good);
    kit.circle(X(v.tail), Y(net(v.tail)), 4, '#ffffff', '#0f172a');
    kit.text(326, 240, 'lingkaran hijau: seimbang', 'k-muted', 'middle');

    const status = near ? 'Seimbang: arah helikopter terjaga' : now.net > 0 ? 'Ekor kurang kuat: badan berputar melawan rotor utama' : 'Ekor terlalu kuat: badan berputar searah rotor utama';
    kit.text(12, 18, `Ekor ${formatNumber(v.tail, 0)} N`, 'k-strong', 'start', COLORS.left);
    kit.text(388, 18, `perlu ${formatNumber(now.needed, 0)} N`, 'k-strong', 'end', near ? COLORS.good : COLORS.warn);
    kit.text(12, 34, `badan berputar ${formatNumber((Math.abs(rate) * 180) / Math.PI, 0)}° tiap detik`, 'k-text');
    kit.text(200, 272, status, 'k-strong', 'middle', near ? COLORS.good : COLORS.warn);
    kit.text(200, 288, 'Rotor diperlambat. Garis putus-putus: arah hadap semula.', 'k-muted', 'middle');
    return {
      formulaHtml: `τ − F<sub>ekor</sub> ℓ = ${formatNumber(now.torque, 0)} − ${formatNumber(v.tail, 0)} × ${formatNumber(now.arm, 1)} = <b>${formatNumber(now.net, 0).replace('-', '−')} N m</b>`,
      items: [
        { label: 'Daya rotor utama', value: formatNumber(now.power / 1000, 1), unit: 'kW' },
        { label: 'Torsi rotor utama', value: formatNumber(now.torque, 0), unit: 'N m' },
        { label: 'Daya rotor ekor', value: formatNumber(now.tailPower / 1000, 1), unit: 'kW' },
      ],
      note: 'Contoh: ujung bilah 210 m/s, efisiensi rotor 75%, rotor ekor berjari-jari 0,9 m dan terletak 1,2 m di luar ujung bilah utama. Helikopter dianggap melayang di tempat; geseran ke samping karena dorongan ekor tidak digambar.',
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
