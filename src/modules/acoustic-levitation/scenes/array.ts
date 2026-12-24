// Lanjut level: two boards of small emitters; the delays of the emitters choose where the bead hovers.
import { AIR, BOARD, boardHold, boards, distance, peakPressure, type Point, pressureAt, wavelength } from '../../../core/physics/acoustic-levitation';
import { formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera } from '../../../core/view3d';
import { axes, COLORS, niceMax, stage } from './view';

interface Values {
  side: number;
  x: number; // mm
  y: number; // mm
  power: number; // %
}

const PX = 1.5; // px per mm
const PLAY = 6;
const GRAPH = { x: 276, y: 66, width: 108, height: 130 };
const WHEEL = ['#ef4444', '#f97316', '#eab308', '#22c55e', '#06b6d4', '#3b82f6', '#8b5cf6', '#ec4899'];

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 120, cy: 152, scale: 1, yaw: 0.3, pitch: 0.24 };
  const { kit, view, svg } = stage(host, 'Dua papan pemancar kecil berhadapan dengan butir di antaranya, dan grafik tunda tiap pemancar', camera);
  const orbit = attachOrbit(svg, camera, () => draw());
  let v: Values = { side: 7, x: 15, y: 0, power: 60 };
  let played: number | null = null;
  let known = '';
  let holds: number[] = [];
  const PARTS = 10;

  const draw = (): Readout => {
    const strength = (BOARD.strength * v.power) / 100;
    const key = `${v.side} ${v.x} ${v.y} ${v.power}`;
    if (key !== known) {
      known = key;
      holds = Array.from({ length: PARTS + 1 }, (_, i) => boardHold(v.side, [(v.x * i) / PARTS / 1e3, (v.y * i) / PARTS / 1e3, 0], strength));
    }
    const lost = holds.findIndex((h) => h < 1); // first step of the way where the bead drops
    const way = played === null ? 1 : Math.min(1, played / (PLAY - 1));
    const share = way * way * (3 - 2 * way);
    const focus: Point = [(v.x * share) / 1e3, (v.y * share) / 1e3, 0];
    const list = boards(v.side, focus);
    const fell = lost >= 0 && share >= lost / PARTS;
    const hold = holds[Math.round(share * PARTS)];

    kit.clear();
    const mm = (p: Point) => p.map((q) => q * 1e3 * PX) as [number, number, number];
    const wide = (v.side * BOARD.pitch * 1e3 * PX) / 2 + 3;
    const high = BOARD.half * 1e3 * PX;
    view.box([0, -high - 9, 0], [wide * 2, 6, wide * 2], '#1e3a5f', { bias: -900 });
    view.box([0, high + 9, 0], [wide * 2, 6, wide * 2], '#1e3a5f', { bias: 900 });
    for (const { at, top, phase } of list) {
      const turn = (((phase / (2 * Math.PI)) % 1) + 1) % 1;
      const [x, y, z] = mm(at);
      view.cylinder([x, top ? y : y - 6, z], 5.4, 6, WHEEL[Math.floor(turn * WHEEL.length)], { bias: top ? 500 : -600 });
    }
    // sound pressure in an upright window around the focus
    const cell = 1;
    const cells: [number, number, number][] = [];
    for (let i = -13; i <= 13; i += 1) for (let j = -10; j <= 10; j += 1) cells.push([i * cell, j * cell, pressureAt(list, [focus[0] + (i * cell) / 1e3, focus[1] + (j * cell) / 1e3, 0], strength)]);
    const most = Math.max(...cells.map((c) => c[2]));
    const s = (cell / 2) * PX;
    const [fx, fy] = mm(focus);
    for (const [dx, dy, p] of cells) {
      if (p < most * 0.05) continue;
      const [x, y] = [fx + dx * PX, fy + dy * PX];
      view.face([[x - s, y - s, 0], [x + s, y - s, 0], [x + s, y + s, 0], [x - s, y + s, 0]], COLORS.high, { opacity: Math.min(1, 1.1 * (p / most)), bias: 0 });
    }
    const fallX = lost >= 0 ? ((v.x * lost) / PARTS) * PX : fx;
    const fallFrom = lost >= 0 ? ((v.y * lost) / PARTS) * PX : fy;
    const since = played === null ? 9 : Math.max(0, share - Math.max(0, lost) / PARTS) * 5;
    const beadY = fell ? Math.max(-high + 4, fallFrom - 120 * since * since) : fy;
    view.ball([fell ? fallX : fx, beadY, 0], 4, COLORS.bead, { bias: 300 });
    view.paint(kit.layer);

    // delays of the middle row of the lower board: the farthest emitter goes first
    const middle = (v.side - 1) / 2;
    const row = list.filter((e) => !e.top && Math.abs(e.at[2]) < 1e-9);
    const farthest = Math.max(...row.map((e) => distance(e.at, focus)));
    const delay = (at: Point) => ((farthest - distance(at, focus)) / AIR.speed) * 1e6;
    const endFocus: Point = [v.x / 1e3, v.y / 1e3, 0];
    const largest = Math.max(...row.map((e) => (Math.max(...row.map((q) => distance(q.at, endFocus))) - distance(e.at, endFocus)) / AIR.speed), 5e-6) * 1e6;
    const { X, Y } = axes(kit, GRAPH, 90, niceMax(Math.max(largest * 1.05, delay(row[Math.round(middle)].at))), 'letak pemancar (mm)', 'tunda (µs)', false);
    const place = (x: number) => X(x * 1e3 + 45);
    for (const mark of [-40, 0, 40]) kit.text(place(mark / 1e3), 210, String(mark).replace('-', '−'), 'k-muted', 'middle');
    kit.line(place(focus[0]), GRAPH.y, place(focus[0]), GRAPH.y + GRAPH.height, COLORS.node, 1, '3 3');
    kit.path(`M ${row.map((e) => `${place(e.at[0]).toFixed(1)} ${Y(delay(e.at)).toFixed(1)}`).join(' L ')}`, COLORS.high, 1.6);
    for (const e of row) kit.circle(place(e.at[0]), Y(delay(e.at)), 3.4, '#ffffff', '#0f172a');
    kit.text(326, 240, 'hijau: letak titik fokus', 'k-muted', 'middle');

    const total = v.side * v.side * 2;
    kit.text(12, 18, `${total} pemancar, daya ${formatNumber(v.power, 0)}%`, 'k-strong');
    kit.text(388, 18, `gaya ${formatNumber(hold, 1)} kali berat`, 'k-strong', 'end', hold >= 1 ? COLORS.good : COLORS.warn);
    kit.text(12, 34, `fokus: ${formatNumber(focus[0] * 1e3, 1).replace('-', '−')} mm ke samping, ${formatNumber(focus[1] * 1e3, 1).replace('-', '−')} mm ke atas`, 'k-text');
    const status = fell ? (lost === 0 ? 'Bunyinya terlalu lemah: butir jatuh sejak awal' : 'Terlalu jauh dari tengah: gayanya kalah, butir jatuh') : played !== null && way < 1 && (v.x !== 0 || v.y !== 0) ? 'Tundanya diubah pelan-pelan, butir ikut bergeser' : 'Semua gelombang tiba bersamaan di titik fokus';
    kit.text(200, 272, status, 'k-strong', 'middle', fell ? COLORS.warn : COLORS.good);
    kit.text(200, 288, 'Warna pemancar: fasenya. Jingga: tempat bunyi paling kuat.', 'k-muted', 'middle');
    return {
      formulaHtml: `tunda = (d<sub>terjauh</sub> − d) / v, paling besar <b>${formatNumber(Math.max(...row.map((e) => delay(e.at))), 1)} µs</b> = ${formatNumber((Math.max(...row.map((e) => delay(e.at))) / 1e6) * BOARD.frequency, 2)} periode`,
      items: [
        { label: 'Panjang gelombang', value: formatNumber(wavelength(BOARD.frequency) * 1e3, 2), unit: 'mm' },
        { label: 'Bunyi terkuat di dekat butir', value: formatNumber(20 * Math.log10(most / peakPressure(0)), 0), unit: 'dB' },
        { label: 'Satu periode', value: formatNumber(1e6 / BOARD.frequency, 0), unit: 'µs' },
      ],
      note: 'Butir styrofoam. Tiap pemancar dianggap sumber titik yang sama kuat ke semua arah, dengan kekuatan contoh. Pantulan dari papan diabaikan. Papan atas diberi tambahan setengah periode agar di fokus terbentuk simpul tekanan.',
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
