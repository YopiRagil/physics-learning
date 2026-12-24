// Menengah level: size, absorbing panels and the audience set the reverberation time of a hall.
import { hall, speechTime } from '../../../core/physics/room-acoustics';
import { formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera, shade, type Vec3 } from '../../../core/view3d';
import { axes, COLORS, niceMax, stage } from './view';

interface Values {
  use: string;
  volume: number; // m³
  panels: number; // %
  seats: number; // %
}

const GRAPH = { x: 276, y: 66, width: 108, height: 130 };

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 122, cy: 142, scale: 1, yaw: 0.42, pitch: 0.36 };
  const { kit, view, svg } = stage(host, 'Gedung dengan penonton dan panel peredam, serta grafik waktu dengung terhadap luas panel', camera);
  const orbit = attachOrbit(svg, camera, () => draw());
  let v: Values = { use: 'speech', volume: 1000, panels: 10, seats: 50 };
  let time = 0;

  const draw = (): Readout => {
    const people = Math.round((v.volume / 8) * (v.seats / 100));
    const room = hall(v.volume, v.panels / 100, people);
    const guide = speechTime(v.volume);
    const [low, high] = v.use === 'speech' ? [guide * 0.75, guide * 1.25] : [1.5, 2];
    const state = room.time > high ? 1 : room.time < low ? -1 : 0;

    const shell = (l: number, h: number, w: number, color: string) => {
      const [a, b, c] = [l / 2, h / 2, w / 2];
      const back = view.at([0, 0, c]).depth > view.at([0, 0, -c]).depth ? -c : c;
      const side = view.at([a, 0, 0]).depth > view.at([-a, 0, 0]).depth ? -a : a;
      view.face([[-a, -b, -c], [a, -b, -c], [a, -b, c], [-a, -b, c]], shade(color, 0.7), { bias: -500 });
      view.face([[-a, -b, back], [a, -b, back], [a, b, back], [-a, b, back]], shade(color, 0.9), { opacity: 0.85, bias: -480 });
      view.face([[side, -b, -c], [side, -b, c], [side, b, c], [side, b, -c]], shade(color, 0.55), { opacity: 0.85, bias: -490 });
      const top: Vec3[] = [[-a, b, -c], [a, b, -c], [a, b, c], [-a, b, c], [-a, b, -c]];
      view.line(top, '#94a3b8', 1, { opacity: 0.6, bias: 200 });
      view.line([[-side, -b, -back], [-side, b, -back]], '#94a3b8', 1, { opacity: 0.6, bias: 200 });
      return back;
    };

    kit.clear();
    const M = 168 / room.l;
    const [l, h, w] = [168, room.h * M, room.w * M];
    const back = shell(l, h, w, '#a8763e');
    // panels fill the back wall first, then hang from the ceiling
    const tiles = Math.round((v.panels / 60) * 36);
    for (let i = 0; i < tiles; i += 1) {
      const [column, row] = [i % 12, Math.floor(i / 12)];
      const x = -77 + column * 14;
      const y = h / 2 - 9 - row * 16;
      const z = back + (back < 0 ? 1 : -1);
      view.face([[x - 6, y - 7, z], [x + 6, y - 7, z], [x + 6, y + 7, z], [x - 6, y + 7, z]], COLORS.absorb, { bias: -400 });
    }
    view.box([-68, -h / 2 + 3, 0], [26, 6, w * 0.7], COLORS.wood, { bias: -100 });
    view.cylinder([-68, -h / 2 + 6, 0], 4, 13, '#0ea5e9', { bias: 20 });
    view.ball([-68, -h / 2 + 24, 0], 5, '#fcd9b6', { bias: 30 });
    const near = room.near * M;
    view.line(Array.from({ length: 41 }, (_, i): Vec3 => [Math.max(-l / 2, -68 + near * Math.cos((i * Math.PI) / 20)), -h / 2 + 1, near * Math.sin((i * Math.PI) / 20)]), COLORS.good, 1.6, { bias: -90 });
    for (let i = 0; i < 48; i += 1) {
      const [column, row] = [i % 8, Math.floor(i / 8)];
      const [x, z] = [-32 + column * 14.5, (row - 2.5) * (w / 6.6)];
      view.box([x, -h / 2 + 3, z], [6, 6, 7], '#7f1d1d', { bias: 0 });
      if (((i * 29) % 48) / 48 < v.seats / 100) view.ball([x, -h / 2 + 11, z], 4, COLORS.person, { bias: 6 });
    }
    for (let i = 0; i < 3; i += 1) {
      const r = ((time * 0.4 + i / 3) % 1) * 150;
      view.line(Array.from({ length: 17 }, (_, k): Vec3 => { const a = -0.9 + (k * 1.8) / 16; return [-66 + r * Math.cos(a), -h / 2 + 22, r * Math.sin(a)]; }).filter(([x, , z]) => x < l / 2 && Math.abs(z) < w / 2), COLORS.sound, 1.6, { opacity: 0.9 - r / 180, bias: 60 });
    }
    view.paint(kit.layer);

    const at = (part: number) => hall(v.volume, part / 100, people).time;
    const top = niceMax(Math.min(6, Math.max(at(0), high) * 1.05));
    const { X, Y } = axes(kit, GRAPH, 60, top, 'dinding berpanel (%)', 'waktu dengung (s)');
    kit.rect(276, Y(Math.min(top, high)), 108, Y(low) - Y(Math.min(top, high)), '#4ade8044', 'none', 0);
    kit.path(`M ${Array.from({ length: 61 }, (_, i) => `${X(i).toFixed(1)} ${Y(Math.min(top, at(i))).toFixed(1)}`).join(' L ')}`, COLORS.sound, 2);
    kit.circle(X(v.panels), Y(Math.min(top, room.time)), 4.5, '#ffffff', '#0f172a');
    kit.text(326, 240, 'hijau: yang disarankan', 'k-muted', 'middle', COLORS.good);

    kit.text(12, 18, `${formatNumber(v.volume, 0)} m³, ${formatNumber(people, 0)} orang`, 'k-strong');
    kit.text(388, 18, `dengung ${formatNumber(room.time, 2)} s`, 'k-strong', 'end', state === 0 ? COLORS.good : COLORS.warn);
    kit.text(12, 34, v.use === 'speech' ? 'untuk ceramah dan pelajaran' : 'untuk musik orkestra', 'k-text');
    kit.text(200, 272, state > 0 ? 'Terlalu bergema: tambah panel peredam atau penonton' : state < 0 ? 'Terlalu kering untuk pemakaian ini: kurangi panelnya' : 'Pas untuk pemakaian ini', 'k-strong', 'middle', state === 0 ? COLORS.good : COLORS.warn);
    kit.text(200, 288, 'Lingkaran hijau: di dalamnya suara langsung lebih kuat.', 'k-muted', 'middle');
    return {
      formulaHtml: `rata-rata penyerapan a = <b>${formatNumber(room.a, 3)}</b>, T = −0,161 V / [S ln(1 − a)] = <b>${formatNumber(room.time, 2)} s</b>`,
      items: [
        { label: 'Yang disarankan', value: `${formatNumber(low, 2)}–${formatNumber(high, 2)}`, unit: 's' },
        { label: 'Jarak kritis', value: formatNumber(room.near, 1), unit: 'm' },
        { label: 'Ukuran gedung', value: `${formatNumber(room.l, 0)} × ${formatNumber(room.w, 0)} × ${formatNumber(room.h, 0)}`, unit: 'm' },
      ],
      note: 'Dinding tanpa panel menyerap 5%, panel 90%, dan tiap orang setara 0,45 m² peredam sempurna: semuanya nilai contoh. Kapasitas dianggap satu kursi tiap 8 m³. Dianggap bunyinya menyebar rata.',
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
