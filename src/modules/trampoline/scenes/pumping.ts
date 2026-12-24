// Lanjut level: standing up at the lowest point and squatting at the ends pumps energy into the swing.
import { fallingAngle, LARGEST_ANGLE, leastRise, pumpFactor, quarterTime, swingPeriod, turningAngles, type Pumping } from '../../../core/physics/trampoline';
import { formatFixed, formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera } from '../../../core/view3d';
import { axes, COLORS, onSwing, stage, swingFrame, swingScale, TOP } from './view';

interface Values {
  timing: string;
  rise: number; // cm
  loss: number; // %
  start: number; // degrees
  length: number; // m
}

const PLAY = 20;
const GRAPH = { x: 276, y: 66, width: 108, height: 130 };
const HALVES = 20; // half swings

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 120, cy: 164, scale: 1, yaw: 0.32, pitch: 0.16 };
  const { kit, view, svg } = stage(host, 'Orang berdiri dan jongkok di atas ayunan, dan grafik sudut terbesar tiap setengah ayunan', camera);
  const orbit = attachOrbit(svg, camera, () => draw());
  let v: Values = { timing: 'right', rise: 30, loss: 10, start: 10, length: 2.5 };
  let played: number | null = null;

  const draw = (): Readout => {
    const time = played ?? 0;
    const pumping = v.timing as Pumping;
    const loss = v.loss / 100;
    const rise = v.rise / 100;
    const L = v.length;
    const moves = pumping !== 'none' && rise > 0;
    const turns = turningAngles(L, rise, pumping, loss, (v.start * Math.PI) / 180, HALVES);
    const down = pumping === 'wrong' ? L - rise : L;
    const up = pumping === 'right' ? L - rise : L;
    // every half swing: down from one turning point, up to the next
    const starts = [0];
    for (let i = 0; i < HALVES; i += 1) starts.push(starts[i] + quarterTime(down, turns[i]) + quarterTime(up, turns[i + 1]));
    const now = (time / PLAY) * starts[HALVES];
    const place = (t: number) => {
      const i = Math.max(0, Math.min(HALVES - 1, starts.findLastIndex((s) => s <= t)));
      const fall = quarterTime(down, turns[i]);
      return { i, fall, inside: t - starts[i], falling: t - starts[i] < fall };
    };
    const { i: half, fall, inside, falling } = place(now);
    const sign = half % 2 ? 1 : -1;
    const angle = falling ? sign * fallingAngle(down, turns[half], Math.max(0, inside)) : -sign * fallingAngle(up, turns[half + 1], Math.max(0, starts[half + 1] - now));
    const done = half + (falling ? inside / fall / 2 : 0.5 + (inside - fall) / (starts[half + 1] - starts[half] - fall) / 2);
    let stand = 0;
    if (moves) for (let n = -4; n <= 4; n += 1) stand += (place(Math.max(0, now + n * 0.04)).falling === (pumping === 'wrong') ? 1 : 0) / 9;
    const net = pumpFactor(L, rise, pumping) * (1 - loss);
    const degrees = (a: number) => (a * 180) / Math.PI;

    kit.clear();
    swingFrame(view);
    const u = swingScale(L) / 33; // size of the figures
    const on = onSwing(L, angle);
    const widest = Math.max(...turns, 0.35);
    for (const r of moves ? [L, L - rise] : [L]) view.line(Array.from({ length: 25 }, (_, i) => onSwing(L, widest * (i / 12 - 1))(r, 0)), r === L ? COLORS.muted : COLORS.mark, 1.2, { dash: '3 4', bias: -300 });
    const board = L + 0.45; // m from the bar to the plank
    const hip = 0.4 + rise * stand; // m above the plank
    const knee = Math.sqrt(Math.max(0.0004, 0.41 ** 2 - (hip / 2) ** 2));
    const body = board - hip;
    for (const z of [-11, 11]) {
      view.line([[0, TOP, z], on(board, 0, z)], COLORS.rope, 1.8, { bias: z > 0 ? 40 : -20 });
      view.line([on(body - 0.4, -0.05, z * 0.5), on(body - 0.22, 0.06, z)], COLORS.skin, 4.5 * u, { bias: z > 0 ? 42 : -18 });
      view.line([on(board, -0.04, z * 0.45), on(board - hip / 2, knee, z * 0.45), on(body, -0.06, z * 0.45)], COLORS.trousers, 6.5 * u, { bias: z > 0 ? 30 : 8 });
    }
    view.face([on(board, -0.26, -13), on(board, 0.26, -13), on(board, 0.26, 13), on(board, -0.26, 13)], COLORS.plank, { bias: 5 });
    view.line([on(board, 0.26, 13), on(board, -0.26, 13)], COLORS.plank, 4, { bias: 6 });
    view.line([on(body, -0.06), on(body - 0.43, -0.05)], COLORS.shirt, 12 * u, { bias: 20 });
    view.ball(on(body - 0.66, -0.03), 7 * u, COLORS.skin, { bias: 24 });
    view.ball(on(L - rise * stand, 0, 9), 3.6, COLORS.mark, { bias: 200 });
    view.paint(kit.layer);

    const { X, Y } = axes(kit, GRAPH, HALVES / 2, 80, 'ayunan ke-', 'sudut terbesar (°)');
    kit.line(276, Y(70), 384, Y(70), COLORS.muted, 1, '4 3');
    kit.path(`M ${turns.map((a, i) => `${X(i / 2).toFixed(1)} ${Y(degrees(a)).toFixed(1)}`).join(' L ')}`, COLORS.muted, 1);
    turns.forEach((a, i) => kit.circle(X(i / 2), Y(degrees(a)), 2.4, i <= done + 0.001 ? (net >= 1 ? COLORS.good : COLORS.warn) : COLORS.muted, 'none'));
    kit.line(X(done / 2), GRAPH.y, X(done / 2), GRAPH.y + GRAPH.height, '#e2e8f0', 1);
    kit.text(326, 240, 'dua titik tiap ayunan', 'k-muted', 'middle');

    const last = turns[half];
    const status = v.start === 0
      ? 'Diam di titik terendah: ayunan tidak bisa mulai sendiri'
      : last >= LARGEST_ANGLE - 1e-9 ? 'Sudah 70°: model ini berhenti menambah ketinggian'
        : Math.abs(net - 1) < 0.004 ? (moves ? 'Tambahan dari kaki hampir sama dengan yang hilang' : 'Tanpa pompaan dan gesekan: ayunan tetap')
          : net > 1 ? (loss > 0 ? 'Kaki menambah lebih banyak daripada yang hilang' : 'Setiap kali berdiri di bawah, ayunan bertambah tinggi')
            : pumping === 'wrong' && rise > 0 ? 'Waktunya terbalik: kaki malah mengambil energi ayunan'
              : moves ? 'Pompaan kalah oleh gesekan: ayunan mengecil' : 'Tidak dipompa: gesekan mengecilkan ayunan';
    const growing = net > 1 && v.start > 0;
    kit.text(12, 18, `Sudut ${formatNumber(Math.abs(degrees(angle)), 0)}°`, 'k-strong');
    kit.text(388, 18, !moves ? 'jongkok terus' : stand > 0.5 ? 'berdiri' : 'jongkok', 'k-strong', 'end', stand > 0.5 ? COLORS.mark : undefined);
    kit.text(12, 34, `pusat massa ${formatFixed(L - rise * stand, 2)} m dari gantungan`, 'k-text');
    kit.text(200, 272, status, 'k-strong', 'middle', growing ? COLORS.good : COLORS.warn);
    kit.text(200, 288, 'Titik kuning: pusat massa. Geraknya dipercepat.', 'k-muted', 'middle');
    const after = degrees(turns[10]);
    return {
      formulaHtml: `(L / (L − d))³ × (1 − f) = ${formatNumber(pumpFactor(L, rise, 'right'), 2)} × ${formatNumber(1 - loss, 2)} = <b>${formatNumber(pumpFactor(L, rise, 'right') * (1 - loss), 2)}</b> bila waktunya tepat`,
      items: [
        { label: 'Energi dikali tiap setengah ayunan', value: formatNumber(net, 2), unit: '' },
        { label: 'Sudut setelah 5 ayunan', value: formatNumber(after, 1), unit: '°' },
        { label: 'Kenaikan minimal agar membesar', value: formatNumber(leastRise(L, loss) * 100, 1), unit: 'cm' },
        { label: 'Berdiri sekali tiap', value: formatNumber(swingPeriod(L) / 2, 2), unit: 's' },
      ],
      note: 'Berdiri dan jongkok dianggap terjadi seketika, dan gesekan memotong bagian energi yang sama tiap setengah ayunan. Sudut dibatasi 70°. Waktu berdiri dihitung untuk ayunan kecil. Ayunan yang lebih panjang digambar dengan skala lebih kecil.',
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
