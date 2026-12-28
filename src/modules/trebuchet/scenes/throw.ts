// Dasar level: a heavy weight falls, the long arm throws a ball over a field. Too early, too late or just right.
import { after, build, flight, type Frame, idealRange, ranges, releaseIndex, STEP, swing } from '../../../core/physics/trebuchet';
import { STANDARD_GRAVITY } from '../../../core/physics/constants';
import { formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera, type Vec3 } from '../../../core/view3d';
import { axes, COLORS, curve, DEG, GRAPH, machine, niceMax, runner, stage } from './view';

interface Values { weight: number; release: number }

const SLOW = 3;
const FIELD = 10; // px per metre of the flight
const BIG = 23; // px per metre of the machine, drawn enlarged
const AFTER = 1.2; // s of arm motion after the release

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 60, cy: 242, scale: 1, yaw: 0.2, pitch: 0.22 };
  const { kit, view, svg } = stage(host, 'Pelontar beban jatuh melempar bola ke lapangan bertanda jarak', camera);
  const orbit = attachOrbit(svg, camera, () => run.redraw(), { yaw: 0.45, pitch: [0.08, 0.6] });

  let b = build({});
  let frames: Frame[] = [];
  let rest: Frame[] = [];
  let curveData: { angle: number; range: number }[] = [];
  let best = { angle: 0, range: 1 };
  let hit = { time: 0, range: 0, height: 0 };

  const prepare = (v: Values) => {
    b = build({ weight: v.weight });
    const s = swing(b);
    const k = releaseIndex(s, v.release * DEG);
    frames = s.frames.slice(0, k + 1);
    rest = after(s, k, AFTER);
    curveData = ranges(s, 90);
    best = curveData.reduce((a, r) => (r.range > a.range ? r : a));
    hit = flight(b, frames[k]);
  };
  const swingTime = () => (frames.length - 1) * STEP;
  const end = () => (swingTime() + hit.time) * SLOW + 0.6;

  const draw = (v: Values, clock: number): Readout => {
    kit.clear();
    const t = clock / SLOW;
    const flying = t - swingTime();
    const last = frames[frames.length - 1];
    const loose = flying > 0;
    const pose = loose ? rest[Math.min(rest.length - 1, Math.floor(flying / (2 * STEP)))] : frames[Math.min(frames.length - 1, Math.round(t / STEP))];
    view.box([78, -3, 0], [262, 6, 56], COLORS.ground, { bias: -900 });
    for (let m = 0; m <= 20; m += 5) {
      view.line([[m * FIELD, 0.5, -26], [m * FIELD, 0.5, 26]], '#e2e8f0', 1, { bias: -500, opacity: 0.6 });
      view.label([m * FIELD, 0, 28], 'k-muted', m === 20 ? '20 m' : String(m), { dy: 12 });
    }
    // the release point stands above the 0 m line
    const put = machine(view, b, pose, [-last.ball[0] * BIG, 0, 0], BIG, !loose);
    const from = put(last.ball);
    // blend from the enlarged machine to the scale of the field
    const spot = (time: number): Vec3 => {
      const u = hit.time > 0 ? time / hit.time : 1;
      const y = hit.height + last.ballV[1] * time - (STANDARD_GRAVITY * time * time) / 2;
      return [last.ballV[0] * time * FIELD, from[1] * (1 - u) + (y - hit.height * (1 - u)) * FIELD + 3 * u, 0];
    };
    if (loose) {
      const now = Math.min(flying, hit.time);
      view.line(Array.from({ length: 31 }, (_, i) => spot((now * i) / 30)), COLORS.mark, 1.4, { bias: 200, dash: '3 3' });
      view.ball(spot(now), 4.5, COLORS.ball, { bias: 400 });
    }
    view.paint(kit.layer);

    const { X, Y } = axes(kit, GRAPH, 90, niceMax(best.range), 'lepas (° sebelum tegak)', 'jarak (m)');
    kit.path(curve(curveData.map((r) => [X(r.angle / DEG), Y(r.range)])), COLORS.good, 2.2);
    kit.circle(X(v.release), Y(hit.range), 4.5, '#ffffff', '#0f172a');
    kit.text(332, 240, `terjauh ${formatNumber(best.range, 1)} m`, 'k-muted', 'middle', COLORS.good);

    const landed = flying >= hit.time;
    const far = formatNumber(hit.range, 1);
    const fine = hit.range >= 0.9 * best.range;
    const early = v.release * DEG > best.angle;
    const [words, color] = !loose ? ['Beban jatuh, lengan panjang mengayun bola', COLORS.cold]
      : fine ? ['Saat lepas yang pas: dekat jarak terjauh', COLORS.good]
        : early ? ['Terlalu awal: bola melambung dan jatuh dekat', COLORS.warn]
          : ['Terlambat: bola terlempar terlalu mendatar', COLORS.warn];
    kit.text(12, 18, `Beban ${v.weight} kg, bola 1 kg`, 'k-strong');
    kit.text(388, 18, landed ? `jarak ${far} m` : loose ? 'bola terbang' : 'lengan mengayun', 'k-strong', 'end', COLORS.mark);
    kit.text(12, 34, `bola lepas ${v.release}° sebelum lengan tegak`, 'k-text');
    kit.text(200, 272, words, 'k-strong', 'middle', color);
    kit.text(200, 288, 'Diperlambat 3 kali. Alat digambar lebih besar daripada lapangan.', 'k-muted', 'middle');
    return {
      formulaHtml: `jarak = <b>${far} m</b>`,
      items: [
        { label: 'Laju bola saat lepas', value: formatNumber(Math.hypot(...last.ballV), 1), unit: 'm/s' },
        { label: 'Lama terbang', value: formatNumber(hit.time, 1), unit: 'detik' },
        { label: 'Batas bila semua energi beban masuk ke bola', value: formatNumber(idealRange(b), 0), unit: 'm' },
      ],
      note: 'Alat contoh: lengan panjang 2 m, lengan pendek 0,5 m. Jarak diukur dari titik lepas. Gesekan dan hambatan udara diabaikan.',
    };
  };

  const run = runner<Values>({ weight: 50, release: 60 }, end, end, draw, prepare, orbit.reset, kit.destroy);
  return run.scene;
}
