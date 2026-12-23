// Dasar level: rubbing moves electrons, and the charged rod lifts scraps of paper.
import { electronsIn, fieldAt, LIFT_FIELD, liftDistance, rubbedCharge } from '../../../core/physics/electroscope';
import { formatFixed } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera } from '../../../core/view3d';
import { axes, COLORS, sign, stage } from './view';

interface Values {
  material: string;
  strokes: number;
  distance: number; // cm
}

const PLAY = 8;
const RUB = 4; // s of rubbing
const CM = 14; // px per cm
const HIGH = 8; // cm, where the rod is rubbed
const GRAPH = { x: 276, y: 66, width: 108, height: 130 };

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 124, cy: 190, scale: 1, yaw: 0.35, pitch: 0.3 };
  const { kit, view, svg } = stage(host, 'Batang digosok kain lalu didekatkan ke serpihan kertas di meja, dan grafik medan listrik terhadap jarak', camera);
  const orbit = attachOrbit(svg, camera, () => draw());
  let v: Values = { material: 'plastic', strokes: 10, distance: 2.5 };
  let played: number | null = null;

  const draw = (): Readout => {
    const rubbing = played !== null && played < RUB;
    const strokes = rubbing ? (v.strokes * (played ?? 0)) / RUB : v.strokes;
    const plastic = v.material === 'plastic';
    const charge = rubbedCharge(strokes); // size, nC
    const polarity = plastic ? -1 : 1;
    const down = played === null ? 1 : Math.min(1, Math.max(0, (played - RUB) / 2));
    const cm = HIGH + (v.distance - HIGH) * down;
    const lifted = !rubbing && cm <= 100 * liftDistance(charge);
    const jump = lifted ? (played === null ? 1 : Math.min(1, Math.max(0, (played - RUB - 2) / 0.4))) : 0;

    kit.clear();
    view.box([0, -5, 0], [180, 10, 90], COLORS.table, { bias: -300 });
    const y = cm * CM + 6;
    const slide = rubbing ? 34 * Math.sin(2 * Math.PI * strokes) : 0;
    const bar = (x0: number, x1: number, color: string, bias: number) => view.box([(x0 + x1) / 2, y, 0], [x1 - x0, 11, 11], color, { bias });
    bar(-75, 75, plastic ? COLORS.rod : COLORS.glass, 0);
    const shown = Math.round(charge / 7);
    for (let i = 0; i < shown; i += 1) sign(view, [((i + 0.5) / shown - 0.5) * 70, y, 8], polarity);
    // the cloth rubs the rod, then lies on the table
    const [cx, cy, cz] = rubbing ? [slide, y, 0] : [62, 7, 32];
    view.box([cx, cy, cz], [40, rubbing ? 19 : 13, 20], COLORS.cloth, { bias: rubbing ? 30 : 60 });
    for (let i = 0; i < Math.min(3, shown); i += 1) sign(view, [cx + (i - 1) * 12, cy + (rubbing ? 4 : 0), cz + 12], -polarity, 120);
    view.label([cx, cy, cz], 'k-text', plastic ? 'wol' : 'sutra', { dy: rubbing ? -16 : 24 });
    if (rubbing) for (let i = 0; i < 4; i += 1) {
      const part = ((played ?? 0) * 1.6 + i / 4) % 1;
      view.ball([cx - 15 + i * 10, y + (plastic ? 12 * (1 - part) : 12 * part), 9], 2.2, COLORS.minus, { bias: 130 });
    }
    for (let i = 0; i < 9; i += 1) {
      const [x, z] = [-34 + ((i * 29) % 70), -14 + ((i * 17) % 30)];
      const height = jump * (cm * CM - 1);
      const tilt = i * 0.9 + jump * 2;
      const [cx, sx] = [Math.cos(tilt) * 5, Math.sin(tilt) * 5];
      view.face([[x - cx, 1 + height, z - sx], [x + sx, 1 + height, z - cx], [x + cx, 1 + height, z + sx], [x - sx, 1 + height, z + cx]], '#f8fafc', { bias: 20, stroke: '#64748b' });
    }
    view.line([[-88, 0, 20], [-88, y - 6, 20]], COLORS.good, 1.4, { bias: 40 });
    view.label([-88, (y - 6) / 2, 20], 'k-text', `${formatFixed(cm, 1)} cm`, { dx: 4, dy: 4, anchor: 'start', fill: COLORS.good });
    view.paint(kit.layer);

    const field = fieldAt(charge, cm / 100);
    const { X, Y } = axes(kit, GRAPH, 6, 2, 'jarak (cm)', 'medan (juta V/m)');
    const points = Array.from({ length: 91 }, (_, i) => 1.5 + i * 0.05).filter((d) => fieldAt(charge, d / 100) <= 2e6).map((d) => `${X(d).toFixed(1)} ${Y(fieldAt(charge, d / 100) / 1e6).toFixed(1)}`);
    kit.path(`M ${points.join(' L ')}`, COLORS.gold, 2.2);
    kit.line(X(0), Y(LIFT_FIELD / 1e6), X(6), Y(LIFT_FIELD / 1e6), COLORS.good, 1.4, '4 3');
    kit.text(X(6), Y(LIFT_FIELD / 1e6) - 5, 'cukup kuat', 'k-muted', 'end');
    if (cm <= 6 && field <= 2e6) kit.circle(X(cm), Y(field / 1e6), 4.5, '#ffffff', '#0f172a');

    kit.text(12, 18, `Muatan batang ${polarity < 0 ? '−' : '+'}${formatFixed(charge, 1)} nC`, 'k-strong', 'start', plastic ? COLORS.minus : COLORS.plus);
    kit.text(388, 18, `${formatFixed(strokes, 0)} gosokan`, 'k-strong', 'end');
    kit.text(12, 34, plastic ? 'elektron pindah dari wol ke plastik' : 'elektron pindah dari kaca ke sutra', 'k-text');
    kit.text(200, 272, rubbing ? 'Batang sedang digosok' : jump > 0 ? 'Serpihan kertas terangkat' : down < 1 || lifted ? 'Batang didekatkan ke kertas' : 'Tarikan belum cukup: dekatkan atau gosok lagi', 'k-strong', 'middle', jump > 0 ? COLORS.good : COLORS.warn);
    kit.text(200, 288, 'Merah: kekurangan elektron. Biru: kelebihan elektron.', 'k-muted', 'middle');
    return {
      formulaHtml: `jumlah elektron = Q / e = ${formatFixed(charge, 1)} × 10<sup>−9</sup> / (1,602 × 10<sup>−19</sup>) = <b>${formatFixed(electronsIn(charge) / 1e9, 0)} miliar</b>`,
      items: [
        { label: 'Elektron yang pindah', value: formatFixed(electronsIn(charge) / 1e9, 0), unit: 'miliar' },
        { label: 'Medan di meja', value: formatFixed(field / 1000, 0), unit: 'kV/m' },
        { label: 'Jarak terjauh untuk mengangkat', value: formatFixed(100 * liftDistance(charge), 1), unit: 'cm' },
      ],
      note: 'Besar muatan tiap gosokan adalah contoh. Batang dianggap muatan titik dan kertas dianggap lembaran penghantar tipis, jadi jarak angkatnya hanya taksiran.',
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
