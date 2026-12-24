// Dasar level: sound bounces between the walls and loses a share of its energy at every bounce.
import { MATERIALS, reverberation, SOUND, surface } from '../../../core/physics/room-acoustics';
import { formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera, shade, type Vec3 } from '../../../core/view3d';
import { axes, COLORS, scatter, stage } from './view';

interface Values {
  material: string;
  length: number; // m
}

const PLAY = 8;
const GRAPH = { x: 276, y: 66, width: 108, height: 130 };
const TINT: Record<string, string> = { marble: '#94a3b8', wood: '#b45309', curtain: '#9f1239', tile: '#7c6fb0' };

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 122, cy: 144, scale: 1, yaw: 0.42, pitch: 0.3 };
  const { kit, view, svg } = stage(host, 'Bunyi tepukan memantul di dalam ruangan, dan grafik taraf bunyi yang tersisa', camera);
  const orbit = attachOrbit(svg, camera, () => draw());
  let v: Values = { material: 'wood', length: 10 };
  let played: number | null = null;

  const draw = (): Readout => {
    const wall = MATERIALS[v.material];
    const [w, h] = [0.7 * v.length, 0.4 * v.length];
    const fade = reverberation(v.length * w * h, surface(v.length, w, h), wall.a);
    const span = (16 * v.length) / SOUND; // s shown
    const now = played === null ? span * 0.12 : (played / PLAY) * span;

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
    const M = 160 / v.length; // px per metre
    const size = [v.length * M, h * M, w * M];
    shell(size[0], size[1], size[2], TINT[v.material]);
    view.cylinder([-30, -size[1] / 2, 0], 5, 17, COLORS.person, { bias: 0 });
    view.ball([-30, -size[1] / 2 + 23, 0], 6, '#fcd9b6', { bias: 10 });
    // each ball is a share of the sound energy that flies straight and bounces
    const fold = (start: number, moved: number, side: number): [number, number] => {
      const u = (start + side / 2 + moved) / side;
      const cell = Math.floor(u);
      const part = u - cell;
      return [(cell % 2 === 0 ? part : 1 - part) * side - side / 2, Math.abs(cell)];
    };
    for (let i = 0; i < 44; i += 1) {
      const up = 1 - (2 * (i + 0.5)) / 44;
      const turn = i * 2.39996;
      const flat = Math.sqrt(1 - up * up);
      const far = now * SOUND * M;
      const [x, a] = fold(-30, far * flat * Math.cos(turn), size[0]);
      const [y, b] = fold(-size[1] / 2 + 21, far * up, size[1]);
      const [z, c] = fold(0, far * flat * Math.sin(turn), size[2]);
      const left = (1 - wall.a) ** (a + b + c);
      if (left > 0.03) view.ball([x, y, z], 1.4 + 2 * Math.sqrt(left), COLORS.sound, { opacity: 0.15 + 0.85 * left, bias: 60 });
    }
    view.paint(kit.layer);

    const { X, Y } = axes(kit, GRAPH, span * 1000, 60, 'waktu (ms)', 'taraf tersisa (dB)');
    const level = (t: number) => Math.max(0, 60 - (60 * t) / fade);
    kit.path(`M ${Array.from({ length: 41 }, (_, i) => (i / 40) * span).map((t) => `${X(t * 1000).toFixed(1)} ${Y(level(t)).toFixed(1)}`).join(' L ')}`, COLORS.sound, 2);
    kit.circle(X(now * 1000), Y(level(now)), 4.5, '#ffffff', '#0f172a');

    kit.text(12, 18, `${wall.name}, ruang ${formatNumber(v.length, 0)} m`, 'k-strong');
    kit.text(388, 18, `dengung ${formatNumber(fade, fade < 1 ? 2 : 1)} s`, 'k-strong', 'end', fade > 2 ? COLORS.warn : COLORS.good);
    kit.text(12, 34, `menyerap ${formatNumber(wall.a * 100, 0)}% tiap pantulan`, 'k-text');
    kit.text(200, 272, fade > 2 ? 'Bunyinya lama hilang: ucapan bertumpuk dan sulit dipahami' : fade > 0.4 ? 'Dengungnya sedang: ruangan terasa hidup' : 'Bunyinya cepat habis: ruangan terasa mati', 'k-strong', 'middle', fade > 2 ? COLORS.warn : COLORS.good);
    kit.text(200, 288, 'Bola memudar sesuai energi bunyi yang tersisa.', 'k-muted', 'middle');
    return {
      formulaHtml: `T = −0,161 V / [S ln(1 − a)] = <b>${formatNumber(fade, 2)} s</b>`,
      items: [
        { label: 'Jarak rata-rata antara dua pantulan', value: formatNumber((4 * v.length * w * h) / surface(v.length, w, h), 1), unit: 'm' },
        { label: 'Energi tersisa setelah 10 pantulan', value: formatNumber(100 * (1 - wall.a) ** 10, 1), unit: '%' },
      ],
      note: 'Semua permukaan dianggap dari bahan yang sama dan ruangannya kosong. Penyerapan oleh udara tidak dihitung, jadi dengung ruang marmer yang besar sebenarnya lebih pendek. Tepukan diperlambat.',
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
