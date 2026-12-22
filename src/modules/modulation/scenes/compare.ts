// Dasar level: message signal, carrier, and the modulated wave (AM or FM).
import { animatedScene, createKit } from '../../../core/scene-kit';
import type { Scene } from '../../../core/types';
import { trace } from './wave';

export function createScene(host: HTMLElement): Scene<{ type: string; message: number }> {
  const kit = createKit(host, 'Sinyal pesan, gelombang pembawa, dan gelombang termodulasi');
  return animatedScene(kit, { type: 'am', message: 2 }, ({ type, message }, time) => {
    const am = type === 'am';
    const msg = (u: number) => Math.sin(2 * Math.PI * (message * u - time * 0.3));
    const carrier = 2 * Math.PI * 30;
    const out = am
      ? (u: number) => ((1 + 0.7 * msg(u)) / 1.7) * Math.sin(carrier * u - time * 8)
      : (u: number) => Math.sin(carrier * u - time * 8 - (10 / message) * Math.cos(2 * Math.PI * (message * u - time * 0.3)));
    kit.clear();
    kit.text(20, 20, 'Sinyal pesan (suara)', 'k-muted');
    kit.path(trace(50, 22, msg), '#4ade80', 2);
    kit.text(20, 95, 'Gelombang pembawa', 'k-muted');
    kit.path(trace(125, 20, (u) => Math.sin(carrier * u - time * 8)), '#94a3b8', 1.5);
    kit.text(20, 175, am ? 'AM: amplitudo mengikuti pesan' : 'FM: frekuensi mengikuti pesan', 'k-strong');
    kit.path(trace(230, 42, out), '#38bdf8', 1.8);
    return {
      formulaHtml: am ? '<b>AM</b>: amplitudo pembawa diubah, frekuensinya tetap' : '<b>FM</b>: frekuensi pembawa diubah, amplitudonya tetap',
      items: [{ label: 'Jenis modulasi', value: am ? 'Amplitudo (AM)' : 'Frekuensi (FM)' }],
      note: 'Frekuensi pembawa asli jauh lebih tinggi daripada yang digambar.',
    };
  });
}
