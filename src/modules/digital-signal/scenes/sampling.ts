// Dasar level: an analog wave is measured at regular instants.
import { formatNumber } from '../../../core/format';
import { animatedScene, createKit } from '../../../core/scene-kit';
import type { Scene } from '../../../core/types';
import { X, Y, axis, curve } from './plot';

export function createScene(host: HTMLElement): Scene<{ samples: number }> {
  const kit = createKit(host, 'Gelombang analog dan titik-titik cuplikan yang diambil berkala');
  return animatedScene(kit, { samples: 16 }, ({ samples }, time) => {
    const f = (t: number) => 0.7 * Math.sin(2 * Math.PI * 2 * t) + 0.25 * Math.sin(2 * Math.PI * 5 * t);
    const cursor = time === 0 ? 1 : (time / 5) % 1;
    kit.clear();
    axis(kit);
    kit.path(curve(f), '#64748b', 2);
    for (let i = 0; i < samples; i++) {
      const t = i / samples;
      if (t > cursor) break;
      kit.line(X(t), Y(0), X(t), Y(f(t)), '#38bdf8', 2);
      kit.circle(X(t), Y(f(t)), 4, '#facc15');
    }
    kit.line(X(cursor), 30, X(cursor), 240, '#f87171', 1, '3 3');
    kit.text(200, 270, `${samples} cuplikan per detik`, 'k-strong', 'middle');
    kit.text(200, 290, 'Garis abu-abu: sinyal analog. Titik kuning: angka yang disimpan.', 'k-muted', 'middle');
    return {
      formulaHtml: `Selang antarcuplikan = 1/f<sub>s</sub> = <b>${formatNumber(1000 / samples, 1)} ms</b>`,
      items: [{ label: 'Laju cuplik (fs)', value: samples, unit: 'per detik' }],
      note: 'Komputer menyimpan sinyal sebagai deretan angka, bukan garis yang utuh.',
    };
  });
}
