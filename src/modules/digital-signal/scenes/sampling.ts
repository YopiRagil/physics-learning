// Dasar level: an analog wave (a ribbon) is measured at regular instants; every sample is a post with a yellow ball on it.
import { formatNumber } from '../../../core/format';
import type { Scene } from '../../../core/types';
import { LIMITS, X, Y, curve, ribbon, signalCamera, turnableScene, zeroPlate } from './plot';

export function createScene(host: HTMLElement): Scene<{ samples: number }> {
  return turnableScene(host, 'Gelombang analog dan tiang-tiang cuplikan yang diambil berkala', signalCamera(), (view, kit, { samples }, time) => {
    const f = (t: number) => 0.7 * Math.sin(2 * Math.PI * 2 * t) + 0.25 * Math.sin(2 * Math.PI * 5 * t);
    const cursor = time === 0 ? 1 : (time / 5) % 1;
    zeroPlate(view, 44);
    ribbon(view, curve(f, -4), 14, '#64748b', 2);
    for (let i = 0; i < samples; i++) {
      const t = i / samples;
      if (t > cursor) break;
      view.line([[X(t), 0, 4], [X(t), Y(f(t)), 4]], '#38bdf8', 2.6, { bias: 20 });
      view.ball([X(t), Y(f(t)), 4], 4, '#facc15', { bias: 25 });
    }
    // the measuring instant sweeps through as a glass plate
    const x = X(cursor);
    view.face([[x, -96, -24], [x, 96, -24], [x, 96, 24], [x, -96, 24]], '#f87171', { opacity: 0.35, stroke: '#f87171', bias: 60 });
    view.paint(kit.layer);
    kit.text(200, 270, `${samples} cuplikan per detik`, 'k-strong', 'middle');
    kit.text(200, 290, 'Garis abu-abu: sinyal analog. Titik kuning: angka yang disimpan.', 'k-muted', 'middle');
    return {
      formulaHtml: `Selang antarcuplikan = 1/f<sub>s</sub> = <b>${formatNumber(1000 / samples, 1)} ms</b>`,
      items: [{ label: 'Laju cuplik (fs)', value: samples, unit: 'per detik' }],
      note: 'Komputer menyimpan sinyal sebagai deretan angka, bukan garis yang utuh.',
    };
  }, LIMITS);
}
