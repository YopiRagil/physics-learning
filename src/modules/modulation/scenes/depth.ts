// Menengah level: AM modulation depth and bandwidth.
import { formatFixed, formatNumber } from '../../../core/format';
import { animatedScene, createKit } from '../../../core/scene-kit';
import type { Scene } from '../../../core/types';
import { trace } from './wave';

export function createScene(host: HTMLElement): Scene<{ depth: number; message: number }> {
  const kit = createKit(host, 'Gelombang AM dengan selubung dan spektrum tiga garis');
  return animatedScene(kit, { depth: 0.5, message: 3 }, ({ depth, message }, time) => {
    const envelope = (u: number) => 1 + depth * Math.sin(2 * Math.PI * (2 * u - time * 0.3));
    kit.clear();
    kit.path(trace(90, 30, (u) => envelope(u) * Math.sin(2 * Math.PI * 30 * u - time * 8)), '#38bdf8', 1.5);
    kit.path(trace(90, 30, envelope), '#facc15', 1.5);
    kit.path(trace(90, 30, (u) => -envelope(u)), '#facc15', 1.5);
    kit.line(60, 245, 340, 245, 'var(--c-stage-muted)', 1);
    kit.line(200, 245, 200, 180, '#f8fafc', 4);
    for (const side of [-1, 1]) kit.line(200 + side * message * 18, 245, 200 + side * message * 18, 245 - 32 * depth, '#4ade80', 4);
    kit.text(200, 262, 'pembawa', 'k-muted', 'middle');
    kit.text(200, 285, `indeks modulasi ${formatFixed(depth, 2)}, lebar pita ${formatNumber(2 * message, 1)} kHz`, 'k-strong', 'middle');
    if (depth > 1) kit.text(200, 162, 'Modulasi berlebih: pesan akan cacat', 'k-strong', 'middle', '#f87171');
    return {
      formulaHtml: `Lebar pita AM = 2 f<sub>pesan</sub> = <b>${formatNumber(2 * message, 1)} kHz</b>`,
      items: [
        { label: 'Indeks modulasi (m)', value: formatFixed(depth, 2) },
        { label: 'Frekuensi pesan', value: formatNumber(message, 1), unit: 'kHz' },
        { label: 'Lebar pita', value: formatNumber(2 * message, 1), unit: 'kHz' },
      ],
      note: 'Di bawah: tiga komponen frekuensi (pembawa dan dua pita sisi). Skala frekuensi tidak sebenarnya.',
    };
  });
}
