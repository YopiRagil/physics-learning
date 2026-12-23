// Dasar level: the same person on soft ground with different shoes. A small sole sinks deep.
import { GRAVITY, pressureOf, type ShoeKey, SHOES } from '../../../core/physics/pressure';
import { formatFixed, formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera, type Vec3 } from '../../../core/view3d';
import { person } from '../../../core/figures3d';
import { COLORS, stage } from './view';

interface Values {
  shoe: ShoeKey;
  feet: 'two' | 'one';
  mass: number; // kg
}

const PLAY = 5;
const BARS = { x: 272, y: 66, width: 112, height: 126 };
const [LOW, HIGH] = [0, 4]; // powers of ten, kPa

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 112, cy: 196, scale: 1, yaw: 0.5, pitch: 0.3 };
  const { kit, view, svg } = stage(host, 'Orang berdiri di tanah lembek dengan sepatu yang berbeda, serta bagan tekanannya', camera);
  const orbit = attachOrbit(svg, camera, () => draw());
  let v: Values = { shoe: 'flat', feet: 'two', mass: 50 };
  let played: number | null = null;
  let time = 0;

  const draw = (): Readout => {
    const feet = v.feet === 'two' ? 2 : 1;
    const weight = v.mass * GRAVITY;
    const kpa = (key: ShoeKey) => pressureOf(weight, feet * SHOES[key].area) / 1000;
    const now = kpa(v.shoe);
    const down = played === null ? 1 : Math.min(1, Math.max(0, played / PLAY - 0.35) / 0.35);
    const lift = played === null ? 0 : 26 * Math.max(0, 1 - played / PLAY / 0.35);
    const sink = Math.min(28, 0.5 * Math.sqrt(now)) * down;

    kit.clear();
    view.box([0, -20, 0], [150, 40, 84], '#7a5c3a', { bias: -300 });
    const foot = lift - sink;
    const size: Vec3 = v.shoe === 'heel' ? [4, 13, 4] : v.shoe === 'flat' ? [22, 5, 10] : [58, 3, 18];
    const sides = feet === 2 ? [-12, 12] : [0];
    for (const z of sides) {
      if (sink > 1) view.face([[-size[0] / 2 - 2, 0.3, z - size[2] / 2 - 2], [size[0] / 2 + 2, 0.3, z - size[2] / 2 - 2], [size[0] / 2 + 2, 0.3, z + size[2] / 2 + 2], [-size[0] / 2 - 2, 0.3, z + size[2] / 2 + 2]], '#3b2a1a', { bias: -100 });
      view.box([0, foot + size[1] / 2, z], size, '#e11d48', { bias: 20 });
      if (v.shoe === 'heel') view.box([9, foot + 13, z], [22, 3, 9], '#e11d48', { bias: 22 });
    }
    person(view, [0, foot + size[1], 0], 78, '#2563eb', 1, 1, 30);
    // the ground hides what is below the surface, seen through the front wall
    view.face([[-75, -40, 42], [75, -40, 42], [75, 0, 42], [-75, 0, 42]], '#8b6b45', { opacity: 0.55, bias: 200 });
    view.arrow([-46, 74 + lift - sink, 0], [-46, 74 + lift - sink - 14 - v.mass * 0.35, 0], COLORS.force, 5, { bias: 220 });
    for (const z of sides) for (const x of v.shoe === 'heel' ? [0] : [-0.36, 0, 0.36]) if (down > 0) view.arrow([x * size[0], foot - 1, z], [x * size[0], foot - 5 - Math.min(16, 3.5 * Math.log10(now + 1) ** 1.3), z], COLORS.press, v.shoe === 'heel' ? 5 : 2.6, { bias: 240 });
    view.paint(kit.layer);

    // pressures on a scale of powers of ten
    const base = BARS.y + BARS.height;
    const Y = (p: number) => base - (BARS.height * (Math.log10(p) - LOW)) / (HIGH - LOW);
    kit.text(BARS.x - 26, BARS.y - 14, 'tekanan (kPa)', 'k-muted');
    for (const p of [1, 10, 100, 1000, 10000]) {
      kit.line(BARS.x, Y(p), BARS.x + BARS.width, Y(p), '#1e293b', 1);
      kit.text(BARS.x - 4, Y(p) + 3.5, p >= 1000 ? `${p / 1000}.000` : String(p), 'k-muted', 'end');
    }
    (Object.keys(SHOES) as ShoeKey[]).forEach((key, i) => {
      const x = BARS.x + 6 + i * 36;
      kit.rect(x, Y(kpa(key)), 26, base - Y(kpa(key)), key === v.shoe ? COLORS.press : '#475569', 'none', 2);
      kit.text(x + 13, base + 13, ['hak', 'datar', 'salju'][i], 'k-muted', 'middle');
    });

    kit.text(12, 18, `Tekanan ${formatNumber(now, now < 100 ? 1 : 0)} kPa`, 'k-strong', 'start', COLORS.press);
    kit.text(388, 18, SHOES[v.shoe].name, 'k-strong', 'end', '#fb7185');
    kit.text(12, 34, `berat ${formatFixed(weight, 0)} N di ${feet === 2 ? 'dua kaki' : 'satu kaki'}`, 'k-text');
    kit.text(200, 272, now > 500 ? 'Alasnya sempit: tekanannya besar dan kakinya terbenam' : now < 8 ? 'Alasnya luas: hampir tidak terbenam' : 'Alasnya sedang: terbenam sedikit', 'k-strong', 'middle', now > 500 ? COLORS.bad : COLORS.good);
    kit.text(200, 288, 'Kuning: berat badan. Biru: tekanan pada tanah.', 'k-muted', 'middle');
    return {
      formulaHtml: `p = F / A = ${formatFixed(weight, 0)} N / ${formatNumber(feet * SHOES[v.shoe].area, 5)} m² = <b>${formatNumber(now, now < 100 ? 1 : 0)} kPa</b>`,
      items: [
        { label: 'Gaya tekan (berat)', value: formatFixed(weight, 0), unit: 'N' },
        { label: 'Luas alas yang menapak', value: formatNumber(feet * SHOES[v.shoe].area * 1e4, 1), unit: 'cm²' },
        { label: 'Tekanan pada tanah', value: formatNumber(now, now < 100 ? 1 : 0), unit: 'kPa' },
        { label: 'Dibanding sepatu datar', value: formatNumber(now / kpa('flat'), 1), unit: 'kali' },
      ],
      note: 'Luas alas adalah contoh. Untuk hak runcing, seluruh berat dianggap bertumpu pada ujung haknya. Dalamnya jejak hanya gambaran.',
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
