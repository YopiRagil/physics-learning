// Lanjut level: a heeled ship seen from behind. Water pushes it upright as long as the metacentre is above the centre of gravity.
import { arm, metacentre, roll, rollPeriod } from '../../../core/physics/ship';
import { formatFixed, formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera, type Vec3 } from '../../../core/view3d';
import { COLORS, stage } from './view';

interface Values {
  width: number; // m
  gravity: number; // m above the keel
  heel: number; // degrees
}

const PLAY = 12;
const DRAFT = 3; // m
const HULL = 6; // m
const SECONDS = 30;
const PX = 11; // per m
const DEG = Math.PI / 180;
const GRAPH = { x: 276, y: 66, width: 108, height: 130 };

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 112, cy: 150, scale: 1, yaw: 0.3, pitch: 0.18 };
  const { kit, view, svg } = stage(host, 'Kapal yang miring dilihat dari belakang dengan titik berat, titik apung, dan metasenter, serta grafik lengan pemulih', camera);
  const orbit = attachOrbit(svg, camera, () => draw());
  let v: Values = { width: 10, gravity: 4, heel: 20 };
  let played: number | null = null;
  let time = 0;

  const draw = (): Readout => {
    const { bm, gm } = metacentre(v.width, DRAFT, v.gravity);
    const angles = roll(v.width, gm, bm, v.heel * DEG, SECONDS);
    const seconds = played === null ? 0 : (SECONDS * played) / PLAY;
    const spot = Math.min(angles.length - 1, seconds * 10);
    const i0 = Math.floor(spot);
    const heel = angles[i0] + ((angles[i0 + 1] ?? angles[i0]) - angles[i0]) * (spot - i0);
    const lost = Math.abs(heel) > 49.5 * DEG;
    const lever = arm(gm, bm, heel);

    kit.clear();
    // ship coordinates (across, above the keel) to the world; the ship leans to the right for a positive heel
    const [c, s] = [Math.cos(heel), Math.sin(heel)];
    const at = (across: number, up: number, z = 0): Vec3 => [PX * (across * c + (up - DRAFT) * s), PX * (-across * s + (up - DRAFT) * c), z];
    const Z = 40;
    view.box([0, -29, 0], [208, 58, 2 * Z], '#0e7490', { opacity: 0.45, bias: -500 });
    view.box(at(0, HULL / 2), [v.width * PX, HULL * PX, 2 * Z - 14], COLORS.hull, { turn: -heel, bias: 0 });
    view.box(at(0, HULL + 1.1, -6), [v.width * PX * 0.55, 2.2 * PX, 40], '#e2e8f0', { turn: -heel, bias: 1 });
    view.box(at(0, HULL + 2.9, -10), [v.width * PX * 0.2, 1.5 * PX, 16], '#f59e0b', { turn: -heel, bias: 2 });
    view.face([[-104, -58, Z], [104, -58, Z], [104, 0, Z], [-104, 0, Z]], '#0e7490', { opacity: 0.35, bias: 200 });
    view.line(Array.from({ length: 53 }, (_, i): Vec3 => [-104 + i * 4, 1.2 * Math.sin(i * 0.7 + time * 3), Z]), '#e0f2fe', 1.4, { bias: 210 });
    const t = Math.tan(heel);
    const g = at(0, v.gravity, Z);
    const b = at(bm * t, DRAFT / 2 + 0.5 * bm * t * t, Z);
    const m = at(0, DRAFT / 2 + bm * (1 + 0.5 * t * t), Z);
    view.line([at(0, 0, Z), at(0, Math.max(HULL + 1, v.gravity + gm + 0.6), Z)], '#ffffff', 1, { bias: 300, dash: '4 4', opacity: 0.7 });
    view.line([b, m], COLORS.lift, 1.2, { bias: 300, dash: '3 3' });
    view.arrow(g, [g[0], g[1] - 36, Z], COLORS.weight, 5, { bias: 310 });
    view.arrow(b, [b[0], b[1] + 36, Z], COLORS.lift, 5, { bias: 310 });
    for (const [p, name, color, dx] of [[g, 'G', COLORS.weight, -11], [b, 'B', COLORS.lift, 11], [m, 'M', '#f472b6', 12]] as const) {
      view.ball(p, 4, color, { bias: 330 });
      view.label(p, 'k-strong', name, { dx, dy: 4, fill: color });
    }
    view.paint(kit.layer);

    const reach = 50;
    const values = Array.from({ length: 51 }, (_, i) => arm(gm, bm, i * DEG));
    const top = Math.max(0.5, Math.ceil(Math.max(...values.map(Math.abs)) * 2) / 2);
    const X = (d: number) => GRAPH.x + (GRAPH.width * d) / reach;
    const Y = (a: number) => GRAPH.y + (GRAPH.height * (top - a)) / (2 * top);
    kit.path(`M ${GRAPH.x} ${GRAPH.y} V ${GRAPH.y + GRAPH.height} M ${GRAPH.x} ${Y(0)} H ${GRAPH.x + GRAPH.width}`, 'var(--c-stage-muted)', 1);
    for (const a of [-top, 0, top]) kit.text(GRAPH.x - 4, Y(a) + 3.5, formatNumber(a, 1), 'k-muted', 'end');
    for (const d of [25, 50]) kit.text(X(d), Y(0) + 13, String(d), 'k-muted', d === 50 ? 'end' : 'middle');
    kit.text(GRAPH.x - 26, GRAPH.y - 14, 'lengan pemulih (m)', 'k-muted');
    kit.text(GRAPH.x + GRAPH.width / 2, GRAPH.y + GRAPH.height + 16, 'miring (°)', 'k-muted', 'middle');
    kit.path(`M ${values.map((a, i) => `${X(i).toFixed(1)} ${Y(a).toFixed(1)}`).join(' L ')}`, '#f472b6', 2.2);
    kit.circle(X(Math.abs(heel) / DEG), Y(Math.sign(heel || 1) * lever), 4.5, '#ffffff', '#0f172a');

    const period = rollPeriod(v.width, gm);
    kit.text(12, 18, `GM ${formatFixed(gm, 2)} m`, 'k-strong', 'start', gm > 0 ? COLORS.good : COLORS.bad);
    kit.text(388, 18, `miring ${formatFixed(Math.abs(heel) / DEG, 0)}°`, 'k-strong', 'end');
    kit.text(12, 34, gm > 0 ? `mengayun sekali tiap ${formatFixed(period, 1)} detik` : 'titik beratnya terlalu tinggi', 'k-text');
    kit.text(200, 272, lost ? 'Kapal terbalik' : gm > 0 ? 'Kapal ditegakkan lagi oleh gaya apung' : Math.sign(heel) * lever < 0 ? 'Gaya apung malah menambah kemiringan' : 'Tidak bisa tegak: kapal mencari posisi miring', 'k-strong', 'middle', gm > 0 && !lost ? COLORS.good : COLORS.bad);
    kit.text(200, 288, 'G: titik berat. B: titik apung. M: metasenter.', 'k-muted', 'middle');
    return {
      formulaHtml: `GM = KB + B² / (12 d) − KG = 1,5 + ${formatNumber(v.width, 0)}² / 36 − ${formatNumber(v.gravity, 1)} = <b>${formatFixed(gm, 2)} m</b>`,
      items: [
        { label: 'Tinggi metasenter dari titik berat', value: formatFixed(gm, 2), unit: 'm' },
        { label: 'Lengan pemulih sekarang', value: formatFixed(Math.sign(heel || 1) * lever, 2), unit: 'm' },
        { label: 'Waktu satu ayunan kecil', value: gm > 0 ? formatFixed(period, 1) : 'tidak mengayun', unit: gm > 0 ? 's' : '' },
      ],
      note: 'Lambung contoh berbentuk kotak dengan 3 m di dalam air. Rumus lengan pemulih berlaku selama tepi geladak belum masuk air dan dasarnya belum keluar dari air; kemiringan 50° dianggap terbalik.',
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
      time += dt;
      return draw();
    },
    reset() {
      played = null;
      time = 0;
      orbit.reset();
      draw();
    },
    destroy: kit.destroy,
  };
}
