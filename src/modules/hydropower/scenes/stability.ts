// Lanjut level: a gravity dam holds the thrust of the water by its own weight; uplift below it takes part of that weight away.
import { DAM_HEIGHT, failure, stability } from '../../../core/physics/hydropower';
import { formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera } from '../../../core/view3d';
import { axes, COLORS, stage } from './view';

interface Values {
  water: number; // m
  base: number; // m
  uplift: string; // part of the full uplift
  rock: string;
}

const PLAY = 6;
const GRAPH = { x: 276, y: 66, width: 108, height: 130 };
const FILL = 4; // s, time in which the lake fills

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 116, cy: 186, scale: 1, yaw: 0.24, pitch: 0.12 };
  const { kit, view, svg } = stage(host, 'Bendungan gravitasi berpenampang segitiga dengan panah gaya dorong air, berat, dan gaya angkat di dasarnya', camera);
  const orbit = attachOrbit(svg, camera, () => draw());
  let v: Values = { water: 50, base: 40, uplift: '0.5', rock: 'flat' };
  let played: number | null = null;

  const draw = (): Readout => {
    const time = played ?? 0;
    const keyed = v.rock === 'keyed';
    const uplift = Number(v.uplift);
    const rise = played === null ? 1 : Math.min(1, time / FILL);
    const broken = failure(v.water, v.base, uplift, keyed);
    const failed = broken !== null && v.water * rise >= broken.level;
    const water = failed ? broken.level : v.water * rise;
    const since = failed && played !== null ? Math.max(0, time - (broken.level / v.water) * FILL) : 0;
    const moved = Math.min(1, since / 1.4) ** 2;
    const s = stability(water, v.base, uplift);
    const inside = s.foot / v.base;

    kit.clear();
    const k = 1.9; // px per m
    const DEPTH = 56;
    const heel = -42; // px, foot of the upstream face
    const toe = heel + v.base * k;
    const angle = failed && broken.mode === 'tip' ? -0.4 * moved : 0;
    const shift = failed && broken.mode === 'slide' ? 16 * moved : 0;
    const place = (x: number, y: number): [number, number] => {
      const dx = x - toe;
      return [toe + shift + dx * Math.cos(angle) - y * Math.sin(angle), dx * Math.sin(angle) + y * Math.cos(angle)];
    };
    const front = DEPTH / 2 + 1;
    const crest = DAM_HEIGHT * k;
    view.box([0, -12, 0], [196, 24, DEPTH + 12], COLORS.rock, { bias: -500 });
    if (water > 0) view.prism([[-98, 0], [heel, 0], [heel, water * k], [-98, water * k]], 0, DEPTH, COLORS.water, { opacity: 0.6, bias: -100 });
    if (moved > 0) view.prism([[heel, 0], place(heel, 0), place(heel, water * k * 0.5), [heel, water * k * 0.9]], 0, DEPTH, COLORS.water, { opacity: 0.6, bias: -90 });
    view.prism([place(heel, 0), place(toe, 0), place(heel + 5, crest), place(heel, crest)], 0, DEPTH, COLORS.dam, { bias: -20 });
    if (keyed) view.prism([[heel + 6, 0], [heel + 18, 0], [heel + 16, -9], [heel + 8, -9]], 0, DEPTH, COLORS.dam, { bias: 5 });
    // forces, 2.2 px per MN
    const f = 2.2;
    const [T, W, U] = [s.thrust / 1e6, s.weight / 1e6, s.lift / 1e6];
    if (T > 0.3) {
      const y = (water * k) / 3;
      view.arrow([heel - 6 - T * f, y, front], [heel - 1, y, front], COLORS.push, 6, { bias: 200 });
      view.label([heel - 6 - T * f, y, front], 'k-text', `F ${formatNumber(T, 1)}`, { dy: -8, fill: '#fdba74' });
    }
    const [wx, wy] = place(heel + (v.base * k) / 3, crest / 3);
    view.arrow([wx, wy + 20, front], [wx, wy + 20 - W * f, front], COLORS.weight, 6, { bias: 210 });
    view.ball([wx, wy, front], 2.5, '#ffffff', { bias: 220 });
    view.label([wx, wy + 20, front], 'k-text', `W ${formatNumber(W, 1)}`, { dy: -6, fill: '#fef08a' });
    const arrows = Math.round(v.base / 7);
    if (U > 0.3) for (let i = 0; i < arrows; i += 1) {
      const long = 20 * (1 - (i + 0.3) / arrows) * (0.4 + 0.6 * uplift) * (water / 50);
      const x = heel + ((i + 0.3) / arrows) * v.base * k + shift;
      if (long > 3) view.arrow([x, -2 - long, front + 6], [x, -1, front + 6], COLORS.lift, 2.6, { bias: 230 });
    }
    if (U > 0.3) view.label([heel, -14, front], 'k-text', `U ${formatNumber(U, 1)}`, { dx: -6, dy: 6, anchor: 'end', fill: '#c4b5fd' });
    // middle third of the base and the point where the net force crosses it
    const third = (part: number) => toe - part * v.base * k;
    if (moved === 0) {
      view.line([[third(2 / 3), 0.5, front + 1], [third(1 / 3), 0.5, front + 1]], COLORS.good, 4, { bias: 225 });
      const x = Math.min(94, third(inside));
      view.ball([x, 0.5, front + 2], 4, inside >= 1 / 3 ? COLORS.good : COLORS.bad, { bias: 240 });
    }
    view.paint(kit.layer);

    const { X, Y } = axes(kit, GRAPH, 50, 4, 'tinggi air (m)', 'faktor aman');
    const line = (value: (at: ReturnType<typeof stability>) => number, color: string) => {
      const points: string[] = [];
      for (let h = 1; h <= 50; h += 0.5) {
        const y = value(stability(h, v.base, uplift));
        if (y <= 4) points.push(`${X(h).toFixed(1)} ${Y(y).toFixed(1)}`);
      }
      if (points.length > 1) kit.path(`M ${points.join(' L ')}`, color, 2);
    };
    kit.line(276, Y(1), 384, Y(1), COLORS.bad, 1, '4 3');
    line((at) => at.overturn, COLORS.weight);
    if (!keyed) line((at) => at.slide, COLORS.push);
    if (s.overturn <= 4) kit.circle(X(water), Y(s.overturn), 4, COLORS.weight, '#0f172a');
    if (!keyed && s.slide <= 4) kit.circle(X(water), Y(s.slide), 4, COLORS.push, '#0f172a');
    kit.text(276, 240, 'guling', 'k-text', 'start', COLORS.weight);
    kit.text(384, 240, keyed ? 'dikunci' : 'geser', 'k-text', 'end', keyed ? COLORS.muted : COLORS.push);

    const show = (value: number) => (value > 99 ? '> 99' : formatNumber(value, 2));
    const word = broken?.mode === 'tip' ? 'terguling' : 'tergeser';
    const [text, color] = failed
      ? [`Bendungan ${word} saat air setinggi ${formatNumber(broken.level, 0)} m`, COLORS.bad]
      : inside < 1 / 3
        ? ['Masih berdiri, tetapi tumit dasarnya mulai terangkat', COLORS.warn]
        : ['Bertahan: beratnya masih mengalahkan dorongan air', COLORS.good];
    kit.text(12, 18, `Air ${formatNumber(water, 0)} m`, 'k-strong');
    kit.text(388, 18, `guling ${show(s.overturn)}${keyed ? '' : ` · geser ${show(s.slide)}`}`, 'k-strong', 'end');
    kit.text(12, 34, 'gaya dalam MN tiap meter lebar', 'k-text');
    kit.text(200, 272, text, 'k-strong', 'middle', color);
    kit.text(200, 288, 'Garis hijau di dasar: sepertiga tengah. Titik: garis kerja gaya total.', 'k-muted', 'middle');
    return {
      formulaHtml: `F = ½ ρ g H² = <b>${formatNumber(T, 2)} MN</b>, W = <b>${formatNumber(W, 2)} MN</b>, U = <b>${formatNumber(U, 2)} MN</b> tiap meter lebar`,
      items: [
        { label: 'Faktor aman terhadap guling', value: show(s.overturn), unit: '' },
        { label: 'Faktor aman terhadap geser', value: keyed ? 'dikunci' : show(s.slide), unit: '' },
        { label: 'Gaya total memotong dasar, dari kaki hilir', value: formatNumber(s.foot, 1).replace('-', '−'), unit: 'm' },
      ],
      note: 'Contoh: tinggi 50 m, beton 2.400 kg/m³, koefisien gesek 0,7. Gempa, lumpur, dan kekuatan batuan tidak dihitung.',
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
