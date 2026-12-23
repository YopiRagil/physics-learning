// Dasar level: three ways in which two plates can move, and how far a few centimetres a year add up to.
import { travel } from '../../../core/physics/tectonics';
import { formatFixed, formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera } from '../../../core/view3d';
import { axes, COLORS, niceMax, stage } from './view';

interface Values {
  kind: string;
  speed: number; // mm per year
  age: number; // million years
}

const PLAY = 10;
const GRAPH = { x: 276, y: 66, width: 108, height: 130 };

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 124, cy: 172, scale: 1, yaw: 0.35, pitch: 0.38 };
  const { kit, view, svg } = stage(host, 'Dua lempeng yang saling menjauh, bertumbukan, atau bergeser, dan grafik jarak terhadap waktu', camera);
  const orbit = attachOrbit(svg, camera, () => draw());
  let v: Values = { kind: 'apart', speed: 60, age: 10 };
  let played: number | null = null;

  const draw = (): Readout => {
    const share = played === null ? 0.6 : played / PLAY;
    const whole = travel(v.speed, v.age);
    const gone = whole * share;
    const s = (gone / Math.max(600, whole)) * 70; // px

    kit.clear();
    const [L, D] = [95, 70];
    const deep = v.kind === 'together' ? 70 : 34;
    view.box([0, 21 - deep / 2, 0], [2 * L, deep, D], COLORS.mantle, { bias: -300 });
    const block = (from: number, to: number, color: string, z = 0, depth = D, high = 18) => {
      if (to - from > 0.5) view.box([(from + to) / 2, 22 + high / 2, z], [to - from, high, depth], color, { bias: 0 });
    };
    if (v.kind === 'apart') {
      block(-L, -s / 2, COLORS.ocean);
      block(s / 2, L, COLORS.ocean);
      for (const side of [-1, 1]) for (let i = 0; i < 6; i += 1) {
        const [a, b] = [(s / 12) * i, (s / 12) * (i + 1)];
        block(Math.min(side * a, side * b), Math.max(side * a, side * b), ['#ea580c', '#c2410c', '#9a3412', '#7c2d12', '#57534e', '#44403c'][i]);
      }
      for (const z of [-24, 0, 24]) view.arrow([0, 2, z + 6], [0, 20, z + 6], COLORS.hot, 3, { bias: 200 });
      view.line([[0, 41, -D / 2], [0, 41, D / 2]], COLORS.hot, 3, { bias: 60 });
      for (const side of [-1, 1]) view.arrow([side * 52, 52, 0], [side * 78, 52, 0], '#ffffff', 3.4, { bias: 90 });
      view.label([0, 42, 0], 'k-text', 'kerak baru', { dy: -26 });
    } else if (v.kind === 'together') {
      const slab = 88;
      const [c, d] = [Math.cos(0.7), Math.sin(0.7)];
      block(-L, 0, COLORS.ocean, 0, D, 12);
      view.prism([[0, 34], [0, 22], [slab * c, 22 - slab * d], [slab * c + 8, 32 - slab * d]], 0, D, COLORS.ocean);
      view.prism([[2, 22], [2, 26], [16, 44], [L, 44], [L, 22]], 0, D, COLORS.land);
      // stripes on the sea floor travel to the trench and then down with the slab
      for (let i = 0; i < 7; i += 1) {
        const q = -L + ((i * 26 + 6 + s) % (L + slab));
        if (q < -2) view.line([[q, 34.5, -D / 2], [q, 34.5, D / 2]], '#e0f2fe', 1.4, { bias: 60 });
        else if (q > 4 && q < slab - 2) view.line([[q * c, 22 - q * d, D / 2 + 1], [q * c + 8, 32 - q * d, D / 2 + 1]], '#e0f2fe', 1.4, { bias: 150 });
      }
      view.prism([[40, 44], [54, 66], [60, 66], [74, 44]], 0, 34, COLORS.rock);
      view.line([[57, -14, 36], [57, 62, 18]], COLORS.magma, 3, { bias: 120 });
      for (let i = 0; i < 4; i += 1) view.ball([57 + i * 3, 70 + i * 6, 0], 3.5 + i * 1.3, COLORS.ash, { opacity: 0.7, bias: 80 });
      view.arrow([-80, 50, 0], [-50, 50, 0], '#ffffff', 3.4, { bias: 90 });
      view.label([0, 34, D / 2], 'k-text', 'palung', { dx: -14, dy: -8, anchor: 'end' });
    } else {
      block(-L, L, COLORS.land, -D / 4, D / 2);
      block(-L, L, '#84a93a', D / 4, D / 2);
      view.line([[-s / 2, 40.6, -D / 2], [-s / 2, 40.6, 0]], '#f8fafc', 5, { bias: 60 });
      view.line([[s / 2, 40.6, 0], [s / 2, 40.6, D / 2]], '#f8fafc', 5, { bias: 60 });
      view.line([[-L, 41, 0], [L, 41, 0]], COLORS.bad, 2, { bias: 70 });
      view.arrow([-50, 42, -18], [-80, 42, -18], '#ffffff', 3.4, { bias: 90 });
      view.arrow([50, 42, 18], [80, 42, 18], '#ffffff', 3.4, { bias: 90 });
      view.label([L, 41, 0], 'k-text', 'sesar', { dx: -4, dy: -12, anchor: 'end' });
    }
    view.paint(kit.layer);

    const { X, Y } = axes(kit, GRAPH, v.age, niceMax(whole), 'juta tahun', 'jarak (km)');
    kit.line(X(0), Y(0), X(v.age), Y(whole), COLORS.magma, 2.2);
    kit.circle(X(v.age * share), Y(gone), 4.5, '#ffffff', '#0f172a');

    kit.text(12, 18, `Bergerak ${formatNumber(gone, 0)} km`, 'k-strong', 'start', COLORS.magma);
    kit.text(388, 18, `${formatNumber(v.speed / 10, 1)} cm tiap tahun`, 'k-strong', 'end');
    kit.text(12, 34, `setelah ${formatFixed(v.age * share, 1)} juta tahun`, 'k-text');
    kit.text(200, 272, v.kind === 'apart' ? 'Menjauh: magma naik dan membentuk dasar laut baru' : v.kind === 'together' ? 'Bertumbukan: lempeng samudra menyusup ke bawah' : 'Bergeser: jalan terpotong, gempa dangkal sering terjadi', 'k-strong', 'middle', COLORS.good);
    kit.text(200, 288, 'Tebal lempeng dan gunung digambar tidak sesuai skala.', 'k-muted', 'middle');
    return {
      formulaHtml: `jarak = laju × waktu = ${formatNumber(v.speed, 0)} mm/tahun × ${formatNumber(v.age, 0)} juta tahun = <b>${formatNumber(whole, 0)} km</b>`,
      items: [
        { label: 'Selama hidup 70 tahun', value: formatNumber(v.speed * 0.07, 1), unit: 'm' },
        { label: 'Bila tertahan 100 tahun', value: formatNumber(v.speed * 0.1, 1), unit: 'm' },
        { label: 'Selama 1.000 tahun', value: formatNumber(v.speed, 0), unit: 'm' },
      ],
      note: 'Laju adalah laju kedua lempeng satu terhadap yang lain dan dianggap tetap. Kuku tumbuh sekitar 3–4 cm tiap tahun, jadi lajunya mirip.',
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
