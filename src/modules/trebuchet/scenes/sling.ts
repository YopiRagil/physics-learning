// Lanjut level: the full equations of motion with a hinged weight and a sling, and where the energy is at the release.
import { after, build, flight, type Frame, idealRange, MACHINE, ranges, releaseIndex, STEP, supply, swing } from '../../../core/physics/trebuchet';
import { STANDARD_GRAVITY } from '../../../core/physics/constants';
import { formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera } from '../../../core/view3d';
import { axes, COLORS, curve, DEG, GRAPH, machine, niceMax, runner, stage } from './view';

interface Values { topic: 'energy' | 'release'; load: 'hung' | 'fixed'; cup: 'sling' | 'plain'; weight: number; sling: number; release: number }

const SLOW = 6;
const SCALE = 27; // px per metre
const AFTER = 0.5; // s

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 128, cy: 240, scale: 1, yaw: 0.22, pitch: 0.16 };
  const { kit, view, svg } = stage(host, 'Trebuchet dengan ambin tali dan beban yang tergantung, serta grafik energinya', camera);
  const orbit = attachOrbit(svg, camera, () => run.redraw(), { yaw: 0.45, pitch: [0.06, 0.45] });

  let b = build({});
  let frames: Frame[] = [];
  let rest: Frame[] = [];
  let data: { angle: number; range: number }[] = [];
  let best = { angle: 0, range: 1 };
  let hit = { time: 0, range: 0, height: 0 };

  const prepare = (v: Values) => {
    b = build({ weight: v.weight, hanger: v.load === 'hung' ? MACHINE.hanger : 0, sling: v.cup === 'sling' ? v.sling : 0 });
    const s = swing(b);
    const k = releaseIndex(s, v.release * DEG);
    frames = s.frames.slice(0, k + 1);
    rest = after(s, k, AFTER);
    data = ranges(s, 90);
    best = data.reduce((a, r) => (r.range > a.range ? r : a));
    hit = flight(b, frames[k]);
  };
  const swingTime = () => (frames.length - 1) * STEP;
  const end = () => (swingTime() + AFTER) * SLOW;
  const preview = () => swingTime() * SLOW;

  const draw = (v: Values, clock: number): Readout => {
    kit.clear();
    const t = clock / SLOW;
    const last = frames[frames.length - 1];
    const flying = t - swingTime();
    const loose = flying > 1e-6;
    const index = Math.min(frames.length - 1, Math.round(t / STEP));
    const now = frames[index];
    const pose = loose ? rest[Math.min(rest.length - 1, Math.floor(flying / (2 * STEP)))] : now;
    const all = supply(b);
    const pct = (x: number) => (100 * x) / all;

    view.box([-8, -3, 0], [226, 6, 56], COLORS.ground, { bias: -900 });
    const put = machine(view, b, pose, [-6, 0, 0], SCALE, !loose);
    const stepBy = Math.max(1, Math.floor(index / 40));
    view.line([...Array.from({ length: Math.floor(index / stepBy) + 1 }, (_, i) => put(frames[i * stepBy].ball)), put(now.ball)], COLORS.mark, 1.2, { bias: 100, dash: '3 3' });
    if (loose) {
      const ball = put([last.ball[0] + last.ballV[0] * flying, last.ball[1] + last.ballV[1] * flying - (STANDARD_GRAVITY * flying * flying) / 2]);
      const p = view.at(ball);
      if (p.x < 256 && p.y > 46 && ball[1] > 3) view.ball(ball, 4, COLORS.ball, { bias: 400 });
    } else if (index === frames.length - 1) {
      const long = Math.hypot(...last.ballV);
      const [x, y, z] = put(last.ball);
      view.arrow([x, y, z], [x + (26 * last.ballV[0]) / long, y + (26 * last.ballV[1]) / long, z], COLORS.mark, 4, { bias: 300 });
    }
    view.paint(kit.layer);

    if (v.topic === 'energy') {
      const { X, Y } = axes(kit, GRAPH, last.t, 100, 'waktu (s)', 'bagian energi (%)');
      const pick = Array.from({ length: 51 }, (_, i) => frames[Math.round((i / 50) * (frames.length - 1))]);
      const draws: [keyof Frame['energy'], string][] = [['height', COLORS.left], ['arm', COLORS.arm], ['swing', COLORS.cold], ['ball', COLORS.ball]];
      for (const [key, color] of draws) kit.path(curve(pick.map((f) => [X(f.t), Y(pct(f.energy[key]))])), color, 2);
      kit.line(X(now.t), Y(0), X(now.t), Y(100), '#ffffff', 1, '3 3');
      kit.text(286, 240, 'bola', 'k-muted', 'start', COLORS.ball);
      kit.text(322, 240, 'gerak beban', 'k-muted', 'start', COLORS.cold);
      kit.text(286, 254, 'lengan', 'k-muted', 'start', COLORS.arm);
      kit.text(322, 254, 'sisa tinggi', 'k-muted', 'start', COLORS.left);
    } else {
      const { X, Y } = axes(kit, GRAPH, 90, niceMax(best.range), 'arah lepas (°)', 'jarak (m)');
      kit.path(curve(data.map((r) => [X(r.angle / DEG), Y(r.range)])), COLORS.good, 2.2);
      kit.circle(X(v.release), Y(hit.range), 4.5, '#ffffff', '#0f172a');
      kit.text(332, 240, `terjauh ${formatNumber(best.range, 0)} m`, 'k-muted', 'middle', COLORS.good);
      kit.text(332, 254, `di ${formatNumber(best.angle / DEG, 0)}°`, 'k-muted', 'middle', COLORS.good);
    }
    const share = pct(last.energy.ball);
    const kept = pct(last.energy.swing);
    const far = formatNumber(hit.range, hit.range < 100 ? 1 : 0);
    const part = formatNumber((100 * hit.range) / idealRange(b), 0);
    const atEnd = index === frames.length - 1;
    const [words, color] = !atEnd ? (now.onGround ? ['Bola terseret di tanah, tali ambin menariknya', COLORS.cold] : ['Lengan dan tali mengayun bola', COLORS.cold])
      : v.topic === 'release' && hit.range < 0.9 * best.range ? (v.release * DEG > best.angle ? ['Lepas terlalu awal: bola terlalu melambung', COLORS.warn] : ['Lepas terlambat: bola terlalu mendatar', COLORS.warn])
        : kept < 8 ? [`Beban hampir berhenti, bola membawa ${formatNumber(share, 0)}% energi`, COLORS.good]
          : [`Beban masih bergerak dan menyimpan ${formatNumber(kept, 0)}% energi`, COLORS.warn];
    kit.text(12, 18, `Jarak ${far} m`, 'k-strong');
    kit.text(388, 18, `${part}% dari batas`, 'k-strong', 'end', COLORS.mark);
    kit.text(12, 34, `beban ${v.load === 'hung' ? 'digantung' : 'dipasang mati'}, ${v.cup === 'sling' ? `tali ${formatNumber(v.sling, 1)} m` : 'tanpa tali'}, lepas ${v.release}°`, 'k-text');
    kit.text(200, 272, words, 'k-strong', 'middle', color);
    kit.text(200, 288, 'Diperlambat 6 kali. Putus-putus: jalur bola sampai lepas.', 'k-muted', 'middle');
    return {
      formulaHtml: `jarak / batas = ${far} m / ${formatNumber(idealRange(b), 0)} m = <b>${part}%</b>`,
      items: [
        { label: 'Laju bola saat lepas', value: formatNumber(Math.hypot(...last.ballV), 1), unit: 'm/s' },
        { label: 'Energi bola saat lepas', value: formatNumber(share, 0), unit: '%' },
        { label: 'Energi gerak beban saat lepas', value: formatNumber(kept, 0), unit: '%' },
        { label: 'Lama ayunan sebenarnya', value: formatNumber(last.t, 2), unit: 'detik' },
      ],
      note: 'Alat contoh: lengan 0,5 m dan 2 m, balok 5 kg, bola 1 kg, tanpa gesekan dan hambatan udara. Sesudah bola lepas, ayunan direm hanya untuk gambar.',
    };
  };

  const run = runner<Values>({ topic: 'energy', load: 'hung', cup: 'sling', weight: 100, sling: 1.8, release: 45 }, preview, end, draw, prepare, orbit.reset, kit.destroy);
  return run.scene;
}
