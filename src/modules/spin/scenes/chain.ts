// Lanjut level: three magnets in a row. Magnet 1 prepares "up"; magnet 2 is turned; its beams are stopped, watched or joined again.
import { chain, follow, type Middle } from '../../../core/physics/spin';
import { formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera, type Vec3 } from '../../../core/view3d';
import { COLORS, magnet, plate, stage, timeline, tint, turned } from './view';

interface Values {
  middle: Middle;
  second: number; // degrees
  third: number; // degrees
  atoms: number;
}

const RAD = Math.PI / 180;
const APART = 13;
const MAGNETS = [[-112, -84], [-36, -8], [40, 68]] as const;
const [GATE1, GATE2, END] = [-62, 14, 104];
const BARS = { x: 284, y: 66, width: 100, height: 130 };

/** How far from the axis an atom is at x, 0..1, when it leaves magnet `k` on one side and is led back before the next one. */
function off(x: number): [number, number] {
  const k = x < MAGNETS[1][0] ? 0 : x < MAGNETS[2][0] ? 1 : 2;
  const gate = [GATE1, GATE2, END][k];
  const from = MAGNETS[k][0] + 8;
  if (x <= from) return [k, 0];
  if (x <= gate) return [k, ((x - from) / (gate - from)) ** 1.5];
  return [k, Math.max(0, 1 - (x - gate) / (MAGNETS[k + 1][0] - gate))];
}

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 134, cy: 142, scale: 1, yaw: 0.42, pitch: 0.26 };
  const { kit, view, svg } = stage(host, 'Tiga magnet berurutan yang bisa diputar, dengan penahan berkas dan layar di ujung', camera);
  const orbit = attachOrbit(svg, camera, () => draw(), { yaw: 0.5, pitch: [0.1, 0.8] });
  let v: Values = { middle: 'plus', second: 90, third: 0, atoms: 400 };
  let line = timeline(400, 34, 10, 2.8);
  let played: number | null = null;

  const draw = (): Readout => {
    const time = played ?? line.end;
    const turns = [0, v.second * RAD, v.third * RAD];
    const theory = chain(v.middle, v.second, v.third);
    const done = line.counted(time);
    let [pass, along] = [0, 0];
    for (let i = 0; i < done; i += 1) {
      const { three } = follow(i, v.middle, v.second, v.third);
      if (three !== 0) pass += 1;
      if (three > 0) along += 1;
    }

    kit.clear();
    MAGNETS.forEach(([from, to], k) => {
      magnet(view, from, to, { turn: turns[k], size: 0.8, opacity: 0.8 });
      view.label([(from + to) / 2, 40, 0], 'k-text', `${k + 1}: ${formatNumber([0, v.second, v.third][k], 0)}°`, { dy: -6 });
    });
    const spot = (x: number, side: number, turn: number, far = APART): Vec3 => turned(x, side * far, 0, turn);
    const wall = (x: number, side: number, turn: number) => view.face([[2, -10], [22, -10], [22, 10], [2, 10]].map(([y, z]) => turned(x, side * y, z, turn)), COLORS.stop, { opacity: 0.9, stroke: '#e2e8f0', bias: 10 });
    wall(GATE1, -1, 0);
    if (v.middle === 'plus') wall(GATE2, -1, turns[1]);
    if (v.middle === 'minus') wall(GATE2, 1, turns[1]);
    if (v.middle === 'seen') for (const side of [1, -1]) view.line(Array.from({ length: 17 }, (_, k): Vec3 => {
      const a = (k * Math.PI) / 8;
      return turned(GATE2, side * APART + 7 * Math.cos(a), 7 * Math.sin(a), turns[1]);
    }), COLORS.theory, 2, { bias: 20 });
    plate(view, END, 24, 24);
    for (const side of [1, -1]) view.ball(spot(END, side, turns[2], 15), 4.5, tint(side), { opacity: 0.45, bias: 5 });

    // the paths themselves, faint
    const route = (from: number, to: number, k: number, side: number) => {
      const path = Array.from({ length: 19 }, (_, n): Vec3 => {
        const x = from + ((to - from) * n) / 18;
        return spot(x, side, turns[k], APART * off(x)[1]);
      });
      view.line(path, tint(side), 1.2, { opacity: 0.65, bias: 40 });
    };
    route(-120, MAGNETS[1][0] - 0.1, 0, 1);
    route(MAGNETS[0][0] + 8, GATE1, 0, -1);
    const share2 = (side: number) => (side > 0 ? Math.cos(turns[1] / 2) ** 2 : Math.sin(turns[1] / 2) ** 2);
    for (const side of [1, -1]) {
      const stopped = (v.middle === 'plus' && side < 0) || (v.middle === 'minus' && side > 0);
      if (share2(side) > 1e-9) route(MAGNETS[1][0], stopped ? GATE2 : MAGNETS[2][0] - 0.1, 1, side);
      if ((side > 0 ? theory.along : theory.against) > 1e-9) route(MAGNETS[2][0], END, 2, side);
    }
    const moving = played === null ? [] : line.flying(time);
    for (const [j, part] of moving) {
      const { two, three } = follow(line.indexOf(j), v.middle, v.second, v.third);
      const x = -120 + part * (END + 120);
      const [k, far] = off(x);
      if (three === 0 && x > GATE2) continue;
      const sides = k === 0 ? [1] : k === 2 ? [three] : two === 0 ? [1, -1].filter((side) => share2(side) > 1e-9) : [two];
      for (const side of sides) view.ball(spot(x, side, turns[k], APART * far), 3.4, far > 0.15 ? tint(side) : COLORS.atom, { bias: 60, opacity: sides.length > 1 ? 0.5 : 1 });
    }
    view.paint(kit.layer);

    kit.path(`M ${BARS.x} ${BARS.y} V ${BARS.y + BARS.height} H ${BARS.x + BARS.width}`, 'var(--c-stage-muted)', 1);
    kit.text(388, 54, 'bagian dari atom (%)', 'k-muted', 'end');
    for (const mark of [50, 100]) kit.text(BARS.x - 5, BARS.y + BARS.height * (1 - mark / 100) + 3.5, String(mark), 'k-muted', 'end');
    ([['lolos', '2', pass, theory.pass, COLORS.atom], ['searah', '3', along, theory.along, COLORS.up], ['lawan', '3', pass - along, theory.against, COLORS.down]] as const).forEach(([top, bottom, count, chance, color], k) => {
      const share = done ? count / done : 0;
      const x = BARS.x + 4 + k * 37;
      kit.rect(x, BARS.y + BARS.height * (1 - share), 24, BARS.height * share, color, 'none', 0);
      kit.line(x - 3, BARS.y + BARS.height * (1 - chance), x + 27, BARS.y + BARS.height * (1 - chance), COLORS.theory, 1.6);
      kit.text(x + 12, BARS.y + BARS.height + 14, top, 'k-muted', 'middle');
      kit.text(x + 12, BARS.y + BARS.height + 26, bottom, 'k-muted', 'middle');
    });
    kit.text(330, 240, 'kuning: teori', 'k-muted', 'middle', COLORS.theory);

    const percent = (n: number) => `${formatNumber(done ? (100 * n) / done : 0, 1)}%`;
    kit.text(12, 18, { plus: 'Hanya berkas searah diteruskan', minus: 'Hanya berkas lawan diteruskan', join: 'Dua berkas digabung lagi', seen: 'Digabung, jalurnya dicatat' }[v.middle], 'k-strong');
    kit.text(388, 18, `searah magnet 3: ${percent(along)}`, 'k-strong', 'end', COLORS.up);
    kit.text(12, 34, `${formatNumber(done, 0)} atom, semuanya "atas" di magnet 1`, 'k-text');
    const status = v.middle === 'join' ? 'Tanpa catatan jalur, magnet 2 seperti tidak ada'
      : theory.pass < 1e-9 ? 'Tidak ada atom yang lolos dari magnet 2'
      : v.second === 0 || v.second === 180 ? 'Magnet 2 segaris dengan magnet 1: hasilnya tetap "atas"'
      : 'Magnet 2 mengubah keadaan: hasil "atas" tidak lagi pasti';
    kit.text(200, 272, status, 'k-strong', 'middle', theory.pass < 1e-9 ? COLORS.warn : COLORS.good);
    kit.text(200, 288, v.middle === 'join' && v.second > 0 && v.second < 180 ? 'Dua bola pucat: satu atom, kedua jalur ikut menentukan hasilnya.' : 'Biru: searah magnet. Jingga: berlawanan. Kotak abu-abu: penahan.', 'k-muted', 'middle');
    const [a, b] = [formatNumber(v.second, 0), formatNumber(Math.abs(v.third - v.second), 0)];
    const result = `<b>${formatNumber(100 * theory.along, 1)}%</b>`;
    return {
      formulaHtml: v.middle === 'join' ? `P(searah 3) = cos²(${formatNumber(v.third, 0)}°/2) = ${result}`
        : v.middle === 'seen' ? `P = cos²(${a}°/2) cos²(${b}°/2) + sin²(${a}°/2) sin²(${b}°/2) = ${result}`
        : v.middle === 'plus' ? `P = cos²(${a}°/2) × cos²(${b}°/2) = ${result}` : `P = sin²(${a}°/2) × sin²(${b}°/2) = ${result}`,
      items: [
        { label: 'Diteruskan dari magnet 2', value: percent(pass) },
        { label: 'Searah magnet 3', value: percent(along) },
        { label: 'Berlawanan dengan magnet 3', value: percent(pass - along) },
      ],
      note: 'Setelah setiap magnet, berkas dibawa kembali ke sumbu oleh alat yang tidak digambar. Alat itu dianggap sempurna. Hasil acaknya sama setiap kali diulang.',
      done: played !== null && played >= line.end,
    };
  };

  return {
    update(values) {
      v = values;
      line = timeline(v.atoms, 34, 10, 2.8);
      played = null;
      return draw();
    },
    tick(dt) {
      if (played === null || played >= line.end) played = 0;
      played = Math.min(line.end, played + dt);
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
