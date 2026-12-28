// Menengah level: where the energy of the falling weight goes, and which arm ratio throws farthest.
import { after, build, flight, type Frame, idealRange, MACHINE, plainThrow, releaseIndex, starts, STEP, supply, swing } from '../../../core/physics/trebuchet';
import { STANDARD_GRAVITY } from '../../../core/physics/constants';
import { formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera } from '../../../core/view3d';
import { axes, COLORS, curve, DEG, GRAPH, machine, niceMax, runner, stage } from './view';

interface Values { topic: 'share' | 'ratio'; weight: number; ball: number; ratio: number }

const SLOW = 4;
const SCALE = 21; // px per metre
const AFTER = 1; // s

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 122, cy: 224, scale: 1, yaw: 0.25, pitch: 0.2 };
  const { kit, view, svg } = stage(host, 'Pelontar beban jatuh di samping empat batang energi', camera);
  const orbit = attachOrbit(svg, camera, () => run.redraw(), { yaw: 0.4, pitch: [0.08, 0.5] });

  let b = build({});
  let frames: Frame[] = [];
  let rest: Frame[] = [];
  let moves = true;
  let hit = { time: 0, range: 0, height: 0 };
  let best = { ratio: 2, range: 1 };
  let line: [number, number][] = [];

  const prepare = (v: Values) => {
    const of = (ratio: number) => build({ weight: v.weight, ball: v.ball, long: ratio * MACHINE.short });
    b = of(v.ratio);
    moves = starts(b);
    const s = swing(b);
    const k = moves ? releaseIndex(s, 45 * DEG) : 0;
    frames = s.frames.slice(0, k + 1);
    rest = moves ? after(s, k, AFTER) : [];
    hit = moves ? flight(b, frames[k]) : { time: 0, range: 0, height: 0 };
    line = Array.from({ length: 61 }, (_, i) => [2 + i / 10, plainThrow(of(2 + i / 10)).range]);
    const steps = Array.from({ length: 13 }, (_, i) => 2 + i / 2).map((ratio) => ({ ratio, range: plainThrow(of(ratio)).range }));
    best = steps.reduce((a, r) => (r.range > a.range ? r : a));
  };
  const swingTime = () => (frames.length - 1) * STEP;
  const end = () => (moves ? (swingTime() + AFTER) * SLOW : 3);
  const preview = () => swingTime() * SLOW;

  const draw = (v: Values, clock: number): Readout => {
    kit.clear();
    const t = clock / SLOW;
    const last = frames[frames.length - 1];
    const flying = t - swingTime();
    const loose = moves && flying > 1e-6;
    const now = frames[Math.min(frames.length - 1, Math.round(t / STEP))];
    const pose = loose ? rest[Math.min(rest.length - 1, Math.floor(flying / (2 * STEP)))] : now;
    const all = supply(b);
    const pct = (x: number) => (100 * x) / all;
    const parts: [string, number, string][] = [
      ['bola', pct(now.energy.ball), COLORS.ball],
      ['beban', pct(now.energy.swing), COLORS.cold],
      ['lengan', pct(now.energy.arm), COLORS.arm],
      ['sisa', pct(now.energy.height), COLORS.left],
    ];

    view.box([12, -3, 0], [236, 6, 60], COLORS.ground, { bias: -900 });
    const put = machine(view, b, pose, [-44, 0, 0], SCALE, !loose);
    if (loose) {
      const ball = put([last.ball[0] + last.ballV[0] * flying, last.ball[1] + last.ballV[1] * flying - (STANDARD_GRAVITY * flying * flying) / 2]);
      const p = view.at(ball);
      if (p.x < 262 && p.y > 48 && ball[1] > 3) view.ball(ball, 2.6 + 1.4 * Math.cbrt(b.ball), COLORS.ball, { bias: 400 });
    }
    parts.forEach(([name, value, color], i) => {
      const x = 42 + i * 26;
      const high = Math.max(0.5, value * 0.9);
      view.box([x, high / 2, 12], [15, high, 15], color, { bias: 80 });
      view.label([x, high, 12], 'k-text', `${formatNumber(value, 0)}%`, { dy: -9, fill: color });
      view.label([x, 0, 20], 'k-muted', name, { dy: 14 + (i % 2) * 11, fill: color });
    });
    view.paint(kit.layer);

    const ratioText = formatNumber(v.ratio, 1);
    const far = formatNumber(hit.range, 1);
    if (v.topic === 'share') {
      const { X, Y } = axes(kit, GRAPH, 100, 100, 'jalannya ayunan (%)', 'bagian energi (%)');
      const pick = Array.from({ length: 41 }, (_, i) => frames[Math.round((i / 40) * (frames.length - 1))]);
      const draws: [keyof Frame['energy'], string][] = [['height', COLORS.left], ['arm', COLORS.arm], ['swing', COLORS.cold], ['ball', COLORS.ball]];
      for (const [key, color] of draws) kit.path(curve(pick.map((f, i) => [X(i * 2.5), Y(pct(f.energy[key]))])), color, 2);
      const u = moves ? Math.min(1, t / swingTime()) * 100 : 0;
      kit.line(X(u), Y(0), X(u), Y(100), '#ffffff', 1, '3 3');
      kit.text(332, 240, moves ? 'kanan: saat bola lepas' : 'tidak ada ayunan', 'k-muted', 'middle');
    } else {
      const top = niceMax(Math.max(best.range, 0.1));
      const { X, Y } = axes(kit, GRAPH, 8, top, 'lengan panjang / pendek', 'jarak (m)');
      kit.path(curve(line.map(([r, d]) => [X(r), Y(d)])), COLORS.good, 2.2);
      kit.circle(X(v.ratio), Y(hit.range), 4.5, '#ffffff', '#0f172a');
      kit.text(332, 240, `terjauh di ${formatNumber(best.ratio, 1)} kali`, 'k-muted', 'middle', COLORS.good);
    }
    const share = formatNumber(pct(last.energy.ball), 0);
    const near = hit.range >= 0.95 * best.range;
    const [words, color] = !moves ? ['Beban kalah: lengan tidak mau berayun', COLORS.bad]
      : v.topic === 'ratio' ? (near ? ['Perbandingan lengan yang baik untuk beban ini', COLORS.good] : v.ratio < best.ratio ? ['Lengan terlalu pendek: ujungnya kurang cepat', COLORS.warn] : ['Lengan terlalu panjang: terlalu berat diayun', COLORS.warn])
        : loose ? ['Bola lepas: energi yang lain tertinggal di alat', COLORS.warn]
          : [t >= swingTime() - 1e-6 ? `Saat lepas, bola membawa ${share}% energi beban` : 'Beban turun, energinya terbagi', COLORS.good];
    kit.text(12, 18, `Beban ${v.weight} kg, bola ${formatNumber(v.ball, 1)} kg`, 'k-strong');
    kit.text(388, 18, moves ? `jarak ${far} m` : 'tidak bergerak', 'k-strong', 'end', moves ? COLORS.mark : COLORS.bad);
    kit.text(12, 34, `lengan panjang ${ratioText} kali lengan pendek`, 'k-text');
    kit.text(200, 272, words, 'k-strong', 'middle', color);
    kit.text(200, 288, 'Diperlambat 4 kali. Lepas 45° sebelum tegak. 100% = M g h.', 'k-muted', 'middle');
    return {
      formulaHtml: `M g h = ${v.weight} × 9,81 × ${formatNumber(b.short * 1.70711, 3)} = <b>${formatNumber(all, 0)} J</b>`,
      items: [
        { label: 'Energi bola saat lepas', value: moves ? formatNumber(last.energy.ball, 0) : '0', unit: 'J' },
        { label: 'Laju bola saat lepas', value: formatNumber(Math.hypot(...last.ballV), 1), unit: 'm/s' },
        { label: 'Batas jarak 2 (M/m) h', value: formatNumber(idealRange(b), 0), unit: 'm' },
      ],
      note: 'Beban dipasang mati di lengan dan bola diletakkan di mangkuk ujung lengan. Lengan pendek 0,5 m, balok 2 kg tiap meter. Tanpa gesekan dan hambatan udara.',
    };
  };

  const run = runner<Values>({ topic: 'share', weight: 50, ball: 1, ratio: 4 }, preview, end, draw, prepare, orbit.reset, kit.destroy);
  return run.scene;
}
