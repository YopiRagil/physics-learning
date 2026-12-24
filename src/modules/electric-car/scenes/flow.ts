// Dasar level: one start and stop; energy flows from the battery to the wheels and partly back while braking.
import { tripAt, startStop } from '../../../core/physics/electric-car';
import { formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera, type Vec3 } from '../../../core/view3d';
import { axes, car, COLORS, niceMax, road, scatter, stage } from './view';

interface Values {
  speed: number; // km/h
  mass: number; // kg
  share: number; // %
}

const PLAY = 10;
const GRAPH = { x: 276, y: 66, width: 108, height: 130 };

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 118, cy: 176, scale: 1, yaw: 0.28, pitch: 0.2 };
  const { kit, view, svg } = stage(host, 'Mobil listrik tembus pandang dengan baterai, motor, dan roda, serta grafik energi selama satu kali jalan dan berhenti', camera);
  const orbit = attachOrbit(svg, camera, () => draw());
  let v: Values = { speed: 50, mass: 1600, share: 50 };
  let played: number | null = null;

  const draw = (): Readout => {
    const time = played ?? 0;
    const top = v.speed / 3.6;
    const all = startStop(v.mass, top, v.share / 100);
    const { total } = tripAt(v.mass, top, v.share / 100, 0);
    const now = tripAt(v.mass, top, v.share / 100, played === null ? total : (time / PLAY) * total);
    const run = now.distance * 5;

    kit.clear();
    const place = road(view, -32, run);
    car(view, place, -run / 12);
    // battery -> inverter -> motor -> wheel on the road
    const path: Vec3[] = [[34, 16, 26], [-24, 16, 26], [-24, 27, 26], [-46, 27, 26], [-46, 1, 31]].map(([x, y, z]): Vec3 => [...place(x, y), z]);
    view.line(path, '#f8fafc', 1.4, { bias: 200, opacity: 0.5, dash: '3 3' });
    const lengths = path.slice(1).map((p, i) => Math.hypot(p[0] - path[i][0], p[1] - path[i][1]));
    const long = lengths.reduce((a, b) => a + b, 0);
    const along = (u: number): Vec3 => {
      let left = u * long;
      let i = 0;
      while (i < lengths.length - 1 && left > lengths[i]) left -= lengths[i++];
      const f = Math.min(1, left / lengths[i]);
      return path[i].map((c, k) => c + (path[i + 1][k] - c) * f) as unknown as Vec3;
    };
    const share = v.share / 100;
    if (now.phase === 'start' || (now.phase === 'brake' && share > 0)) {
      const back = now.phase === 'brake';
      const size = 2.2 + 2.6 * Math.sqrt((now.speed / top) * (back ? share : 1));
      for (let i = 0; i < 9; i += 1) {
        const u = (i / 9 + time * 0.55) % 1;
        view.ball(along(back ? 1 - u : u), size, back ? COLORS.back : COLORS.drive, { bias: 260 });
      }
    }
    if (now.phase === 'brake' && share < 1) {
      const count = Math.round(16 * (1 - share));
      for (let i = 0; i < count; i += 1) {
        const life = (time * 0.7 + scatter(i, 1)) % 1;
        view.ball([...place((i % 2 ? 46 : -46) + (scatter(i, 2) - 0.5) * 18 - 14 * life, 14 + 34 * life), 32], 2.8, COLORS.heat, { bias: 300, opacity: 1 - life });
      }
    }
    view.label([...place(4, 9), 23], 'k-text', 'baterai', { dy: 1, anchor: 'middle', fill: '#ffffff' });
    view.label([...place(-46, 0), 48], 'k-text', 'motor di poros belakang', { dx: -28, dy: 18, anchor: 'start', fill: '#fdba74' });
    view.paint(kit.layer);

    // where the energy taken so far is now: moving with the car, turned to heat, or back in the battery
    const back = now.phase === 'brake' || now.phase === 'stopped' ? share * (all.kinetic - now.kinetic) : 0;
    const taken = now.used + back;
    const parts: [string, number, string][] = [['gerak', now.kinetic, COLORS.shell], ['panas', taken - back - now.kinetic, COLORS.heat], ['kembali', back, COLORS.back]];
    kit.text(12, 62, 'Energi yang keluar dari baterai (kJ):', 'k-muted');
    kit.rect(12, 69, 224, 11, 'none', COLORS.muted);
    let left = 12;
    parts.forEach(([name, size, color], i) => {
      const wide = (224 * size) / all.taken;
      if (wide > 0.3) kit.rect(left, 69, wide, 11, color);
      left += wide;
      kit.text(12 + i * 76, 95, `${name} ${formatNumber(size / 1000, 0)}`, 'k-muted', 'start', color);
    });

    const high = all.taken / 1000;
    const { X, Y } = axes(kit, GRAPH, Math.ceil(total / 10) * 10, high > 200 ? Math.ceil(high / 100) * 100 : niceMax(high), 'waktu (s)', 'energi (kJ)');
    const list = Array.from({ length: 121 }, (_, i) => tripAt(v.mass, top, share, (i / 120) * total)).map((p, i) => ({ ...p, t: (i / 120) * total }));
    const t = played === null ? total : (time / PLAY) * total;
    const curve = (pick: (p: (typeof list)[number]) => number, color: string, width: number) => {
      kit.path(`M ${list.map((p) => `${X(p.t).toFixed(1)} ${Y(pick(p) / 1000).toFixed(1)}`).join(' L ')}`, color, width);
    };
    curve((p) => p.kinetic, COLORS.shell, 1.6);
    curve((p) => p.used, COLORS.drive, 2.2);
    kit.circle(X(t), Y(now.kinetic / 1000), 3.5, COLORS.shell, '#0f172a');
    kit.circle(X(t), Y(now.used / 1000), 4.5, '#ffffff', '#0f172a');
    kit.text(326, 240, 'dari baterai', 'k-muted', 'middle', COLORS.drive);
    kit.text(326, 252, 'energi gerak', 'k-muted', 'middle', COLORS.shell);

    const status = { start: 'Baterai memberi energi, motor memutar roda', cruise: 'Laju tetap: energi gerak tersimpan di mobil', brake: share === 0 ? 'Rem gesek: semua energi gerak menjadi panas' : 'Roda memutar motor: sebagian energi kembali ke baterai', stopped: share === 0 ? 'Berhenti: tidak ada energi yang kembali' : `Berhenti: ${formatNumber(all.returned / 1000, 0)} kJ sudah kembali ke baterai` }[now.phase];
    kit.text(12, 18, `${formatNumber(now.speed * 3.6, 0)} km/jam`, 'k-strong');
    kit.text(388, 18, `terpakai ${formatNumber(now.used / 1000, 0)} kJ`, 'k-strong', 'end', COLORS.drive);
    kit.text(12, 34, `energi gerak ${formatNumber(now.kinetic / 1000, 0)} kJ`, 'k-text');
    kit.text(200, 272, status, 'k-strong', 'middle', now.phase === 'brake' || now.phase === 'stopped' ? (share === 0 ? COLORS.warn : COLORS.good) : COLORS.drive);
    kit.text(200, 288, 'Kuning: energi keluar, hijau: kembali, merah: panas saat mengerem.', 'k-muted', 'middle');
    return {
      formulaHtml: `E<sub>k</sub> = ½ m v² = ½ × ${formatNumber(v.mass, 0)} × ${formatNumber(top, 2)}² = <b>${formatNumber(all.kinetic / 1000, 0)} kJ</b>`,
      items: [
        { label: 'Diambil dari baterai', value: formatNumber(all.taken / 1000, 0), unit: 'kJ' },
        { label: 'Kembali ke baterai', value: formatNumber(all.returned / 1000, 0), unit: 'kJ' },
        { label: 'Terpakai untuk sekali jalan-berhenti', value: formatNumber(all.net / 1000, 0), unit: 'kJ' },
      ],
      note: 'Mobil contoh: 85% energi baterai sampai ke roda. Hambatan udara dan ban belum dihitung di tingkat ini. Waktunya digambar tidak sama dengan waktu sebenarnya.',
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
