// Dasar level: a flat strip of silver atoms (or small ordinary magnets) passes an even or uneven magnet; the plate shows the print.
import { deflection, landing, PLATE, PLATE_SPEED, stripGradient } from '../../../core/physics/spin';
import { formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera, type Vec3 } from '../../../core/view3d';
import { COLORS, magnet, oven, plate, stage, timeline, tint } from './view';

interface Values {
  kind: 'silver' | 'classical';
  field: string; // uneven, even
  strength: number; // %
}

const ATOMS = 400;
const LINE = timeline(ATOMS, 44, 8, 1.8);
const [START, FROM, TO, END] = [-104, -34, 56, 70]; // oven, magnet, plate (drawing units)
const WIDE = 13;
const FRAME = { x: 266, y: 66, width: 122, height: 130, mm: 0.3 };

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 134, cy: 146, scale: 1, yaw: 0.5, pitch: 0.26 };
  const { kit, view, svg } = stage(host, 'Atom dari tungku lewat di antara dua kutub magnet lalu menempel di pelat kaca', camera);
  const orbit = attachOrbit(svg, camera, () => draw(), { yaw: 0.6, pitch: [0.1, 0.8] });
  let v: Values = { kind: 'silver', field: 'uneven', strength: 100 };
  let played: number | null = null;

  const draw = (): Readout => {
    const time = played ?? LINE.end;
    const silver = v.kind === 'silver';
    const even = v.field === 'even';
    const strength = even ? 0 : v.strength / 100;
    const most = deflection(PLATE, PLATE_SPEED);
    const apart = 2 * most * strength * 1000; // mm, in the middle of the strip
    const done = LINE.counted(time);

    kit.clear();
    oven(view, START - 14);
    view.box([-66, 0, -21], [3, 30, 12], COLORS.stop);
    view.box([-66, 0, 21], [3, 30, 12], COLORS.stop);
    view.box([-66, 10, 0], [3, 10, 30], COLORS.stop);
    view.box([-66, -10, 0], [3, 10, 30], COLORS.stop);
    view.label([-66, -15, 0], 'k-muted', 'celah', { dy: 22 });
    magnet(view, FROM, TO, { even, opacity: 0.8 });
    plate(view, END, 28, 24);
    view.label([END, 28, 0], 'k-text', 'pelat', { dy: -8 });
    const spot = (i: number): Vec3 => {
      const { s, share } = landing(i, v.kind, strength);
      return [END, 13 * share * strength * stripGradient(s), s * WIDE];
    };
    const moving = played === null ? Array.from({ length: 9 }, (_, j) => [j * 4 + 1, (j + 0.7) / 9.6] as [number, number]) : LINE.flying(time);
    for (const [j, part] of moving) {
      const i = LINE.indexOf(j);
      const [, y, z] = spot(i);
      const { share } = landing(i, v.kind, strength);
      const x = START + part * (END - START);
      const way = Math.max(0, Math.min(1, (x - FROM) / (TO - FROM)));
      const at: Vec3 = [x, y * way * way, z];
      if (silver) view.ball(at, 3.2, way > 0.35 && strength > 0 ? tint(share) : COLORS.atom, { bias: 60 });
      else {
        const side = Math.sqrt(1 - share * share);
        view.line([[at[0] - side * 5, at[1] - share * 5, at[2]], [at[0], at[1], at[2]]], COLORS.south, 3, { bias: 60 });
        view.line([[at[0], at[1], at[2]], [at[0] + side * 5, at[1] + share * 5, at[2]]], '#ef4444', 3, { bias: 60 });
      }
    }
    for (let i = 0; i < done; i += 5) view.ball(spot(i), 1.2, silver && strength > 0 ? tint(landing(i, v.kind, strength).share) : COLORS.atom, { bias: 20 });
    view.paint(kit.layer);

    // the plate seen from the front
    kit.text(388, 56, 'pelat dari depan', 'k-muted', 'end');
    kit.rect(FRAME.x, FRAME.y, FRAME.width, FRAME.height, '#0f172a', '#64748b', 3);
    let up = 0;
    for (let i = 0; i < done; i += 1) {
      const { s, z, share } = landing(i, v.kind, strength);
      if (share > 0) up += 1;
      kit.circle(FRAME.x + FRAME.width / 2 + s * 52, FRAME.y + FRAME.height / 2 - (z * 1000 * FRAME.height) / FRAME.mm, 1.4, silver && strength > 0 ? tint(share) : COLORS.atom, 'none');
    }
    kit.text(327, 210, `tinggi bingkai ${formatNumber(FRAME.mm, 1)} mm`, 'k-muted', 'middle');
    kit.text(327, 226, silver ? 'satu titik = satu atom' : 'satu titik = satu magnet', 'k-muted', 'middle');

    kit.text(12, 18, silver ? 'Atom perak' : 'Magnet kecil biasa', 'k-strong');
    kit.text(388, 18, strength === 0 ? 'satu garis' : silver ? `terpisah ${formatNumber(apart, 2)} mm` : `melebar ${formatNumber(apart, 2)} mm`, 'k-strong', 'end', silver && strength > 0 ? COLORS.good : COLORS.warn);
    kit.text(12, 34, `${even ? 'medan rata' : 'medan tidak rata'}, kekuatan ${formatNumber(v.strength, 0)}%`, 'k-text');
    const status = v.strength === 0 ? 'Magnet mati: tidak ada yang dibelokkan'
      : even ? 'Medan rata: tarikan kedua kutub sama kuat'
      : !silver ? 'Magnet biasa boleh miring berapa saja: jejaknya penuh'
      : v.strength < 30 ? 'Mulai terbelah, tetapi kedua jejak masih rapat'
      : 'Hanya dua jejak, dan tidak ada atom di tengahnya';
    kit.text(200, 272, status, 'k-strong', 'middle', silver && strength > 0 ? COLORS.good : COLORS.warn);
    kit.text(200, 288, strength === 0 ? 'Semuanya melewati magnet dengan lurus. Tebal jejak = tebal celah.' : silver ? 'Biru: ke atas. Jingga: ke bawah. Belokannya digambar jauh lebih besar.' : 'Batang merah biru: magnet kecil. Belokannya diperbesar.', 'k-muted', 'middle');
    return {
      formulaHtml: strength === 0
        ? 'gaya = 0 bila kedua kutub magnet kecil ditarik sama kuat, jadi <b>tidak ada belokan</b>'
        : silver ? `atom perak: naik atau turun, terpisah <b>${formatNumber(apart, 2)} mm</b> di tengah jejak` : `magnet biasa: semua belokan di antaranya, selebar <b>${formatNumber(apart, 2)} mm</b>`,
      items: [
        { label: 'Sudah menempel', value: done, unit: silver ? 'atom' : 'magnet' },
        { label: 'Terdorong ke atas', value: strength === 0 ? 0 : up },
        { label: 'Terdorong ke bawah', value: strength === 0 ? 0 : done - up },
      ],
      note: 'Ujung kiri dan kanan jejak bertemu karena di sana medannya hampir rata. Magnet contoh panjangnya 3,5 cm, dan atomnya dianggap berkecepatan sama, 550 m/s.',
      done: played !== null && played >= LINE.end,
    };
  };

  return {
    update(values) {
      v = values;
      played = null;
      return draw();
    },
    tick(dt) {
      if (played === null || played >= LINE.end) played = 0;
      played = Math.min(LINE.end, played + dt);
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
