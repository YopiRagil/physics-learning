// Menengah level: AM modulation depth and bandwidth. The wave is a ribbon between its two envelope lines, the spectrum three solid bars.
import { formatFixed, formatNumber } from '../../../core/format';
import { BEHIND } from '../../../core/picture3d';
import type { Scene } from '../../../core/types';
import type { Vec3 } from '../../../core/view3d';
import { ribbon, signal, turnableScene } from './wave';

const [X0, X1] = [-172, 172]; // px from the middle of the picture
const WAVE = { y: 62, amplitude: 24, depth: 16 };
const BARS = { y: -92, height: 62, perKhz: 18 };

export function createScene(host: HTMLElement): Scene<{ depth: number; message: number }> {
  return turnableScene(host, 'Gelombang AM dengan selubung dan spektrum tiga batang', { cx: 200, cy: 146, scale: 1, yaw: 0.15, pitch: 0.28 }, (view, kit, { depth, message }, time) => {
    const envelope = (u: number) => 1 + depth * Math.sin(2 * Math.PI * (2 * u - time * 0.3));
    const front = WAVE.depth / 2;
    ribbon(view, signal(X0, X1, WAVE.y, front, WAVE.amplitude, (u) => envelope(u) * Math.sin(2 * Math.PI * 30 * u - time * 8)), WAVE.depth, '#38bdf8');
    for (const side of [1, -1]) view.line(signal(X0, X1, WAVE.y, front, WAVE.amplitude * side, envelope, 80), '#facc15', 2, { bias: 60 });
    view.box([0, BARS.y - 3, 0], [2 * X1 - 60, 6, 44], '#334155', { bias: BEHIND });
    const bar = (x: number, height: number, color: string) => view.box([x, BARS.y + height / 2, 0], [10, height, 16], color);
    bar(0, BARS.height, '#f8fafc');
    for (const side of [-1, 1]) bar(side * message * BARS.perKhz, (BARS.height * depth) / 2, '#4ade80');
    const under: Vec3 = [0, BARS.y - 6, 22];
    view.label(under, 'k-muted', 'pembawa', { dy: 13 });
    view.paint(kit.layer);
    kit.text(200, 285, `indeks modulasi ${formatFixed(depth, 2)}, lebar pita ${formatNumber(2 * message, 1)} kHz`, 'k-strong', 'middle');
    if (depth > 1) kit.text(200, 160, 'Modulasi berlebih: pesan akan cacat', 'k-strong', 'middle', '#f87171');
    return {
      formulaHtml: `Lebar pita AM = 2 f<sub>pesan</sub> = <b>${formatNumber(2 * message, 1)} kHz</b>`,
      items: [
        { label: 'Indeks modulasi (m)', value: formatFixed(depth, 2) },
        { label: 'Frekuensi pesan', value: formatNumber(message, 1), unit: 'kHz' },
        { label: 'Lebar pita', value: formatNumber(2 * message, 1), unit: 'kHz' },
      ],
      note: 'Di bawah: tiga komponen frekuensi (pembawa dan dua pita sisi). Skala frekuensi tidak sebenarnya.',
    };
  }, { yaw: 0.2, pitch: [0.1, 0.4] });
}
