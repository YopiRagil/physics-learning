// Dasar level: a gas spreads through the whole box and, with many molecules, never comes back by itself.
import { bounce, molecules, placeAt } from '../../../core/physics/entropy';
import { formatNumber, formatSci } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera } from '../../../core/view3d';
import { axes, COLORS, stage } from './view';

interface Values {
  count: number;
  speed: number; // times normal
}

const PLAY = 14;
const OPEN = 2; // s, the wall goes up
const GRAPH = { x: 276, y: 66, width: 108, height: 130 };

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 124, cy: 154, scale: 1, yaw: 0.35, pitch: 0.25 };
  const { kit, view, svg } = stage(host, 'Kotak dengan sekat yang dibuka sehingga molekul menyebar, dan grafik persentase molekul di sisi kiri', camera);
  const orbit = attachOrbit(svg, camera, () => draw());
  let v: Values = { count: 20, speed: 1 };
  let played: number | null = null;

  const draw = (): Readout => {
    const t = (played ?? 0) * v.speed;
    const open = OPEN * v.speed;
    const all = molecules(v.count);
    const leftAt = (moment: number) => all.filter((m) => placeAt(m, moment, open) < 0).length;
    const left = leftAt(t);
    const isOpen = (played ?? 0) > OPEN;
    const chance = 2 ** -v.count;

    kit.clear();
    const [w, h, d] = [90, 42, 32];
    view.face([[-w, -h, -d], [w, -h, -d], [w, -h, d], [-w, -h, d]], '#1e293b', { bias: -400 });
    view.face([[-w, -h, -d], [w, -h, -d], [w, h, -d], [-w, h, -d]], '#0f1d33', { bias: -390 });
    for (const z of [-d, d]) view.line([[-w, -h, z], [w, -h, z], [w, h, z], [-w, h, z], [-w, -h, z]], COLORS.muted, 1.4, { bias: z > 0 ? 200 : -300 });
    for (const x of [-w, w]) for (const y of [-h, h]) view.line([[x, y, -d], [x, y, d]], COLORS.muted, 1.4, { bias: y > 0 ? 200 : -300 });
    const lift = Math.max(0, Math.min(1, ((played ?? 0) - OPEN + 0.4) / 0.4)) * 2 * h;
    if (lift < 2 * h) view.face([[0, -h + lift, -d], [0, -h + lift, d], [0, h, d], [0, h, -d]], COLORS.wall, { opacity: 0.55, bias: 0 });
    for (const m of all) {
      const x = placeAt(m, t, open);
      view.ball([x * (w - 4), (2 * bounce(m.y, m.vy * t, 0, 1).at - 1) * (h - 4), (2 * bounce(m.z, m.vz * t, 0, 1).at - 1) * (d - 4)], 3.6, x < 0 ? COLORS.left : COLORS.right);
    }
    view.label([-w / 2, h, 0], 'k-strong', `kiri ${left}`, { dy: -14, fill: COLORS.left });
    view.label([w / 2, h, 0], 'k-strong', `kanan ${v.count - left}`, { dy: -14, fill: COLORS.right });
    view.paint(kit.layer);

    const { X, Y } = axes(kit, GRAPH, PLAY, 100, 'waktu (s)', 'di kiri (%)');
    kit.line(X(0), Y(50), X(PLAY), Y(50), COLORS.muted, 1, '3 3');
    const until = played ?? 0;
    const points = Array.from({ length: Math.floor(until / 0.1) + 1 }, (_, i) => i * 0.1);
    kit.path(`M ${[...points, until].map((s) => `${X(s).toFixed(1)} ${Y((100 * leftAt(s * v.speed)) / v.count).toFixed(1)}`).join(' L ')}`, COLORS.left, 1.8);
    kit.circle(X(until), Y((100 * left) / v.count), 4.5, '#ffffff', '#0f172a');

    const odds = 1 / chance;
    const oddsText = odds < 1e7 ? formatNumber(odds, 0) : formatSci(odds);
    kit.text(12, 18, isOpen ? 'Sekat terbuka' : 'Sekat tertutup', 'k-strong', 'start', COLORS.total);
    kit.text(388, 18, `${formatNumber(v.count, 0)} molekul`, 'k-strong', 'end');
    kit.text(12, 34, `peluang semua di kiri: 1 dari ${oddsText}`, 'k-text');
    kit.text(200, 272, !isOpen ? 'Semua molekul masih di sisi kiri' : left === v.count ? 'Semua ada di kiri: mudah terjadi bila molekulnya sedikit' : Math.abs(left / v.count - 0.5) < 0.16 ? 'Tersebar hampir rata, tanpa ada yang mengatur' : 'Molekul bergerak acak antara kedua sisi', 'k-strong', 'middle', COLORS.good);
    kit.text(200, 288, 'Molekul berjalan lurus dan memantul di dinding.', 'k-muted', 'middle');
    return {
      formulaHtml: `peluang semua di kiri = (1/2)<sup>${formatNumber(v.count, 0)}</sup> = <b>1 / ${oddsText}</b>`,
      items: [
        { label: 'Molekul di kiri', value: `${left} dari ${v.count}` },
        { label: 'Cara memilih sisi', value: oddsText },
        { label: 'Entropi bertambah (N ln 2)', value: formatNumber(v.count * Math.LN2, 1), unit: 'k' },
      ],
      note: 'Molekul tidak saling bertumbukan di gambar ini. Peluang dan tambahan entropi berlaku sesudah sekat dibuka dan gas tersebar. Satuan k adalah tetapan Boltzmann.',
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
