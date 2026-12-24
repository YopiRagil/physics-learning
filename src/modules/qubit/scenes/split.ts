// Dasar level: silver atoms in an uneven magnetic field land in two spots; a second, turned magnet gives cos²(θ/2).
import { chanceAlong, splitting } from '../../../core/physics/qubit';
import { formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera, type Vec3 } from '../../../core/view3d';
import { axes, bar, COLORS, draws, spread, stage } from './view';

interface Values {
  setup: string; // guess, one, two
  gradient: number; // T/m
  angle: number; // degrees, second magnet
}

const PLAY = 10;
const FLIGHT = 2;
const GRAPH = { x: 276, y: 66, width: 108, height: 130 };
const ATOMS = 200; // atoms that reach the screen
const [START, IN, OUT, STOP, SCREEN] = [-92, -62, -26, 0, 100];
const SECOND = { from: 24, to: 58 };
const WEDGE: [number, number][] = [[7, 0], [20, -13], [30, -13], [30, 13], [20, 13]];
const BASE: [number, number][] = [[-30, -13], [-16, -13], [-16, 13], [-30, 13]];
const RIDGES: [number, number][][] = [[[-16, -13], [-8, -13], [-8, -8], [-16, -5]], [[-16, 5], [-8, 8], [-8, 13], [-16, 13]]];

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 122, cy: 158, scale: 1, yaw: 0.6, pitch: 0.24 };
  const { kit, view, svg } = stage(host, 'Atom perak melewati magnet lalu mengenai layar, dan grafik hasilnya', camera);
  const orbit = attachOrbit(svg, camera, () => draw());
  let v: Values = { setup: 'one', gradient: 1000, angle: 90 };
  let played: number | null = null;

  const draw = (): Readout => {
    const time = played ?? PLAY;
    const two = v.setup === 'two';
    const guess = v.setup === 'guess';
    const turn = (v.angle * Math.PI) / 180;
    const chance = chanceAlong(turn);
    const slope = (v.gradient / 1000) * 0.21; // drawn far larger than it is
    /** Sideways shift at x behind the start of a magnet that spans from..to. */
    const shift = (x: number, from: number, to: number) => (x <= from ? 0 : x <= to ? (slope * (x - from) ** 2) / (2 * (to - from)) : slope * (x - (from + to) / 2));
    const upper = (x: number) => shift(x, IN, OUT);
    const middle: Vec3 = [0, two ? upper((SECOND.from + SECOND.to) / 2) : 0, 0];
    const wallY = two ? upper(SCREEN) : 0;
    const axis: Vec3 = [0, Math.cos(turn), Math.sin(turn)];
    // where atom i is at position x
    const path = (i: number, x: number): Vec3 => {
      const [dy, dz] = [spread(i, 1) * 2, spread(i, 2) * 4.5];
      if (guess) return [x, shift(x, IN, OUT) * (2 * draws(i, 3) - 1) + dy, dz];
      if (!two) return [x, shift(x, IN, OUT) * (draws(i, 3) < 0.5 ? 1 : -1) + dy, dz];
      const sign = draws(i, 3) < chance ? 1 : -1;
      const more = shift(x, SECOND.from, SECOND.to) * sign;
      return [x, upper(x) + axis[1] * more + dy, axis[2] * more + dz];
    };

    kit.clear();
    view.box([START - 6, 0, 0], [16, 24, 24], COLORS.oven, { bias: -30 });
    const magnet = (from: number, to: number, at: Vec3, tilt: number, opacity: number) => {
      bar(view, camera, WEDGE, from, to, at, tilt, COLORS.north, { opacity });
      bar(view, camera, BASE, from, to, at, tilt, COLORS.south, { opacity });
      for (const ridge of RIDGES) bar(view, camera, ridge, from, to, at, tilt, COLORS.south, { opacity, bias: 0.5 });
    };
    magnet(IN, OUT, [0, 0, 0], 0, 0.9);
    view.box([SCREEN + 2, wallY, 0], [3, 84, 76], COLORS.screen, { bias: -200 });
    if (two) {
      magnet(SECOND.from, SECOND.to, middle, turn, 0.62);
      const edge = upper(STOP) * 0.3;
      view.box([STOP, edge - 17, 0], [4, 34, 30], COLORS.stop, { bias: 4 });
    }
    // faint tracks of the two beams
    const track = (from: number, to: number, f: (x: number) => Vec3, color: string) => view.line(Array.from({ length: 21 }, (_, k) => f(from + ((to - from) * k) / 20)), color, 1.2, { opacity: 0.55, dash: '4 3', bias: 20 });
    track(START, IN, (x) => [x, 0, 0], COLORS.atom);
    if (!guess) for (const sign of [1, -1]) {
      if (!two) track(IN, SCREEN, (x) => [x, sign * shift(x, IN, OUT), 0], sign > 0 ? COLORS.up : COLORS.down);
      else {
        track(IN, sign > 0 ? SECOND.from : STOP, (x) => [x, sign * upper(x), 0], sign > 0 ? COLORS.up : COLORS.down);
        if ((sign > 0 ? chance : 1 - chance) > 0.001) track(SECOND.from, SCREEN, (x) => { const m = sign * shift(x, SECOND.from, SECOND.to); return [x, upper(x) + axis[1] * m, axis[2] * m]; }, sign > 0 ? COLORS.up : COLORS.down);
      }
    }
    const isUp = (i: number) => draws(i, 3) < (two ? chance : 0.5);
    const tint = (i: number) => (guess ? COLORS.atom : isUp(i) ? COLORS.up : COLORS.down);
    let landed = 0;
    let along = 0;
    const heights: number[] = [];
    for (let i = 0; i < ATOMS; i += 1) {
      const part = (time - ((PLAY - FLIGHT) * i) / ATOMS) / FLIGHT;
      if (part >= 1) {
        landed += 1;
        if (isUp(i)) along += 1;
        const p = path(i, SCREEN);
        heights.push(p[1] / shift(SCREEN, IN, OUT));
        view.ball([SCREEN, p[1], p[2]], 1.9, tint(i), { bias: 40 });
      } else if (part > 0 && i % 4 === 0) {
        const x = START + (SCREEN - START) * part;
        const color = x < IN || (two && x > STOP && x < SECOND.from) ? (two && x > STOP ? COLORS.up : COLORS.atom) : two && x < SECOND.from ? COLORS.up : tint(i);
        view.ball(path(i, x), 2.6, color, { bias: 60 });
        // its partner that the first magnet sends down ends on the stop
        if (two && x > IN && x < STOP) view.ball([x, -upper(x), 0], 2.6, COLORS.down, { bias: 60 });
      }
    }
    view.label([START - 6, 12, 0], 'k-text', 'tungku', { dy: -10 });
    view.label([(IN + OUT) / 2, 30, 0], 'k-text', two ? 'magnet 1' : 'magnet', { dy: -12 });
    if (two) view.label([(SECOND.from + SECOND.to) / 2, middle[1] + 36, 0], 'k-text', 'magnet 2', { dy: -10 });
    view.label([SCREEN, wallY + 42, 0], 'k-text', 'layar', { dy: -10 });
    view.paint(kit.layer);

    if (two) {
      const { X, Y } = axes(kit, GRAPH, 180, 100, 'sudut magnet 2 (°)', 'searah magnet 2 (%)');
      kit.path(`M ${Array.from({ length: 61 }, (_, k) => k * 3).map((a) => `${X(a).toFixed(1)} ${Y(100 * chanceAlong((a * Math.PI) / 180)).toFixed(1)}`).join(' L ')}`, COLORS.up, 2);
      if (landed) kit.circle(X(v.angle), Y((100 * along) / landed), 4.5, '#ffffff', '#0f172a');
      kit.text(326, 240, 'putih: hasil di layar', 'k-muted', 'middle');
    } else {
      // counts by height on the screen
      kit.path(`M ${GRAPH.x} ${GRAPH.y} V ${GRAPH.y + GRAPH.height} H ${GRAPH.x + GRAPH.width}`, 'var(--c-stage-muted)', 1);
      kit.text(GRAPH.x - 20, GRAPH.y - 12, 'letak di layar', 'k-muted');
      kit.text(GRAPH.x - 5, GRAPH.y + 8, 'atas', 'k-muted', 'end');
      kit.text(GRAPH.x - 5, GRAPH.y + GRAPH.height, 'bawah', 'k-muted', 'end');
      kit.text(GRAPH.x + GRAPH.width / 2, GRAPH.y + GRAPH.height + 14, 'banyak atom', 'k-muted', 'middle');
      const bins = Array.from({ length: 13 }, () => 0);
      for (const h of heights) bins[Math.max(0, Math.min(12, Math.round((h + 1.2) * 5)))] += 1;
      const most = Math.max(...bins, 1);
      bins.forEach((count, k) => kit.rect(GRAPH.x + 1, GRAPH.y + GRAPH.height - 10 * (k + 1) + 1, (count / Math.max(most, guess ? 60 : 100)) * GRAPH.width, 8, guess ? COLORS.atom : k > 6 ? COLORS.up : COLORS.down, 'none', 1));
    }

    const mm = splitting(v.gradient) * 1000;
    const name = guess ? 'Dugaan: magnet kecil biasa' : two ? `Magnet 2 diputar ${formatNumber(v.angle, 0)}°` : 'Atom perak sungguhan';
    kit.text(12, 18, name, 'k-strong');
    kit.text(388, 18, two ? `peluang ${formatNumber(100 * chance, 1)}%` : guess ? 'jejak melebar' : 'dua noda', 'k-strong', 'end', guess ? COLORS.warn : COLORS.good);
    kit.text(12, 34, `${landed} atom di layar`, 'k-text');
    const status = guess ? 'Dugaan ini salah: percobaan tidak menunjukkan jejak rata'
      : !two ? 'Hanya dua noda: spin selalu terukur atas atau bawah'
      : v.angle === 0 ? 'Arahnya sama: semua atom terukur atas lagi'
      : v.angle === 180 ? 'Magnetnya terbalik: tidak ada yang searah magnet 2'
      : v.angle === 90 ? 'Tegak lurus: separuh ke satu noda, separuh ke noda lain'
      : 'Tetap dua noda, hanya banyak atomnya yang berbeda';
    kit.text(200, 272, status, 'k-strong', 'middle', guess ? COLORS.warn : COLORS.good);
    kit.text(200, 288, two ? 'Jingga: searah kutub merah magnet itu. Biru: berlawanan.' : 'Belokan atom digambar jauh lebih besar daripada aslinya.', 'k-muted', 'middle');
    return {
      formulaHtml: two
        ? `P = cos²(θ/2) = cos²(${formatNumber(v.angle / 2, 1)}°) = <b>${formatNumber(100 * chance, 1)}%</b>`
        : `jarak dua noda = (μ<sub>B</sub> G / m) (L / v)² = <b>${formatNumber(mm, 2)} mm</b>`,
      items: two
        ? [{ label: 'Terukur searah magnet 2', value: along, unit: `dari ${landed} atom` }, { label: 'Terukur berlawanan', value: landed - along, unit: `dari ${landed} atom` }, { label: 'Jarak dua noda tepat di belakang satu magnet', value: formatNumber(mm, 2), unit: 'mm' }]
        : [{ label: guess ? 'Lebar jejak tepat di belakang magnet' : 'Jarak dua noda tepat di belakang magnet', value: formatNumber(mm, 2), unit: 'mm' }, ...(guess ? [] : [{ label: 'Terukur atas', value: along, unit: `dari ${landed} atom` }, { label: 'Terukur bawah', value: landed - along, unit: `dari ${landed} atom` }])],
      note: 'Contoh: magnet 3,5 cm dan laju atom 550 m/s, sama untuk semua atom. Jejaknya digambar sebagai noda pendek; di percobaan 1922 bentuknya seperti dua garis yang bertemu di ujungnya. Hasil acaknya sama setiap kali diulang.',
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
