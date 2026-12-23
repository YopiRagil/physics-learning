// Menengah level: pushing a nail into a board. The sharp tip multiplies the pressure of the thumb.
import { type BoardKey, BOARDS, disc, pressureOf } from '../../../core/physics/pressure';
import { formatFixed, formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera } from '../../../core/view3d';
import { axes, COLORS, niceMax, stage } from './view';

interface Values {
  board: BoardKey;
  force: number; // N
  tip: number; // mm
  head: number; // mm
}

const PLAY = 5;
const WIDEST = 3; // mm
const GRAPH = { x: 276, y: 66, width: 108, height: 130 };

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 112, cy: 172, scale: 1, yaw: 0.45, pitch: 0.3 };
  const { kit, view, svg } = stage(host, 'Paku yang ditekan ke papan, serta grafik tekanan terhadap lebar ujung paku', camera);
  const orbit = attachOrbit(svg, camera, () => draw());
  let v: Values = { board: 'soft', force: 50, tip: 0.6, head: 8 };
  let played: number | null = null;
  let time = 0;

  const draw = (): Readout => {
    const board = BOARDS[v.board];
    const tip = pressureOf(v.force, disc(v.tip / 1000)) / 1e6; // MPa
    const thumb = pressureOf(v.force, disc(v.head / 1000)) / 1e6;
    const strength = board.strength / 1e6;
    const enters = tip > strength;
    const goal = enters ? Math.min(34, 12 + 14 * Math.log2(tip / strength + 0.3)) : 0;
    const f = played === null ? 0 : played / PLAY;
    const deep = goal * f;
    const shake = !enters && played !== null && played < PLAY ? 0.8 * Math.sin(time * 26) : 0;

    kit.clear();
    view.box([0, -22, 0], [150, 44, 76], board.color, { bias: -200 });
    for (let i = 0; i < 5; i += 1) view.line([[-75, -8 - i * 8, 38], [75, -6 - i * 8, 38]], '#00000040', 1.2, { bias: -100 });
    const point = 0.5 - deep;
    const w = Math.max(0.6, v.tip * 1.6);
    const x = shake;
    view.face([[x - w, point, 1], [x + w, point, 1], [x + 5, point + 14, 1], [x - 5, point + 14, 1]], '#cbd5e1', { bias: 20 });
    view.cylinder([x, point + 14, 0], 5, 44, '#94a3b8', { bias: 21 });
    view.cylinder([x, point + 58, 0], 5 + v.head * 0.9, 4, '#cbd5e1', { bias: 25 });
    view.ball([x, point + 74, 0], 13, '#d6a77a', { bias: 60 });
    view.box([x + 2, point + 92, 0], [20, 26, 18], '#d6a77a', { bias: 40 });
    view.face([[-75, -44, 38.5], [75, -44, 38.5], [75, 0, 38.5], [-75, 0, 38.5]], board.color, { opacity: 0.45, bias: 150 });
    const push = 14 + v.force * 0.13;
    view.arrow([-44, point + 78 + push / 2, 0], [-44, point + 78 - push / 2, 0], COLORS.force, 6, { bias: 200 });
    if (played !== null) for (let i = 0; i < 6; i += 1) {
      const a = Math.PI + (i * Math.PI) / 5;
      view.line([[x + 4 * Math.cos(a), point - 1 + 4 * Math.sin(a), 0], [x + 13 * Math.cos(a), point - 1 + 13 * Math.sin(a), 0]], enters ? COLORS.good : COLORS.warn, 1.8, { bias: 210 });
    }
    view.paint(kit.layer);

    const at = (d: number) => pressureOf(v.force, disc(d / 1000)) / 1e6;
    const most = niceMax(Math.max(strength * 3, at(WIDEST) * 2));
    const { X, Y } = axes(kit, GRAPH, WIDEST, most, 'lebar ujung paku (mm)', 'tekanan (MPa)');
    kit.line(X(0), Y(strength), X(WIDEST), Y(strength), COLORS.warn, 1.2, '4 4');
    kit.text(X(WIDEST), Y(strength) - 5, 'batas papan', 'k-muted', 'end', COLORS.warn);
    kit.path(`M ${Array.from({ length: 121 }, (_, i) => i / 120).map((q) => 0.05 + q * (WIDEST - 0.05)).filter((d) => at(d) <= most).map((d) => `${X(d).toFixed(1)} ${Y(at(d)).toFixed(1)}`).join(' L ')}`, COLORS.press, 2.2);
    kit.circle(X(v.tip), Y(Math.min(most, tip)), 4.5, '#ffffff', '#0f172a');

    kit.text(12, 18, `Ujung paku ${formatNumber(tip, tip < 100 ? 1 : 0)} MPa`, 'k-strong', 'start', COLORS.press);
    kit.text(388, 18, board.name, 'k-strong', 'end', '#e9c08a');
    kit.text(12, 34, `di ibu jari hanya ${formatNumber(thumb, 2)} MPa`, 'k-text');
    kit.text(200, 272, enters ? 'Tekanan ujungnya melebihi kekuatan papan: paku bisa masuk' : 'Tekanan ujungnya belum cukup: paku tidak masuk', 'k-strong', 'middle', enters ? COLORS.good : COLORS.warn);
    kit.text(200, 288, 'Kuning: gaya tekan. Gaya di kepala dan di ujung sama besar.', 'k-muted', 'middle');
    return {
      formulaHtml: `p<sub>ujung</sub> = F / (¼ π d²) = ${formatNumber(v.force, 0)} N / ${formatNumber(disc(v.tip), 3)} mm² = <b>${formatNumber(tip, tip < 100 ? 1 : 0)} MPa</b>`,
      items: [
        { label: 'Tekanan di ujung', value: formatNumber(tip, tip < 100 ? 1 : 0), unit: 'MPa' },
        { label: 'Tekanan di ibu jari', value: formatNumber(thumb, 2), unit: 'MPa' },
        { label: 'Tekanan diperbesar', value: formatNumber((v.head / v.tip) ** 2, 0), unit: 'kali' },
        { label: 'Gaya terkecil supaya masuk', value: formatNumber(board.strength * disc(v.tip / 1000), 1), unit: 'N' },
      ],
      note: `Kekuatan papan (${formatNumber(strength, 0)} MPa) adalah contoh. Setelah masuk, gesekan di sisi paku menambah gaya yang dibutuhkan; itu tidak dihitung. Lebar ujung digambar lebih besar.`,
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
