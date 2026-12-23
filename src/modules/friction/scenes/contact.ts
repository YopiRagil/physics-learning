// Menengah level: a block held by a spring on a moving belt. Only a few tiny peaks really touch.
import { contact, GRAVITY, type PairKey, PAIRS } from '../../../core/physics/friction';
import { formatFixed, formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera, type Vec3 } from '../../../core/view3d';
import { axes, COLORS, niceMax, stage } from './view';

interface Values {
  pair: PairKey;
  side: 'flat' | 'edge';
  mass: number; // kg
}

const SIDES = { flat: { name: 'sisi lebar', area: 200, size: [64, 26, 44] }, edge: { name: 'sisi sempit', area: 80, size: [64, 44, 26] } } as const; // cm2 and px
const TOP = { wood: '#c2853f', steel: '#94a3b8', teflon: '#e2e8f0' } as const;
const LENS = { x: 62, y: 100, r: 44 };
const GRAPH = { x: 276, y: 66, width: 108, height: 130 };

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 122, cy: 206, scale: 1, yaw: 0.35, pitch: 0.28 };
  const { kit, view, svg } = stage(host, 'Balok di atas ban berjalan yang ditahan pegas, gambar perbesaran permukaannya, serta grafik gaya gesek terhadap massa', camera);
  const orbit = attachOrbit(svg, camera, () => draw());
  let v: Values = { pair: 'wood', side: 'flat', mass: 5 };
  let time = 0;

  const draw = (): Readout => {
    const pair = PAIRS[v.pair];
    const side = SIDES[v.side];
    const now = contact(v.pair, v.mass);
    const [a, b, c] = side.size;

    kit.clear();
    const under = v.pair === 'wood' ? '#8b5a2b' : '#64748b';
    view.box([0, -8, 0], [206, 16, 60], under, { bias: -300 });
    for (let i = 0; i < 9; i += 1) {
      const x = -103 + ((time * 26 + i * 23) % 206);
      view.line([[x, 0.4, -30], [x, 0.4, 30]], '#0f172a', 1.2, { bias: -290, opacity: 0.6 });
    }
    const pull = Math.min(26, 3 + 0.12 * now.friction);
    const shake = 0.5 * Math.sin(time * 17);
    const x = 14 + pull + shake;
    view.box([x, b / 2, 0], [a, b, c], TOP[v.pair], { bias: 20 });
    view.box([-96, 16, 0], [6, 40, 30], '#475569', { bias: 5 });
    const [from, to] = [-93, x - a / 2];
    view.line(Array.from({ length: 41 }, (_, i): Vec3 => [from + ((to - from) * i) / 40, 14 + (i > 3 && i < 37 ? 5 * Math.sin(i * 1.4) : 0), 0]), '#e2e8f0', 1.8, { bias: 40 });
    view.arrow([x + 4, 3, c / 2 + 4], [x + 8 + pull * 1.6, 3, c / 2 + 4], COLORS.rub, 5, { bias: 200 });
    view.arrow([x, b + 30, 0], [x, b + 3, 0], COLORS.force, 5, { bias: 200 });
    view.label([-20, 0, 30], 'k-text', 'ban berjalan ke kanan', { dy: 26, fill: '#cbd5e1' });
    view.paint(kit.layer);

    // magnified contact: two bumpy surfaces, the peaks that touch grow with the load
    kit.circle(LENS.x, LENS.y, LENS.r, '#0b1220', '#94a3b8');
    const wave = (q: number, phase: number) => 6 * Math.sin(q * 0.24 + phase) + 3 * Math.sin(q * 0.53 + phase * 1.7);
    const inside = Array.from({ length: 41 }, (_, i) => -40 + i * 2);
    const low = (q: number) => LENS.y + 11 + wave(q - time * 9, 0);
    // the upper surface sinks until enough peaks touch: more for a heavy block, fewer for a hard material
    const spare = inside.map((q) => low(q) - LENS.y - wave(q, 2)).sort((p, q) => p - q);
    const drop = spare[Math.min(12, 1 + Math.round(5 * Math.sqrt(now.real / 1.6e-6)))];
    const high = (q: number) => LENS.y + wave(q, 2) + drop;
    const half = (q: number) => Math.sqrt(LENS.r ** 2 - q ** 2) - 1;
    const spots: [number, number][] = [];
    const upper = inside.map((q) => {
      if (high(q) > low(q)) spots.push([LENS.x + q, low(q)]);
      return `${LENS.x + q} ${Math.min(high(q), low(q)).toFixed(1)}`;
    });
    kit.path(`M ${inside.map((q) => `${LENS.x + q} ${low(q).toFixed(1)}`).join(' L ')} L ${[...inside].reverse().map((q) => `${LENS.x + q} ${(LENS.y + half(q)).toFixed(1)}`).join(' L ')} Z`, 'none', 0, under);
    kit.path(`M ${upper.join(' L ')} L ${[...inside].reverse().map((q) => `${LENS.x + q} ${(LENS.y - half(q)).toFixed(1)}`).join(' L ')} Z`, 'none', 0, TOP[v.pair]);
    for (const [sx, sy] of spots) kit.circle(sx, sy, 2.2, COLORS.bad);
    kit.text(LENS.x + LENS.r + 6, LENS.y - 22, 'diperbesar', 'k-muted');

    const most = niceMax(contact(v.pair, 20).friction);
    const { X, Y } = axes(kit, GRAPH, 20, most, 'massa balok (kg)', 'gaya gesek (N)');
    kit.line(X(0), Y(0), X(20), Y(contact(v.pair, 20).friction), COLORS.rub, 2.2);
    kit.circle(X(v.mass), Y(now.friction), 4.5, '#ffffff', '#0f172a');

    const share = now.real / (side.area / 1e4);
    kit.text(12, 18, `Gaya gesek ${formatNumber(now.friction, 1)} N`, 'k-strong', 'start', COLORS.rub);
    kit.text(388, 18, pair.name, 'k-strong', 'end');
    kit.text(12, 34, `bertumpu pada ${side.name}, ${side.area} cm²`, 'k-text');
    kit.text(200, 272, 'Luas alas tidak mengubah gaya gesek', 'k-strong', 'middle', COLORS.good);
    kit.text(200, 288, 'Merah: puncak yang bersentuhan. Jingga: gaya gesek.', 'k-muted', 'middle');
    return {
      formulaHtml: `f = μ N = ${formatNumber(pair.mu, 2)} × ${formatNumber(v.mass * GRAVITY, 1)} N = <b>${formatNumber(now.friction, 1)} N</b>`,
      items: [
        { label: 'Gaya gesek kinetik', value: formatNumber(now.friction, 1), unit: 'N' },
        { label: 'Luas alas balok', value: formatNumber(side.area, 0), unit: 'cm²' },
        { label: 'Luas yang benar-benar bersentuhan', value: formatNumber(now.real * 1e6, 3), unit: 'mm²' },
        { label: 'Bagian dari luas alas', value: formatNumber(share * 100, 4), unit: '%' },
      ],
      note: 'Luas sentuh nyata = berat dibagi kekerasan bahan yang lebih lunak. Koefisien gesek dan kekerasan adalah contoh. Tonjolan permukaan digambar jauh lebih besar.',
    };
  };

  return {
    update(values) {
      v = values;
      return draw();
    },
    tick(dt) {
      time += dt;
      return draw();
    },
    reset() {
      time = 0;
      orbit.reset();
      draw();
    },
    destroy: kit.destroy,
  };
}
