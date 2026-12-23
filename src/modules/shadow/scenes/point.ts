// Dasar level: a small lamp, a ball and a screen. The shadow grows when the ball comes nearer to the lamp.
import { shadowSize } from '../../../core/physics/shadow';
import { formatFixed, formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera, type Vec3 } from '../../../core/view3d';
import { axes, COLORS, niceMax, stage } from './view';

interface Values {
  object: number; // cm
  near: number; // cm, lamp to ball
  total: number; // cm, lamp to screen
}

const PLAY = 8;
const LAMP = -98;
const GRAPH = { x: 276, y: 66, width: 108, height: 130 };

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 116, cy: 150, scale: 1, yaw: 0.65, pitch: 0.2 };
  const { kit, view, svg } = stage(host, 'Lampu kecil, bola, dan layar dengan bayangan bola, serta grafik lebar bayangan terhadap jarak bola', camera);
  const orbit = attachOrbit(svg, camera, () => draw());
  let v: Values = { object: 12, near: 100, total: 200 };
  let played: number | null = null;
  let time = 0;

  const draw = (): Readout => {
    const near = played === null ? v.near : v.total * 0.9 + (40 - v.total * 0.9) * (played / PLAY);
    const wide = shadowSize(v.object, near, v.total);

    kit.clear();
    const screen = LAMP + v.total * 0.96;
    const x = LAMP + near * 0.96;
    view.face([[screen, -56, -56], [screen, 56, -56], [screen, 56, 56], [screen, -56, 56]], COLORS.screen, { bias: -60, opacity: 0.9 });
    const circle = (at: number, r: number) => Array.from({ length: 30 }, (_, i): Vec3 => [at, r * Math.cos((i * Math.PI) / 15), r * Math.sin((i * Math.PI) / 15)]);
    view.face(circle(screen - 0.5, wide / 2), '#1e293b', { bias: -55 });
    const [ball, edge] = [circle(x, v.object / 2), circle(screen, wide / 2)];
    for (let i = 0; i < 30; i += 1) view.face([ball[i], ball[(i + 1) % 30], edge[(i + 1) % 30], edge[i]], '#475569', { opacity: 0.12 });
    for (const i of [0, 15]) view.line([[LAMP, 0, 0], edge[i]], COLORS.light, 1.4, { bias: 40 });
    // light runs from the lamp in all directions; what meets the ball stops there
    for (let i = 0; i < 60; i += 1) {
      const ray = i % 12;
      const a = (Math.floor(ray / 2) * Math.PI) / 3 + 0.3;
      const slope = ray % 2 === 0 ? 0.04 : 0.24;
      const f = (time * 0.3 + Math.floor(i / 12) / 5) % 1;
      const run = f * (screen - LAMP);
      if (slope * (x - LAMP) < v.object / 2 && LAMP + run > x) continue;
      view.ball([LAMP + run, run * slope * Math.cos(a), run * slope * Math.sin(a)], 1.6, COLORS.light, { bias: 30, opacity: 0.9 });
    }
    view.ball([x, 0, 0], Math.max(3, v.object / 2), COLORS.object, { bias: 20 });
    view.ball([LAMP, 0, 0], 8, COLORS.light, { opacity: 0.35, bias: 40 });
    view.ball([LAMP, 0, 0], 4, '#fef9c3', { bias: 50 });
    view.label([LAMP, 0, 0], 'k-text', 'lampu', { dy: 24, fill: COLORS.light });
    view.label([screen, -56, 0], 'k-text', 'layar', { dy: 16 });
    view.paint(kit.layer);

    const most = niceMax(shadowSize(v.object, 40, v.total));
    const { X, Y } = axes(kit, GRAPH, 200, most, 'jarak bola ke lampu (cm)', 'lebar bayangan (cm)');
    kit.path(`M ${Array.from({ length: 61 }, (_, i) => i / 60).map((q) => 40 + q * (v.total * 0.95 - 40)).map((d) => `${X(d).toFixed(1)} ${Y(shadowSize(v.object, d, v.total)).toFixed(1)}`).join(' L ')}`, COLORS.light, 2.2);
    kit.circle(X(near), Y(wide), 4.5, '#ffffff', '#0f172a');

    kit.text(12, 18, `Bayangan ${formatFixed(wide, 0)} cm`, 'k-strong', 'start', COLORS.light);
    kit.text(388, 18, `bola ${formatNumber(v.object, 0)} cm`, 'k-strong', 'end', COLORS.object);
    kit.text(12, 34, `bola ${formatFixed(near, 0)} cm dari lampu`, 'k-text');
    kit.text(200, 272, near < v.total * 0.45 ? 'Bola dekat lampu: bayangannya besar' : near < v.total * 0.75 ? 'Bola di tengah: bayangannya lebih besar dari bolanya' : 'Bola dekat layar: bayangannya tidak jauh lebih besar', 'k-strong', 'middle', COLORS.good);
    kit.text(200, 288, 'Kuning: cahaya merambat lurus. Geser gambar untuk memutar.', 'k-muted', 'middle');
    return {
      formulaHtml: `lebar bayangan = lebar bola × jarak layar / jarak bola = ${formatNumber(v.object, 0)} × ${formatNumber(v.total, 0)} / ${formatFixed(near, 0)} = <b>${formatFixed(wide, 0)} cm</b>`,
      items: [
        { label: 'Lebar bayangan', value: formatFixed(wide, 1), unit: 'cm' },
        { label: 'Pembesaran', value: formatFixed(wide / v.object, 2), unit: 'kali' },
        { label: 'Jarak bola ke layar', value: formatFixed(v.total - near, 0), unit: 'cm' },
      ],
      note: 'Lampu dianggap sebesar satu titik, sehingga tepi bayangannya tajam.',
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
