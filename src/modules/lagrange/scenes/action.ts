// Dasar level: bend the path of a thrown ball between two fixed events and compare its action with that of the true path.
import { DISTANCE, extraAction, gatheredAction, thrownPath, trueAction } from '../../../core/physics/lagrange';
import { formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera, type Vec3 } from '../../../core/view3d';
import { COLORS, frame, GRAPH, niceMax, signed, stage } from './view';

interface Values {
  bend: number; // m
  skew: number; // m
  total: number; // s
  mass: number; // kg
}

const PLAY = 5;
const M = 28; // px per metre
const HAND = 1.2; // m above the ground

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 124, cy: 190, scale: 1, yaw: 0.22, pitch: 0.16 };
  const { kit, view, svg } = stage(host, 'Dua orang melempar dan menangkap bola lewat dua jalur, dan grafik tambahan aksi terhadap lengkungan jalur', camera);
  const orbit = attachOrbit(svg, camera, () => draw());
  let v: Values = { bend: 1, skew: 0, total: 1.2, mass: 0.5 };
  let played: number | null = null;

  const draw = (): Readout => {
    const share = played === null ? 1 : Math.min(1, played / (PLAY - 0.5));
    const now = share * v.total;
    const mine = thrownPath(v.total, v.bend, v.skew);
    const real = thrownPath(v.total, 0, 0);
    const base = trueAction(v.mass, v.total);
    const extra = extraAction(v.mass, v.total, v.bend, v.skew);
    const same = v.bend === 0 && v.skew === 0;
    const at = (path: typeof mine, t: number): Vec3 => [(path.vx * t - DISTANCE / 2) * M, path.y(t) * M, 0];
    const line = (path: typeof mine) => Array.from({ length: 41 }, (_, i) => at(path, (i / 40) * v.total));

    kit.clear();
    const g = -HAND * M;
    view.face([[-104, g, -34], [104, g, -34], [104, g, 34], [-104, g, 34]], COLORS.ground, { bias: -900 });
    for (let i = 0; i < 7; i += 1) view.line([[-84 + i * M, g, -3], [-84 + i * M, g, 3]], '#94a3b8', 1.2, { bias: -800 });
    view.line([[-84, g, 0], [84, g, 0]], '#94a3b8', 1.2, { bias: -800 });
    for (const [side, color] of [[-1, COLORS.shirt], [1, COLORS.shirt2]] as const) {
      const x = side * 97;
      for (const z of [-3.5, 3.5]) view.line([[x, g, z], [x, g + 21, z]], '#475569', 5, { bias: -50 });
      view.line([[x, g + 22, 0], [x, g + 40, 0]], color, 11, { bias: -40 });
      view.ball([x, g + 53, 0], 6.5, COLORS.skin, { bias: -30 });
      view.line([[x, g + 38, 3], [side * 87, 0, 1]], COLORS.skin, 4, { bias: -20 });
    }
    // some of the other paths that join the same two events
    for (const bend of [-1, -0.5, 0.5, 1, 1.5]) view.line(line(thrownPath(v.total, bend, 0)), COLORS.other, 0.9, { opacity: 0.55, bias: -100 });
    view.line(line(real), COLORS.truth, 2.4, { dash: same ? undefined : '6 4', bias: 10 });
    if (!same) view.line(line(mine), COLORS.path, 2.4, { bias: 20 });
    // marks at equal times
    for (let i = 1; i < 8; i += 1) {
      const t = (i / 8) * v.total;
      view.ball(at(real, t), 2.4, COLORS.truth, { bias: 30 });
      if (!same) { view.ball(at(mine, t), 2.4, COLORS.path, { bias: 40 }); view.line([at(real, t), at(mine, t)], '#cbd5e1', 0.8, { opacity: 0.6, bias: 5 }); }
    }
    view.ball(at(real, now), 6, COLORS.truth, { bias: 60 });
    if (!same) view.ball(at(mine, now), 6, COLORS.path, { bias: 70 });
    view.paint(kit.layer);

    const top = niceMax(extraAction(v.mass, v.total, 1.5, 0.5));
    const { X, Y, curve } = frame(kit, [-1, 1.5], [0, top], [[-1, '−1'], [0, '0'], [1, '1']], [[top / 2, formatNumber(top / 2, 2)], [top, formatNumber(top, 2)]], 'lengkungan jalur (m)', 'aksi tambahan (J s)');
    const list = Array.from({ length: 51 }, (_, i) => -1 + i * 0.05);
    kit.line(X(0), GRAPH.y, X(0), GRAPH.y + GRAPH.height, COLORS.muted, 1, '3 3');
    if (v.skew !== 0) kit.path(curve(list.map((b) => [b, extraAction(v.mass, v.total, b, 0)] as const)), COLORS.muted, 1.4);
    kit.path(curve(list.map((b) => [b, extraAction(v.mass, v.total, b, v.skew)] as const)), COLORS.path, 2.2);
    kit.circle(X(0), Y(0), 3.6, COLORS.truth);
    kit.circle(X(v.bend), Y(extra), 4.5, '#ffffff', '#0f172a');
    kit.text(326, 240, 'hijau: jalur sebenarnya', 'k-muted', 'middle');

    const size = Math.hypot(v.bend, 2 * v.skew);
    const status = same ? 'Ini jalur sebenarnya: aksinya paling kecil'
      : size <= 0.25 ? 'Dekat jalur sebenarnya: aksinya hampir tidak berubah'
        : 'Jalur ini tidak terjadi: aksinya lebih besar';
    kit.text(12, 18, `Aksi jalurmu ${signed(base + extra, 2)} J s`, 'k-strong', 'start', COLORS.path);
    kit.text(388, 18, `sebenarnya ${signed(base, 2)} J s`, 'k-strong', 'end', COLORS.truth);
    kit.text(12, 34, `terkumpul ${signed(gatheredAction(v.mass, v.total, v.bend, v.skew, now), 2)} J s dalam ${formatNumber(now, 2)} s`, 'k-text');
    kit.text(200, 272, status, 'k-strong', 'middle', size <= 0.25 ? COLORS.good : COLORS.warn);
    kit.text(200, 288, 'Titik di jalur: letak bola tiap seperdelapan waktu. Gerak diperlambat.', 'k-muted', 'middle');
    return {
      formulaHtml: `S = jumlah (E<sub>k</sub> − E<sub>p</sub>) × Δt = ${signed(base, 2)} + ${formatNumber(extra, 2)} = <b>${signed(base + extra, 2)} J s</b>`,
      items: [
        { label: 'Aksi tambahan jalurmu', value: formatNumber(extra, 3), unit: 'J s' },
        { label: 'Energi gerak bola sekarang', value: formatNumber(v.mass * mine.energy(now).kinetic, 1), unit: 'J' },
        { label: 'Energi ketinggian bola sekarang', value: signed(v.mass * mine.energy(now).potential, 1), unit: 'J' },
        { label: 'Puncak jalur sebenarnya', value: formatNumber(real.y(v.total / 2), 2), unit: 'm di atas tangan' },
      ],
      note: 'Hambatan udara diabaikan dan ketinggian dihitung dari tangan. Kedua jalur mulai dan selesai di tempat dan waktu yang sama. Jalurmu hanya dibengkokkan ke atas, ke bawah, dan digeser lebih awal atau lebih lambat.',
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
