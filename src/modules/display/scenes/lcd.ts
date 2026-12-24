// Menengah level: a voltage untwists the liquid crystal, so the second polariser blocks the light.
import { cellOpen, LCD_LOSS, LCD_THRESHOLD } from '../../../core/physics/display';
import { formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera, shade, type Vec3 } from '../../../core/view3d';
import { axes, COLORS, stage } from './view';

interface Values {
  volts: number;
  filter: string;
  lamp: number; // cd/m²
}

const GRAPH = { x: 276, y: 66, width: 108, height: 130 };

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 132, cy: 148, scale: 1.1, yaw: 0.5, pitch: 0.22 };
  const { kit, view, svg } = stage(host, 'Cahaya lampu latar melewati polarisator, kristal cair yang terpilin, polarisator kedua, dan filter warna', camera);
  const orbit = attachOrbit(svg, camera, () => draw());
  let v: Values = { volts: 0, filter: 'green', lamp: 5000 };
  let time = 0;

  const draw = (): Readout => {
    const open = cellOpen(v.volts);
    const color = COLORS[v.filter as 'red' | 'green' | 'blue'];
    const bright = v.lamp * LCD_LOSS.polariser * LCD_LOSS.filter * LCD_LOSS.opening * open;
    const R = 34; // half size of the plates

    kit.clear();
    const plate = (x: number, fill: string, opacity: number, bias: number) => view.face([[x, R, -R], [x, R, R], [x, -R, R], [x, -R, -R]], fill, { opacity, bias });
    view.box([-102, 0, 0], [6, 2 * R, 2 * R], '#fefce8', { bias: -300 });
    plate(-66, '#64748b', 0.3, -200);
    for (let i = -4; i <= 4; i += 1) view.line([[-66, i * 7.6, -R], [-66, i * 7.6, R]], '#cbd5e1', 1, { bias: -195 });
    for (const x of [-44, 26]) plate(x, '#7dd3fc', 0.16, x < 0 ? -150 : 60);
    const tilt = (Math.PI / 2) * (1 - open) ** 0.4;
    for (let i = 0; i < 8; i += 1) {
      const x = -39 + i * 8.6;
      const turn = (Math.PI / 2) * (i / 7);
      const flat = 11 * Math.cos(tilt);
      for (const [y, z] of [[17, -17], [17, 17], [-17, -17], [-17, 17]]) {
        const a: Vec3 = [x - 4 * Math.sin(tilt), y - flat * Math.sin(turn), z - flat * Math.cos(turn)];
        view.line([a, [2 * x - a[0], 2 * y - a[1], 2 * z - a[2]]], '#38bdf8', 3, { opacity: 0.85, bias: -100 + i * 15 });
      }
    }
    plate(46, '#64748b', 0.3, 90);
    for (let i = -4; i <= 4; i += 1) view.line([[46, -R, i * 7.6], [46, R, i * 7.6]], '#cbd5e1', 1, { bias: 95 });
    plate(60, color, 0.45, 120);
    // the wave: its plane turns with the crystal, then only the upright part passes
    const twist = Math.asin(Math.sqrt(open));
    const wave = (from: number, to: number, size: (x: number) => number, turn: (x: number) => number, fill: string, bias: number) =>
      view.line(Array.from({ length: 41 }, (_, i): Vec3 => { const x = from + ((to - from) * i) / 40; const s = size(x) * Math.sin(x * 0.55 - time * 7); return [x, s * Math.sin(turn(x)), s * Math.cos(turn(x))]; }), fill, 2.2, { bias });
    wave(-98, -66, () => 10, (x) => x * 0.9, '#fef9c3', -180);
    wave(-66, -44, () => 10, () => 0, '#fef9c3', -160);
    wave(-44, 26, () => 10, (x) => (twist * (x + 44)) / 70, '#fef9c3', 40);
    wave(26, 46, () => 10, () => twist, '#fef9c3', 85);
    if (open > 0.002) wave(46, 60, () => 10 * Math.sqrt(open), () => Math.PI / 2, '#fef9c3', 110);
    if (open > 0.002) wave(60, 92, () => 10 * Math.sqrt(open), () => Math.PI / 2, color, 140);
    view.label([-66, R, 0], 'k-text', 'polarisator 1', { dy: -12 });
    view.label([46, R, 0], 'k-text', 'polarisator 2', { dy: -14 });
    view.label([-9, -R, 0], 'k-text', 'kristal cair', { dy: 22 });
    view.label([-102, -R, 0], 'k-text', 'lampu', { dy: 22 });
    view.paint(kit.layer);

    const { X, Y } = axes(kit, GRAPH, 3, 100, 'tegangan (V)', 'cahaya lolos (%)');
    kit.path(`M ${Array.from({ length: 61 }, (_, i) => `${X(i / 20).toFixed(1)} ${Y(100 * cellOpen(i / 20)).toFixed(1)}`).join(' L ')}`, '#38bdf8', 2);
    kit.circle(X(v.volts), Y(100 * open), 4.5, '#ffffff', '#0f172a');
    kit.rect(318, 212 + 18, 24, 18, shade(color, open ** (1 / 2.2) + 0.04), '#64748b');
    kit.text(312, 243, 'piksel:', 'k-muted', 'end');

    kit.text(12, 18, `${formatNumber(v.volts, 1)} V`, 'k-strong');
    kit.text(388, 18, `${formatNumber(bright, bright < 10 ? 1 : 0)} cd/m²`, 'k-strong', 'end', color);
    kit.text(12, 34, `lampu latar ${formatNumber(v.lamp, 0)} cd/m²`, 'k-text');
    kit.text(200, 272, open > 0.98 ? 'Kristal memilin arah getar 90°, jadi cahayanya lolos' : open < 0.02 ? 'Kristal tegak, arah getar tidak berputar: piksel gelap' : 'Kristal setengah tegak: hanya sebagian cahaya lolos', 'k-strong', 'middle', open < 0.02 ? COLORS.warn : COLORS.good);
    kit.text(200, 288, 'Garis pada polarisator menunjukkan arah getar yang boleh lewat.', 'k-muted', 'middle');
    return {
      formulaHtml: `terang = lampu × 0,45 × 0,30 × 0,60 × sel = ${formatNumber(v.lamp, 0)} × 0,081 × ${formatNumber(open, 3)} = <b>${formatNumber(bright, 1)} cd/m²</b>`,
      items: [
        { label: 'Lolos dari sel dan polarisator 2', value: formatNumber(100 * open, 1), unit: '%' },
        { label: 'Cahaya lampu yang sampai ke mata', value: formatNumber(8.1 * open, 2), unit: '%' },
        { label: 'Mulai berubah pada', value: formatNumber(LCD_THRESHOLD, 1), unit: 'V' },
      ],
      note: 'Tegangan mulai 0,9 V dan 90% gelap pada 1,4 V berasal dari campuran kristal cair awal; bentuk kurvanya disederhanakan. Bagian yang lolos dari polarisator, filter, dan bukaan piksel adalah nilai contoh.',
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
